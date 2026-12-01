import axios from '../../../utility/customAxios'
import { isAxiosError } from 'axios'
import { createAsyncThunk } from '@reduxjs/toolkit'
import type { Entity, Permission } from '../../../types/entities'
import type { EntityViewMapping, ViewData } from '../../../types/view'

type GlobalViewsState = {
  cacheByEntityId: Record<string, EntityViewMapping[]>
  loadedViewIds: Set<string>
}

type WindowWithViews = Window & {
  __protolinkViews?: GlobalViewsState
}

function getGlobalViewsState(): GlobalViewsState {
  const g = window as WindowWithViews
  if (!g.__protolinkViews) {
    g.__protolinkViews = {
      cacheByEntityId: {},
      loadedViewIds: new Set<string>()
    }
  }
  return g.__protolinkViews
}

function simpleHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i += 1) {
        hash = (hash * 31 + input.charCodeAt(i)) | 0;
    }
    return String(hash);
}

export interface GetEntityParams {
    id: string
    version?: number
    lang?: string
    fromCache?: boolean
}

export interface GetEntitiesParams {
    data: {
        ids?: string[]
        idsToFindParents?: string[]
        parentIds?: string[]
        skip?: number
        take?: number
        fromCache?: boolean
        /** When true (default), matches API GetEntitiesContract.includeValues */
        includeValues?: boolean
        /** S6 Shared with me: list caller's share roots (direct grants). */
        sharedWithMe?: boolean
        /** 1 id = self-chat; 2 ids = pair. Server filters sender:/receiver:, newest-first. */
        conversationUserIds?: string[]
    }
    storageVariable?: string
    cache?: boolean 
}

export interface AddEntityParams {
    name: string
    description: string
    code: string
    codeIsUnique: boolean
    order: number
    parentIds: string[]
    hidden: boolean
}

export interface UpdateEntityParams {
    id: string
    name?: string
    description?: string
    code?: string
    codeIsUnique?: boolean
    order?: number
    parentIds?: string[]
    hidden?: boolean
    version?: number
}

export interface DeleteEntityParams {
    id: string
}

export interface ParentOperationParams {
    id: string
    parentId: string
}

export interface PermissionParams {
    entityId: string
    userId: string
    permission: string
}

export interface GetPermissionsParams {
    entityId: string
}

export interface AddPermissionParams {
    id: string
    permissionForId: string
    canWrite: boolean
}

export interface RemovePermissionParams {
    entityId: string
    permissionForId: string
}

export interface GetViewParams {
    id: string
    lang?: string
}

export interface GetViewResult {
    scripts: string
    entityViews: Array<{
        entityId: string
        viewId: string | null
    }>
}

/** Body shape from API GetView when it returns 422 (camelCase JSON). */
export interface GetViewErrorBody {
    code?: string
    message?: string
    detail?: string
    contextEntityId?: string
    viewEntityId?: string
    viewScriptValueSlotId?: string
    remediation?: string
    disallowedModule?: string
    allowedModulesSummary?: string
}

function formatGetViewUserMessage(error: unknown): string {
    if (isAxiosError(error) && error.response?.data && typeof error.response.data === 'object') {
        const d = error.response.data as GetViewErrorBody
        const head =
            typeof d.code === 'string' && d.code.trim() !== '' ? `[${d.code}]` : ''
        const parts = [
            head,
            d.message,
            d.detail,
            d.disallowedModule ? `Module: ${d.disallowedModule}` : '',
            d.allowedModulesSummary ? `Allowed: ${d.allowedModulesSummary}` : '',
            d.remediation,
        ].filter((x): x is string => typeof x === 'string' && x.trim() !== '')
        if (parts.length > 0) {
            return parts.join('\n\n')
        }
    }
    if (isAxiosError(error)) {
        return error.message
    }
    return error instanceof Error ? error.message : String(error)
}

const baseUrl = '/api/entities/';

export const getEntity = createAsyncThunk<Entity, GetEntityParams>(
    'entities/getEntity',
    async (params/*, { getState }*/) => {
        try {
            //const axiosConfig = getCommonAxiosConfig(getState)
            const response = await axios.get(`${baseUrl}getEntity/${params.id}`/*, axiosConfig*/);
            return response.data;
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const getEntities = createAsyncThunk<{
    data: Entity[],
    storageVariable?: string
    cache?: boolean
}, GetEntitiesParams>(
    'entities/getEntities',
    async (params) => {
        try {
            const response = await axios.post(`${baseUrl}getEntities`, {
                ids: params.data?.ids,
                parentIds: params.data?.parentIds,
                idsToFindParents: params.data?.idsToFindParents,
                skip: params.data?.skip,
                take: params.data?.take,
                includeValues: params.data?.includeValues ?? true,
                sharedWithMe: params.data?.sharedWithMe === true,
                conversationUserIds: params.data?.conversationUserIds,
            });
            return {
                data: response.data,
                storageVariable: params.storageVariable,
                cache: params.cache
            }
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const addEntity = createAsyncThunk<{ id: string }, AddEntityParams>(
    'entities/addEntity',
    async (params) => {
        try {
            const response = await axios.post(`${baseUrl}addEntity`, {
                name: params.name,
                description: params.description,
                code: params.code,
                codeIsUnique: params.codeIsUnique,
                order: params.order,
                parentIds: params.parentIds,
                hidden: params.hidden
            });
            return response.data;
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const addEntityAndSelect = createAsyncThunk<{ id: string }, AddEntityParams>(
    'entities/addEntityAndSelect',
    async (params) => {
        try {
            const response = await axios.post<{ id:string }>(`${baseUrl}addEntity`, {
                name: params.name,
                description: params.description,
                code: params.code,
                codeIsUnique: params.codeIsUnique,
                order: params.order,
                parentIds: params.parentIds,
                hidden: params.hidden
            });
            const entityId = response.data.id;

            return { id: entityId };
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const updateEntity = createAsyncThunk<{ version: number }, UpdateEntityParams>(
    'entities/updateEntity',
    async (params, { dispatch }) => {
        try {
            const response = await axios.post(`${baseUrl}updateEntity`, {
                id: params.id,
                name: params.name,
                description: params.description,
                code: params.code,
                codeIsUnique: params.codeIsUnique,
                order: params.order,
                parentIds: params.parentIds,
                hidden: params.hidden,
                version: params.version
            });
            const version = response.data.version;

            // Fetch updated entity and related entities
            await dispatch(getEntity({ id: params.id }));
            await dispatch(getEntities({ data: { parentIds: [params.id] } }));
            await dispatch(getEntities({ data: { idsToFindParents: [params.id] } }));

            return { version };
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const deleteEntity = createAsyncThunk<void, DeleteEntityParams>(
    'entities/deleteEntity',
    async (params) => {
        try {
            await axios.post(`${baseUrl}deleteEntity`, {
                id: params.id
            });
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const addParent = createAsyncThunk<void, ParentOperationParams>(
    'entities/addParent',
    async (params) => {
        try {
            await axios.post(`${baseUrl}addParent`, {
                id: params.id,
                parentId: params.parentId
            });
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const removeParent = createAsyncThunk<void, ParentOperationParams>(
    'entities/removeParent',
    async (params) => {
        try {
            await axios.post(`${baseUrl}removeParent`, {
                id: params.id,
                parentId: params.parentId
            });
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const addPermission = createAsyncThunk<void, PermissionParams>(
    'entities/addPermission',
    async (params) => {
        try {
            await axios.post('/api/entities/AddPermission', params)
        } catch (e) {
            console.error(e)
            throw e
        }
    }
)

export const getPermissions = createAsyncThunk<Permission[], GetPermissionsParams>(
    'entities/getPermissions',
    async (params) => {
        try {
            const response = await axios.get<Permission[]>(`${baseUrl}GetPermissions`, {
                params: { entityId: params.entityId }
            });
            return response.data;
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const addPermissionNew = createAsyncThunk<void, AddPermissionParams>(
    'entities/addPermissionNew',
    async (params) => {
        try {
            await axios.post(`${baseUrl}AddPermission`, {
                id: params.id,
                permissionForId: params.permissionForId,
                canWrite: params.canWrite
            });
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const removePermission = createAsyncThunk<void, RemovePermissionParams>(
    'entities/removePermission',
    async (params) => {
        try {
            await axios.post(`${baseUrl}RemovePermission`, {
                entityId: params.entityId,
                permissionForId: params.permissionForId
            });
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
);

export const getView = createAsyncThunk<GetViewResult, GetViewParams, { rejectValue: string }>(
    'entities/getView',
    async ({ id, lang }, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${baseUrl}getView/${id}`, {
                params: { lang }
            });
            return response.data;
        } catch (e) {
            console.error(e);
            return rejectWithValue(formatGetViewUserMessage(e));
        }
    }
);

type LoadViewScriptParams = {
    entityId: string;
    lang?: string;
};

type LoadViewScriptResult = {
    entityId: string;
    entityViews: EntityViewMapping[];
    originalScript?: string;
    transpiledScript?: string;
};

type ViewDataResponse = ViewData & { originalScripts?: string };

/** Machine-readable `code` from the entity read error contract (`not_found` / `no_access`) or GetView `VIEW_*`. */
export type ViewLoadError = {
    code?: string
    detail: string
}

function toViewLoadError(error: unknown): ViewLoadError {
    const body = isAxiosError(error) ? (error.response?.data as GetViewErrorBody | undefined) : undefined
    const code = typeof body?.code === 'string' && body.code.trim() !== '' ? body.code : undefined
    return { code, detail: formatGetViewUserMessage(error) }
}

export const loadViewScript = createAsyncThunk<
    LoadViewScriptResult,
    LoadViewScriptParams,
    { rejectValue: ViewLoadError }
>(
    'entities/loadViewScript',
    async ({ entityId, lang }, { rejectWithValue }) => {
        try {
            const response = await axios.get<ViewDataResponse>(`${baseUrl}getView/${entityId}`, {
                params: { lang }
            });

            const viewData = response.data ?? { scripts: '', entityViews: [] };
            let scriptText = viewData.scripts ?? '';
            const gv = getGlobalViewsState();

            // Some API nodes currently return only mappings from GetView.
            // Fallback to per-view endpoint so homepage can still render.
            if (!scriptText && (viewData.entityViews?.length ?? 0) > 0) {
                const chunks: string[] = [];
                for (const mapping of viewData.entityViews) {
                    if (!mapping.viewId) {
                        continue;
                    }

                    try {
                        const scriptResponse = await axios.get<string>(`${baseUrl}getViewScriptSimple/${mapping.viewId}`);
                        const payload = typeof scriptResponse.data === 'string' ? scriptResponse.data : '';
                        if (payload.trim()) {
                            chunks.push(payload);
                        }
                    } catch (scriptError) {
                        console.warn('[loadViewScript] fallback script fetch failed', mapping.viewId, scriptError);
                    }
                }

                if (chunks.length > 0) {
                    scriptText = chunks.join('\n');
                }
            }

            const viewKey =
                (viewData.entityViews || [])
                    .map((m) => m.viewId)
                    .filter((v): v is string => v != null && v !== '')
                    .sort()
                    .join('|') || entityId;
            const scriptFingerprint = scriptText ? `${scriptText.length}:${simpleHash(scriptText)}` : 'noscript';
            const cacheKey = `${viewKey}:${scriptFingerprint}`;

            const hasAllMappedComponents =
                (viewData.entityViews || [])
                    .map((m) => m.viewId)
                    .filter((v): v is string => !!v)
                    .every((id) => typeof (window as unknown as Record<string, unknown>)[id] === 'function');

            if (scriptText && (!gv.loadedViewIds.has(cacheKey) || !hasAllMappedComponents)) {
                // Skip full MUI wait for views that never touch window.mui (e.g. /communicator downloads).
                const { viewScriptNeedsMui } = await import('../../../services/viewScriptNeedsMui');
                if (viewScriptNeedsMui(scriptText)) {
                    const { ensureMuiGlobals } = await import('../../../services/ensureMuiGlobals');
                    await ensureMuiGlobals();
                }
                const script = document.createElement('script');
                script.type = 'text/javascript';
                // Isolate top-level declarations (e.g. const React = ...) per dynamic view payload
                // so scripts from different pages can coexist without global redeclare errors.
                script.text = `(function(){\n${scriptText}\n})();`;
                document.body.appendChild(script);
                gv.loadedViewIds.add(cacheKey);
            }

            gv.cacheByEntityId[entityId] = viewData.entityViews || [];

            const normalize = (value?: string | null) => {
                if (!value) return '';
                return value.trimStart().replace(/^\s*;*/, '');
            };

            return {
                entityId,
                entityViews: viewData.entityViews || [],
                originalScript: normalize(viewData.originalScripts),
                transpiledScript: normalize(scriptText)
            };
        } catch (e) {
            console.error('[loadViewScript] failed to load view', e);
            return rejectWithValue(toViewLoadError(e));
        }
    }
);

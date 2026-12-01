import type * as MuiMaterial from '@mui/material'
import FolderOutlined from '@mui/icons-material/FolderOutlined'
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined'

type WindowWithMui = Window & {
    ['@mui/material']?: typeof MuiMaterial
    mui?: typeof MuiMaterial
    muiIcons?: {
        FolderOutlined: typeof FolderOutlined
        InsertDriveFileOutlined: typeof InsertDriveFileOutlined
    }
    Box?: typeof MuiMaterial.Box
    Typography?: typeof MuiMaterial.Typography
    Button?: typeof MuiMaterial.Button
    TextField?: typeof MuiMaterial.TextField
    Paper?: typeof MuiMaterial.Paper
    Grid?: typeof MuiMaterial.Grid
    Container?: typeof MuiMaterial.Container
    Card?: typeof MuiMaterial.Card
    CardContent?: typeof MuiMaterial.CardContent
    CardActions?: typeof MuiMaterial.CardActions
}

let pending: Promise<void> | null = null

/**
 * Dynamic views read window.mui / window['@mui/material'].
 * Keep the full namespace off the anonymous /communicator entry graph;
 * Layout keeps its own tree-shaken named imports.
 */
export function ensureMuiGlobals(): Promise<void> {
    const w = window as WindowWithMui
    if (w.mui && w['@mui/material']) {
        return Promise.resolve()
    }
    if (pending) return pending

    pending = import('@mui/material')
        .then((material) => {
            w['@mui/material'] = material
            w.mui = material
            w.muiIcons = {
                FolderOutlined,
                InsertDriveFileOutlined,
            }
            w.Box = material.Box
            w.Typography = material.Typography
            w.Button = material.Button
            w.TextField = material.TextField
            w.Paper = material.Paper
            w.Grid = material.Grid
            w.Container = material.Container
            w.Card = material.Card
            w.CardContent = material.CardContent
            w.CardActions = material.CardActions
        })
        .finally(() => {
            /* keep pending resolved for callers; success leaves w.mui set */
        })

    return pending
}

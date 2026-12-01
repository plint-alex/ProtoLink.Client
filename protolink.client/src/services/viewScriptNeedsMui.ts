/** True when a GetView script reads the full window.mui / @mui/material globals. */
export function viewScriptNeedsMui(scriptText: string): boolean {
    return /window\['mui'\]|window\["mui"\]|window\['@mui\/material'\]|window\["@mui\/material"\]|window\.mui\b/.test(
        scriptText
    )
}

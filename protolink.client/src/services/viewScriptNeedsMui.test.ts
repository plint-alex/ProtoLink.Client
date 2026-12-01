import { describe, expect, it } from 'vitest'
import { viewScriptNeedsMui } from './viewScriptNeedsMui'

describe('viewScriptNeedsMui', () => {
  it('skips communicator-style React-only scripts', () => {
    expect(viewScriptNeedsMui("const React = window['React']; React.createElement('div')")).toBe(
      false
    )
  })

  it('detects cloud/messenger mui globals', () => {
    expect(viewScriptNeedsMui("const mui = window['mui'] || {};")).toBe(true)
    expect(viewScriptNeedsMui('const mui = window["mui"] || {};')).toBe(true)
    expect(viewScriptNeedsMui("const m = window['@mui/material'];")).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { backingStore, MAX_DPR, sameStage, stageSize } from './stage'

describe('stageSize', () => {
  it('rounds a measurement to whole CSS pixels', () => {
    expect(stageSize(640.4, 360.6, 1)).toEqual({ width: 640, height: 361, dpr: 1 })
  })

  it('keeps a collapsed host at one pixel rather than zero', () => {
    // A hidden panel reports 0x0; a 0x0 buffer throws on getContext use.
    expect(stageSize(0, 0, 2)).toEqual({ width: 1, height: 1, dpr: 2 })
  })

  it('survives a broken measurement', () => {
    expect(stageSize(Number.NaN, Number.NaN, 1)).toEqual({ width: 1, height: 1, dpr: 1 })
    expect(stageSize(-40, -10, 1)).toEqual({ width: 1, height: 1, dpr: 1 })
  })

  it('caps the ratio at 3x and floors it at 1x', () => {
    expect(stageSize(100, 100, 4).dpr).toBe(MAX_DPR)
    expect(stageSize(100, 100, 0).dpr).toBe(1)
    expect(stageSize(100, 100, Number.NaN).dpr).toBe(1)
  })
})

describe('backingStore', () => {
  it('scales by the device pixel ratio', () => {
    expect(backingStore({ width: 640, height: 360, dpr: 2 })).toEqual({ width: 1280, height: 720 })
  })

  it('never asks for a zero-sized buffer', () => {
    expect(backingStore({ width: 1, height: 1, dpr: 0.4 })).toEqual({ width: 1, height: 1 })
  })
})

describe('sameStage', () => {
  it('treats an identical measurement as no change', () => {
    const size = { width: 800, height: 450, dpr: 2 }
    expect(sameStage(size, { ...size })).toBe(true)
  })

  it('notices a resize, a relayout and a zoom', () => {
    const size = { width: 800, height: 450, dpr: 2 }
    expect(sameStage(size, { ...size, width: 801 })).toBe(false)
    expect(sameStage(size, { ...size, height: 451 })).toBe(false)
    expect(sameStage(size, { ...size, dpr: 1 })).toBe(false)
  })
})

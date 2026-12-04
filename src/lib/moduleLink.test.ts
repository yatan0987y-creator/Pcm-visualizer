import { describe, expect, it } from 'vitest'
import {
  choiceFrom,
  currentHashValues,
  hashWithValues,
  linkFor,
  numberFrom,
  valuesFromHash,
} from './moduleLink'

describe('valuesFromHash', () => {
  it('reads the query part of a hash', () => {
    expect(valuesFromHash('#/projectile?speed=20&angle=45')).toEqual({ speed: '20', angle: '45' })
  })

  it('returns nothing when the hash carries no state', () => {
    expect(valuesFromHash('#/projectile')).toEqual({})
    expect(valuesFromHash('')).toEqual({})
    expect(valuesFromHash('#')).toEqual({})
  })

  it('survives junk, repeats and a stray "?"', () => {
    expect(valuesFromHash('#/circuits?')).toEqual({})
    expect(valuesFromHash('#/circuits?mode=series&mode=parallel')).toEqual({ mode: 'parallel' })
    expect(valuesFromHash('#/circuits?&&&')).toEqual({})
  })

  it('decodes a percent-encoded value instead of throwing', () => {
    expect(valuesFromHash('#/circuits?mode=%E0%A4%B8')).toEqual({ mode: 'स' })
  })
})

describe('numberFrom', () => {
  const values = { speed: '20', bad: 'twenty', blank: '  ', inf: 'Infinity', exp: '1e3' }

  it('parses a real number', () => {
    expect(numberFrom(values, 'speed', 1)).toBe(20)
    expect(numberFrom(values, 'exp', 1)).toBe(1000)
  })

  it('falls back for anything unparseable', () => {
    expect(numberFrom(values, 'bad', 7)).toBe(7)
    expect(numberFrom(values, 'blank', 7)).toBe(7)
    expect(numberFrom(values, 'missing', 7)).toBe(7)
    expect(numberFrom(values, 'inf', 7)).toBe(7)
  })

  it('keeps negatives and zero, which the caller clamps', () => {
    expect(numberFrom({ a: '-4' }, 'a', 7)).toBe(-4)
    expect(numberFrom({ a: '0' }, 'a', 7)).toBe(0)
  })
})

describe('choiceFrom', () => {
  const modes = ['series', 'parallel'] as const

  it('takes an allowed value', () => {
    expect(choiceFrom({ mode: 'parallel' }, 'mode', modes, 'series')).toBe('parallel')
  })

  it('falls back for an unknown, differently-cased or missing value', () => {
    expect(choiceFrom({ mode: 'broken' }, 'mode', modes, 'series')).toBe('series')
    expect(choiceFrom({ mode: 'Parallel' }, 'mode', modes, 'series')).toBe('series')
    expect(choiceFrom({}, 'mode', modes, 'series')).toBe('series')
  })
})

describe('hashWithValues', () => {
  it('writes a canonical hash with the slider values', () => {
    expect(hashWithValues('projectile', { speed: 20, angle: 45 })).toBe(
      '#/projectile?speed=20&angle=45',
    )
  })

  it('drops values that would confuse the parser', () => {
    expect(hashWithValues('circuits', { mode: '', voltage: Number.NaN })).toBe('#/circuits')
    expect(hashWithValues('circuits', { mode: 'series', voltage: Number.POSITIVE_INFINITY })).toBe(
      '#/circuits?mode=series',
    )
  })

  it('falls back to the bare module hash when there is nothing to carry', () => {
    expect(hashWithValues('pendulum', {})).toBe('#/pendulum')
  })
})

describe('currentHashValues', () => {
  it('returns nothing when there is no browser (unit tests, SSR)', () => {
    expect(currentHashValues()).toEqual({})
  })
})

describe('linkFor', () => {
  it('returns just the hash when there is no browser to ask', () => {
    // The unit environment is Node, so window is undefined here.
    expect(linkFor('free-fall', { height: 45 })).toBe('#/free-fall?height=45')
  })
})

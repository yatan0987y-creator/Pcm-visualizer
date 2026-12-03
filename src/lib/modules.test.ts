import { describe, expect, it } from 'vitest'
import { DEFAULT_MODULE, hashForModule, isModuleId, moduleFromHash, MODULE_IDS, parseHash } from './modules'

describe('module ids', () => {
  it('lists the four modules in rail order', () => {
    expect(MODULE_IDS).toEqual(['projectile', 'free-fall', 'pendulum', 'circuits'])
  })

  it('recognises only known ids', () => {
    expect(isModuleId('pendulum')).toBe(true)
    expect(isModuleId('Pendulum')).toBe(false)
    expect(isModuleId('')).toBe(false)
  })

  it('opens on projectile motion', () => {
    expect(DEFAULT_MODULE).toBe('projectile')
  })
})

describe('moduleFromHash', () => {
  it('reads the slug from a canonical hash', () => {
    expect(moduleFromHash('#/circuits')).toBe('circuits')
  })

  it('tolerates a hash without the leading slash or with padding', () => {
    expect(moduleFromHash('#pendulum')).toBe('pendulum')
    expect(moduleFromHash('  #/Free-Fall  ')).toBe('free-fall')
  })

  it('returns null for empty or unknown hashes', () => {
    expect(moduleFromHash('')).toBeNull()
    expect(moduleFromHash('#')).toBeNull()
    expect(moduleFromHash('#/not-a-module')).toBeNull()
  })
})

describe('parseHash', () => {
  it('falls back to the default module', () => {
    expect(parseHash('')).toBe(DEFAULT_MODULE)
    expect(parseHash('#/nope')).toBe(DEFAULT_MODULE)
  })

  it('round-trips a canonical hash', () => {
    for (const id of MODULE_IDS) {
      expect(parseHash(hashForModule(id))).toBe(id)
    }
  })
})

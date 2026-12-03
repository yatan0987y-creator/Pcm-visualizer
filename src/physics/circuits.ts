/**
 * Series and Parallel Circuits (PRD 5.4).
 *
 * Series: R_eq = ΣR_i, I = V / R_eq, V_i = I R_i.
 * Parallel: 1/R_eq = Σ1/R_i, I_i = V / R_i, I_total = V / R_eq.
 * Power is P_i = V_i I_i everywhere, so total P = V I_total in both modes.
 */
import { clamp } from '../lib/number'

export type CircuitMode = 'series' | 'parallel'

/** One resistor's solved state. */
export type ResistorResult = {
  resistance: number
  voltage: number
  current: number
  power: number
}

export type CircuitResult = {
  mode: CircuitMode
  voltage: number
  equivalentResistance: number
  totalCurrent: number
  totalPower: number
  resistors: ResistorResult[]
}

/** 1 Ω floor: a short circuit must be impossible (PRD 5.4 guard). */
export const MIN_RESISTANCE = 1
export const MAX_RESISTANCE = 100

function safe(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

export function clampResistance(value: number): number {
  return clamp(safe(value, MIN_RESISTANCE), MIN_RESISTANCE, MAX_RESISTANCE)
}

export function clampVoltage(value: number): number {
  return clamp(safe(value, 12), 1, 24)
}

/** Solve the whole circuit from its mode, battery voltage and resistor list. */
export function solveCircuit(
  mode: CircuitMode,
  rawVoltage: number,
  rawResistances: number[],
): CircuitResult {
  const voltage = clampVoltage(rawVoltage)
  const resistance = rawResistances.map(clampResistance)
  // Never divide by an empty list: the UI always shows at least two resistors.
  const ohms = resistance.length > 0 ? resistance : [MIN_RESISTANCE]

  if (mode === 'series') {
    const equivalentResistance = ohms.reduce((sum, r) => sum + r, 0)
    const totalCurrent = voltage / equivalentResistance
    const resistors = ohms.map((r) => {
      const resistorVoltage = totalCurrent * r
      return {
        resistance: r,
        voltage: resistorVoltage,
        current: totalCurrent,
        power: resistorVoltage * totalCurrent,
      }
    })
    return {
      mode,
      voltage,
      equivalentResistance,
      totalCurrent,
      totalPower: voltage * totalCurrent,
      resistors,
    }
  }

  // Parallel: conductances add up, every branch sees the full battery voltage.
  const conductance = ohms.reduce((sum, r) => sum + 1 / r, 0)
  const equivalentResistance = 1 / conductance
  const resistors = ohms.map((r) => ({
    resistance: r,
    voltage,
    current: voltage / r,
    power: (voltage * voltage) / r,
  }))
  const totalCurrent = voltage * conductance
  return {
    mode,
    voltage,
    equivalentResistance,
    totalCurrent,
    totalPower: voltage * totalCurrent,
    resistors,
  }
}

/** Highest current in the circuit — the schematic uses it to scale dot speed. */
export function peakCurrent(result: CircuitResult): number {
  const branchMax = result.resistors.reduce((max, r) => Math.max(max, r.current), 0)
  return Math.max(branchMax, result.totalCurrent)
}

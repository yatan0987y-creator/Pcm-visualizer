/**
 * Every string the student sees lives here, so a future English / Hinglish
 * toggle only has to swap this file (P2 in the PRD).
 *
 * The four module screens carry a lot of copy, so their half sits in `./modules`
 * and is attached below as `en.modules`; nothing outside this file changes.
 */
import { moduleCopy } from './modules'

export const en = {
  app: {
    name: 'PCM Visualizer',
    event: 'GenHacks 2026',
    mainLabel: 'Active module',
    documentTitle: (moduleTitle: string) => `${moduleTitle} — PCM Visualizer`,
  },
  nav: {
    label: 'Modules',
  },
  frame: {
    kicker: (number: string) => `Module ${number}`,
    detailsLabel: (moduleTitle: string) => `${moduleTitle} inputs and results`,
    /** Label of the one-line nudge under a module's tagline. */
    tryThis: 'Try this',
  },
  panel: {
    inputs: 'Inputs',
    results: 'Results',
    solution: 'Worked solution',
    symbols: 'Symbols',
  },
  playback: {
    play: 'Play',
    pause: 'Pause',
    reset: 'Reset',
    speedLabel: 'Playback speed',
    hint: 'Space to play or pause · R to reset',
  },
  slider: {
    outOfRange: (min: string, max: string, unit: string) => `Clamped to ${min}–${max} ${unit}.`,
  },
  solution: {
    formula: 'Formula',
    substitution: 'Substitution',
  },
  share: {
    copy: 'Copy link',
    copied: 'Copied',
  },
  presets: {
    /** Heading above the three example chips at the top of the inputs panel. */
    tryThis: 'Try an example',
  },
  units: {
    second: 's',
    metre: 'm',
    metrePerSecond: 'm/s',
    metrePerSecondSquared: 'm/s²',
    degree: '°',
    ohm: 'Ω',
    volt: 'V',
    ampere: 'A',
    watt: 'W',
    joule: 'J',
    hertz: 'Hz',
    percent: '%',
    kilogram: 'kg',
  },
  canvas: {
    time: 't',
    x: 'x',
    y: 'y',
    /** Apex height of a whole flight (projectile). */
    height: 'H',
    /** Height at this instant (free fall). */
    heightNow: 'h',
    range: 'R',
    speed: 'v',
    angle: 'θ',
    apex: 'Apex',
    ground: 'Ground',
    start: 'Start',
  },
  modules: moduleCopy,
}

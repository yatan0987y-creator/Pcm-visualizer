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
    /** Pitch line beside the wordmark; hidden below the desktop breakpoint. */
    tagline: 'See the physics before you solve it.',
    event: 'GenHacks 2026',
    mainLabel: 'Active module',
    /** First thing in the tab order: jumps a keyboard user past the header. */
    skipToContent: 'Skip to the simulation',
    documentTitle: (moduleTitle: string) => `${moduleTitle} — PCM Visualizer`,
  },
  about: {
    open: 'About',
    close: 'Close',
    title: 'About PCM Visualizer',
    intro:
      'An interactive physics lab for Class 11 and 12 PCM students. Move a slider, watch the ' +
      'simulation, and read a worked solution that uses your own numbers.',
    formulasTitle: 'Formulas used',
    /** One entry per module: the closed forms the results panel evaluates. */
    formulas: [
      {
        module: 'Projectile Motion',
        lines: [
          'T = (u sin θ + √(u² sin²θ + 2gh)) / g',
          'H = h + u² sin²θ / 2g',
          'R = u cos θ · T',
        ],
      },
      {
        module: 'Free Fall',
        lines: [
          'T = (−v₀ + √(v₀² + 2gh)) / g',
          'v = √(v₀² + 2gh)',
          's = v₀t + ½gt²',
        ],
      },
      {
        module: 'Simple Pendulum',
        lines: [
          'T₀ = 2π√(L/g)',
          'T ≈ T₀(1 + θ₀²/16 + 11θ₀⁴/3072)',
          'v_max = √(2gL(1 − cos θ₀))',
        ],
      },
      {
        module: 'Series and Parallel',
        lines: [
          'Series: R_eq = ΣRᵢ',
          'Parallel: 1/R_eq = Σ(1/Rᵢ)',
          'I = V / R_eq  ·  P = VI',
        ],
      },
    ],
    credit:
      'Built for GenHacks 2026. Built with AI-assisted coding; every formula is covered by unit tests.',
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
    /** Accessible name for the exact-value field beside the range track. */
    value: (label: string) => `${label} value`,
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

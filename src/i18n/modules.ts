/**
 * Copy for the four lab modules.
 *
 * Split out of `en.ts` so neither file grows past the size a reviewer can hold
 * in their head; `en.modules` still resolves to this object, so no other file
 * has to know. Every string a student reads on a module screen is here.
 */
export const moduleCopy = {
  projectile: {
    number: '01',
    navLabel: 'Projectile',
    title: 'Projectile Motion',
    tagline:
      'Set the speed, angle and height, then read the flight straight off the equations of motion.',
    insight: 'Pin runs at 30, 45 and 60 degrees and compare the ranges.',
    controls: {
      speed: 'Initial speed',
      angle: 'Launch angle',
      height: 'Initial height',
      gravity: 'Gravity',
    },
    examples: {
      classic: 'Classic 45 degrees',
      cliff: 'Cliff launch',
      maxRange: 'Maximum range',
    },
    results: {
      timeOfFlight: 'Time of flight',
      maxHeight: 'Maximum height',
      range: 'Range',
      impactSpeed: 'Impact speed',
      impactAngle: 'Impact angle',
    },
    symbols: [
      { symbol: 'u', meaning: 'initial speed' },
      { symbol: 'θ', meaning: 'launch angle' },
      { symbol: 'h', meaning: 'initial height' },
      { symbol: 'g', meaning: 'gravity' },
      { symbol: 'T', meaning: 'time of flight' },
      { symbol: 'H', meaning: 'maximum height' },
      { symbol: 'R', meaning: 'range' },
      { symbol: 'v', meaning: 'impact speed' },
    ],
    hints: {
      timeOfFlight: 'How long the projectile stays in the air.',
      maxHeight: 'Highest point of the flight, measured from the ground.',
      range: 'Horizontal distance covered before it lands.',
      impactSpeed: 'Speed on landing, with both velocity components combined.',
      impactAngle: 'Angle between the landing velocity and the ground.',
    },
    pins: {
      title: 'Pinned runs',
      pin: 'Pin this run',
      clear: 'Clear pins',
      empty: 'Pin a run to keep its arc on the canvas while you change the inputs.',
      full: 'Three runs pinned — clear one to keep another.',
      label: (angle: string, speed: string) => `${angle}° · ${speed} m/s`,
      remove: (label: string) => `Remove pinned run ${label}`,
    },
    vectors: 'Velocity vectors',
    challenge: {
      mode: 'Mode',
      sandbox: 'Sandbox',
      challenge: 'Challenge',
      title: 'Hit the target',
      target: 'Target',
      attempts: 'Attempts',
      hit: 'Hit',
      miss: 'Miss',
      short: 'short',
      long: 'long',
      error: 'Distance error',
      newTarget: 'New target',
      launch: 'Launch',
      idle: 'Targets appear 15 to 60 m away. Set the speed and angle, then launch.',
    },
    note: 'Dotted curve: aimed path · solid curve: distance already flown · dashed curves: pinned runs.',
    solution: [
      'Resolve the velocity',
      'Time of flight',
      'Maximum height',
      'Range',
      'Impact velocity',
    ],
    canvasLabel: (summary: string) =>
      `Projectile flight on graph paper. ${summary} Dotted curve: aimed path. Solid curve: distance already flown. Muted dashed curves: pinned runs.`,
  },
  'free-fall': {
    number: '02',
    navLabel: 'Free Fall',
    title: 'Free Fall',
    tagline: 'Drop a mass and watch speed and height trade places under gravity.',
    insight: 'Switch the gravity preset to Moon and watch the time change.',
    controls: {
      height: 'Drop height',
      initialSpeed: 'Initial downward speed',
      gravity: 'Gravity preset',
      customGravity: 'Gravity',
    },
    examples: {
      drop: 'Drop from 45 m',
      moon: 'Same drop on the Moon',
      thrown: 'Thrown down at 10 m/s',
    },
    custom: 'Custom',
    compare: {
      toggle: 'Compare mode',
      toggleHint: 'Drop two objects at once under two different gravities.',
      second: 'Second gravity',
      title: 'Two drops',
      caption: 'Both objects leave the drop point at the same instant.',
      gravity: 'Gravity',
      difference: 'Difference',
    },
    results: {
      timeToGround: 'Time to ground',
      impactSpeed: 'Impact speed',
      heightNow: 'Height at time t',
      speedNow: 'Speed at time t',
    },
    symbols: [
      { symbol: 'h', meaning: 'drop height' },
      { symbol: 'v₀', meaning: 'initial downward speed' },
      { symbol: 'g', meaning: 'gravity' },
      { symbol: 'T', meaning: 'time to ground' },
      { symbol: 'v', meaning: 'impact speed' },
    ],
    hints: {
      timeToGround: 'Time from release until the object reaches the ground.',
      impactSpeed: 'Speed at the moment of impact, from v² = v₀² + 2gh.',
      heightNow: 'How far the object still has to fall at the current instant.',
      speedNow: 'Speed the object has picked up so far.',
    },
    graphs: {
      height: 'Height above ground',
      speed: 'Speed',
    },
    trail: 'Trail marks are one tenth of the fall apart in time, so the spacing grows.',
    fallen: 'Fallen so far',
    solution: ['Time to ground', 'Impact speed'],
    canvasLabel: (summary: string) =>
      `Falling object on a height scale in metres. ${summary} Dashed trail: earlier positions at equal time intervals.`,
  },
  pendulum: {
    number: '03',
    navLabel: 'Pendulum',
    title: 'Simple Pendulum',
    tagline: 'Swing a bob and follow the period, the angle and the energy exchange.',
    insight: 'Change the mass. The period stays the same.',
    controls: {
      length: 'Length L',
      angle: 'Release angle θ₀',
      mass: 'Mass m',
      gravity: 'Gravity',
    },
    examples: {
      seconds: 'Seconds pendulum',
      bigSwing: 'Big swing',
      long: 'Long pendulum',
    },
    massNote: 'Mass does not change the period — only the energy it carries.',
    note: 'Dashed arc: the swing the release angle allows · fading dots: where the bob has been.',
    smallAngleNote:
      'The small-angle formula is exact only as the swing shrinks; step 2 corrects it.',
    results: {
      smallPeriod: 'Small-angle period',
      correctedPeriod: 'Large-angle period',
      error: 'Small-angle error',
      maxSpeed: 'Maximum speed',
      frequency: 'Frequency',
    },
    symbols: [
      { symbol: 'L', meaning: 'length' },
      { symbol: 'θ₀', meaning: 'release angle' },
      { symbol: 'g', meaning: 'gravity' },
      { symbol: 'T₀', meaning: 'small-angle period' },
      { symbol: 'T', meaning: 'large-angle period' },
      { symbol: 'v', meaning: 'maximum speed' },
      { symbol: 'f', meaning: 'frequency' },
    ],
    hints: {
      smallPeriod: 'T₀ = 2π√(L/g), exact only for very small swings.',
      correctedPeriod: 'T ≈ T₀(1 + θ₀²/16 + 11θ₀⁴/3072) — the honest period at this angle.',
      error: 'How much the small-angle formula under-reports the period.',
      maxSpeed: 'Speed of the bob as it crosses the lowest point.',
      frequency: 'Swings per second, f = 1/T₀.',
    },
    energy: {
      title: 'Energy',
      kinetic: 'Kinetic',
      potential: 'Potential',
      total: 'Total',
    },
    angleReadout: 'Current angle',
    solution: ['Small-angle period', 'Correction for the release angle', 'Maximum speed'],
    canvasLabel: (summary: string) =>
      `Pendulum swinging on a pivot. ${summary} The fading arc shows the swing path.`,
  },
  circuits: {
    number: '04',
    navLabel: 'Circuits',
    title: 'Series and Parallel Circuits',
    tagline:
      'Wire two to four resistors in series or parallel and trace where the current goes.',
    insight: 'Switch to Parallel and watch the total current jump.',
    controls: {
      mode: 'Mode',
      voltage: 'Battery voltage',
      count: 'Resistors',
      resistance: (index: number) => `Resistor R${index}`,
    },
    examples: {
      series: '4 Ω + 6 Ω in series',
      parallel: '4 Ω + 6 Ω in parallel',
      threeParallel: 'Three 10 Ω in parallel',
      /** Detail line of a circuit chip: how many resistors the preset loads. */
      count: (count: number) => `${count} resistors`,
    },
    modes: {
      series: 'Series',
      parallel: 'Parallel',
    },
    results: {
      equivalentResistance: 'Equivalent resistance',
      totalCurrent: 'Total current',
      totalPower: 'Total power',
    },
    symbols: [
      { symbol: 'V', meaning: 'battery voltage' },
      { symbol: 'Rᵢ', meaning: 'one resistor' },
      { symbol: 'R_eq', meaning: 'equivalent resistance' },
      { symbol: 'I', meaning: 'total current' },
      { symbol: 'P', meaning: 'total power' },
    ],
    hints: {
      equivalentResistance:
        'One resistor that would draw the same current from the battery.',
      totalCurrent: 'Current leaving the battery, I = V / R_eq.',
      totalPower: 'Power delivered by the battery, P = V I.',
    },
    table: {
      title: 'Per-resistor values',
      resistor: 'Resistor',
      resistance: 'Resistance',
      voltage: 'Voltage',
      current: 'Current',
      power: 'Power',
      caption: 'Voltage, current and power for each resistor.',
    },
    schematic: {
      battery: 'Battery',
      caption:
        'Circuit schematic. Moving dots follow the current; the faster the dots, the larger the current.',
    },
    solution: ['Equivalent resistance', 'Total current', 'Values per resistor'],
    canvasLabel: (summary: string) => `Circuit schematic with animated current. ${summary}`,
  },
}

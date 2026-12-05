# PCM Visualizer

**See the physics before you solve it.** Move a slider and the simulation, the live numbers and
the worked solution all change together — for projectile motion, free fall, the simple pendulum
and series/parallel circuits.

![PCM Visualizer on a 1440 × 900 desktop: a 20 m/s projectile launched at 45°, with pinned runs at 30°, 45° and 60° kept on the graph paper](docs/screenshots/hero.png)

**Live demo:** https://pcm-visualizer.vercel.app

**Demo video:** link coming soon

## Why

Most students meet projectile motion as a formula to memorise and a set of numbers to plug into it.
The textbook diagram never moves, so the link between an input and the arc it produces stays
abstract, and a worked example on the page is somebody else's numbers anyway. PCM Visualizer keeps
the simulation, the live results and the worked solution on one screen, so changing θ by ten
degrees visibly grows the range, changes the flight time and rewrites the substitution underneath.
Nothing on the page is precomputed or pasted in: every number comes from the same pure physics
functions the unit tests check.

## 30-second tour

1. **Pick a module** from the rail on the left (01–04). The address bar always holds the exact
   setup on screen, so any state you reach is already a link you could send.
2. **Move an input.** Each slider also has a number field, so an exact value can be typed instead of
   dragged. Every input is clamped to its documented range — no `NaN`, no `Infinity`, no error dialogs.
3. **Read the results panel.** Every number carries a unit, a fixed number of decimals, and a
   one-line explanation of what it means.
4. **Read the worked solution** under the canvas: the formula, then the substitution with your own
   numbers, then the answer.
5. **Load an example.** The "Try an example" chips carry input values only — never a result — so a
   preset cannot advertise a number the sliders do not actually produce.
6. **Copy the link.** The current setup is copied as a URL, and pasting it in a new tab restores the
   same inputs and the same screen.
7. **Play it back.** Space plays or pauses, R resets, and the speed buttons run from 0.25× to 2×.

## Modules

Four modules share one frame: canvas and worked solution in the main column, inputs, results and the
module's own extra panel on the right. Each module opens on a working example, so the first thing you
see is a solved flight rather than an empty form.

### 01 · Projectile Motion

Set the speed, angle, height and gravity, then read the flight straight off the equations of motion.

![Projectile Motion screen: graph-paper canvas with the arc, the results panel on the right and the worked solution below](docs/screenshots/projectile-overview.png)

| Canvas | Worked solution |
|:---:|:---:|
| ![Graph-paper canvas: the dotted aimed path, the solid part already flown, apex and landing markers, the projectile with its velocity vectors and a live t / x / y readout](docs/screenshots/projectile-canvas.png) | ![Worked solution: five steps, each with the formula, the substitution using the current numbers and the result](docs/screenshots/projectile-solution.png) |

**What the student can do**

- Drag initial speed (1–100 m/s), launch angle (0–90°), initial height (0–50 m) or gravity
  (0.1–30 m/s²) — or type an exact value into the field beside the track.
- Show or hide the velocity vectors on the moving projectile.
- Pin up to three runs; they stay on the canvas as muted dashed arcs while the sliders move, which
  is how "45° wins at h = 0" stops being a fact to memorise.
- Switch to **Challenge**: a target appears 15–60 m downrange, you launch, and the app judges the
  shot with **Hit** or **Miss** plus the distance error.
- Read time of flight, maximum height, range, impact speed and impact angle.

<img src="docs/screenshots/projectile-results.png" width="360" alt="Results panel: time of flight, maximum height, range, impact speed and impact angle, each with a unit, two decimals and a one-line explanation">

**Pinned runs at 30°, 45° and 60°** — the three arcs kept on the canvas in the hero image above,
listed with their range and flight time:

![Pinned runs panel: three rows, each with its angle and speed, its range and flight time, and a Clear pins button](docs/screenshots/projectile-pins.png)

**Challenge mode** after a launch, with the target distance, the attempt count and the verdict:

![Challenge mode: the target drawn on the ground line, the attempt counter and the verdict for the last shot with its distance error](docs/screenshots/projectile-challenge.png)

**Formulas used**

- `T = (u sin θ + √(u² sin²θ + 2gh)) / g`
- `H = h + u² sin²θ / 2g`
- `R = u cos θ · T`

**Examples:** Classic 45 degrees · Cliff launch · Maximum range

**Try this:** Pin runs at 30, 45 and 60 degrees and compare the ranges.

### 02 · Free Fall

Drop a mass and watch speed and height trade places under gravity.

![Free Fall screen: the falling object on a metre scale with its trail, height–time and speed–time graphs, and the results panel](docs/screenshots/free-fall-overview.png)

| Canvas | Worked solution |
|:---:|:---:|
| ![Height scale in metres with the object, its dashed trail marks at equal time intervals and the two graphs beside it](docs/screenshots/free-fall-canvas.png) | ![Worked solution: time to ground from v₀ and h, then impact speed from v² = v₀² + 2gh](docs/screenshots/free-fall-solution.png) |

**What the student can do**

- Set drop height (1–500 m) and initial downward speed (0–50 m/s).
- Choose gravity from the Earth / Moon / Mars / Jupiter chips, or dial in any value from 0.1 to
  30 m/s²; a gravity that matches a planet lights that planet's chip.
- Turn on **Compare mode** to drop two objects at the same instant under two different gravities,
  with the gap in time and impact speed spelled out.
- Follow the trail marks, which are one tenth of the fall apart in time, so their spacing grows.
- Read time to ground, impact speed, and the height and speed at the current instant.

<img src="docs/screenshots/free-fall-results.png" width="360" alt="Results panel: time to ground, impact speed, and the height and speed at the current instant">

**Compare mode** — the same 45 m drop under Earth and Moon gravity, run at the same instant:

![Compare mode: both objects finished, and a three-row table giving time to ground and impact speed for each gravity plus the difference](docs/screenshots/freefall-compare.png)

**Formulas used**

- `T = (−v₀ + √(v₀² + 2gh)) / g`
- `v = √(v₀² + 2gh)`
- `s = v₀t + ½gt²`

**Examples:** Drop from 45 m · Same drop on the Moon · Thrown down at 10 m/s

**Try this:** Switch the gravity preset to Moon and watch the time change.

### 03 · Simple Pendulum

Swing a bob and follow the period, the angle and the energy exchange.

![Simple Pendulum screen: the bob at its release angle, the swing arc, the results panel and the energy bars](docs/screenshots/pendulum-overview.png)

| Canvas | Worked solution |
|:---:|:---:|
| ![Pendulum canvas: the pivot, the rod, the bob and a fading trail of where it has been, inside the arc the release angle allows](docs/screenshots/pendulum-canvas.png) | ![Worked solution: the small-angle period from L and g, the large-angle correction, then the maximum speed](docs/screenshots/pendulum-solution.png) |

**What the student can do**

- Set length (0.1–5 m), release angle (1–90°), mass (0.1–10 kg) and gravity.
- Watch the kinetic and potential bars trade places while the total stays put — the swing is
  integrated with RK4, so nothing is faked to make the total look constant.
- Read the small-angle period, the honest period at this release angle, how far the small-angle
  formula is off, the maximum speed and the frequency.
- Move the mass and see that the period does not budge: mass only changes the energy carried.

<img src="docs/screenshots/pendulum-results.png" width="360" alt="Results panel: small-angle period, large-angle period, the small-angle error in percent, maximum speed and frequency">

**Mid-swing**, paused a fraction of a period in, with the energy bars part-filled:

![The pendulum caught mid-swing, with the kinetic, potential and total energy bars and the current angle](docs/screenshots/pendulum-energy.png)

**Formulas used**

- `T₀ = 2π√(L/g)`
- `T ≈ T₀(1 + θ₀²/16 + 11θ₀⁴/3072)`
- `v_max = √(2gL(1 − cos θ₀))`

**Examples:** Seconds pendulum · Big swing · Long pendulum

**Try this:** Change the mass. The period stays the same.

### 04 · Series and Parallel Circuits

Wire two to four resistors in series or parallel and trace where the current goes.

![Series and Parallel Circuits screen: the schematic with the battery and two resistors, the results panel and the per-resistor table](docs/screenshots/circuits-overview.png)

| Canvas | Worked solution |
|:---:|:---:|
| ![Circuit schematic: the battery and the resistors drawn as canvas paths, with moving dots whose speed follows the current](docs/screenshots/circuits-canvas.png) | ![Worked solution: equivalent resistance for the chosen mode, the total current from I = V / R_eq, then the values per resistor](docs/screenshots/circuits-solution.png) |

**What the student can do**

- Switch between series and parallel, set the battery from 1 to 24 V, choose two to four resistors
  and set each one between 1 Ω and 100 Ω.
- Watch the current as moving dots on the schematic: the faster the dots, the larger the current, so
  parallel wiring visibly speeds them up.
- Read equivalent resistance, total current and total power, plus a table of the voltage, current and
  power for each individual resistor.
- On a phone the table reflows into one card per resistor, so five columns of numbers never push the
  page sideways.

<img src="docs/screenshots/circuits-results.png" width="360" alt="Results panel: equivalent resistance, total current and total power, each with a unit and a one-line explanation">

**Series**, 4 Ω + 6 Ω on a 12 V battery:

![The series board, its results and the per-resistor table](docs/screenshots/circuits-series.png)

**Parallel**, three 10 Ω resistors on the same 12 V battery — the equivalent resistance drops and
the total current jumps:

![The parallel board with three resistors, its results and the per-resistor table with three rows](docs/screenshots/circuits-parallel.png)

**Formulas used**

- Series: `R_eq = Σ Rᵢ`
- Parallel: `1/R_eq = Σ (1/Rᵢ)`
- `I = V / R_eq` and `P = V I`

**Examples:** 4 Ω + 6 Ω in series · 4 Ω + 6 Ω in parallel · Three 10 Ω in parallel

**Try this:** Switch to Parallel and watch the total current jump.

## Works on phones

Both pictures below are the real app at 390 × 844.

| <img src="docs/screenshots/mobile-projectile.png" width="300" alt="Projectile Motion on a 390 pixel wide phone: the canvas first, then the inputs"> | <img src="docs/screenshots/mobile-circuits.png" width="300" alt="Series circuit on a 390 pixel wide phone: the schematic, the inputs and the per-resistor table as cards"> |
|:---:|:---:|
| Projectile Motion — canvas first, inputs below | Series circuit — the table becomes one card per resistor |

The layout collapses to a single column below 1100 px with the canvas first, pointer-sized controls
grow to a 44 px touch target, and `scripts/capture-screenshots.mjs` asserts
`document.documentElement.scrollWidth <= document.documentElement.clientWidth` on all four modules at
390 px. That check currently reports `PASS` for all four.

## How it is built

- **The physics is pure.** `src/physics` holds plain functions — `solveProjectile`, `solveFreeFall`,
  `pendulumEnergy`, `solveCircuit` and friends — with no React and no DOM. 120 unit tests in 11 files
  pin the formulas down; the last `npm test` printed `Test Files 11 passed (11)` and
  `Tests 120 passed (120)`.
- **The renderers are pure too.** Every scene is a `draw(ctx, state, theme)` function, drawn in CSS
  pixels through a context transform that absorbs the device pixel ratio, so the same code that
  paints the canvas can be read without a browser.
- **Formulas are typeset with KaTeX**, so the worked solution shows real notation instead of plain
  text, and every string the student reads lives in `src/i18n`.
- **One formatting rule everywhere:** a fixed number of decimals (two by default), a unit, and never
  `NaN` or `Infinity`; inputs are clamped to the documented ranges, so no typed or hand-edited value
  can break a screen.
- **Stack:** Vite, React 18, TypeScript, CSS Modules over a single token file, HTML5 Canvas 2D, KaTeX,
  Vitest. No backend, no API keys, no UI component library.
- **Last production build:** `tsc --noEmit` clean, then `vite build` → `dist/assets/index-*.js`
  475.18 kB (gzip 148.73 kB) and `index-*.css` 66.60 kB (gzip 14.54 kB), built in 6.75 s.

```
src/
  physics/     pure physics functions + tests
  lib/         hash links, number formatting, frame timing, small hooks + tests
  components/  layout, shared UI, result cards, solution steps
  modules/     one component per module + the shared module scaffold
  canvas/      pure draw functions, theme reader, DPR-aware canvas hook
  i18n/        en.ts and modules.ts — every UI string lives here
  styles/      tokens.css (the only place with colour literals) + global.css
scripts/
  capture-screenshots.mjs   drives Chrome to rebuild docs/screenshots
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest: physics and helper unit tests
npm run build      # type check, then production build
npm run preview    # serve the production build locally
```

### Regenerate screenshots

```bash
npm install --no-save playwright-core   # installed, but not added to package.json
node scripts/capture-screenshots.mjs
```

The script drives the Chrome (or Edge) already installed on the machine — no browser download. It
shoots the deployed site by default; set `BASE_URL=http://localhost:4173` to shoot a local build
instead. Every state is set through the URL hash, so a rerun reproduces the same images, and it
prints each file with its size, reports `PASS`/`FAIL` for the 390 px overflow check on all four
modules, and exits non-zero if the page logs a console error.

## How it was built (AI disclosure)

This is a solo build for **GenHacks 2026**, written with AI coding assistants. The physics is not
taken on trust because of that: every formula lives in a pure function covered by unit tests, and the
app says the same thing about itself in its About dialog.

## License

No `LICENSE` file is in this repository, so no licence is granted yet — the source is public as a
GenHacks 2026 submission. Open an issue if you would like to reuse it.

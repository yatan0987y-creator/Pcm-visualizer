# PCM Visualizer: Product Requirements Document

Hackathon: GenHacks 2026 (Devpost) | Track: Open | Solo build
Internal target to submit: 24 Dec 2026 (official deadline 26 Dec 2026, 5:00 PM EST)

---

## 1. Overview

PCM Visualizer is a browser-based physics lab. A student changes real inputs (speed, angle, length, voltage) with sliders and instantly sees an accurate animated simulation, live results, and a worked solution with their own numbers substituted into each formula.

**Problem.** Students in Class 11-12 PCM memorize formulas for projectile motion, pendulums, free fall and circuits without building intuition. Textbook diagrams are static, so "what happens if I double the angle?" never gets answered.

**Solution.** Four interactive modules where every answer is computed from the real formulas, animated on a canvas, and explained step by step. The student can pin runs to compare them (for example 30 vs 45 vs 60 degrees) and discover the physics instead of memorizing it.

**One-line pitch.** See the physics before you solve it.

## 2. Goals and non-goals

Goals
- A judge understands the app within 10 seconds of opening it.
- Every computed value is correct (verified by automated tests in section 9).
- It looks like a deliberately designed product, not a generated template.
- It works offline-capable in the browser, with no backend and no API keys.

Non-goals
- No login, database, payments or backend.
- No AI/LLM features in this version (so no API keys can leak).
- No mixed series-parallel circuits, no air resistance, no 3D.
- No native mobile app. The web app must be responsive.

## 3. Users

- Primary: Class 11-12 PCM students preparing for boards and JEE.
- Secondary: teachers who want a quick classroom demo.
- Third: hackathon judges, who will click around for about 2 minutes.

## 4. Scope and priorities

P0 (must ship)
- App shell with module navigation, design system, responsive layout.
- Module 1: Projectile Motion (complete, with worked solution and pin-run compare).
- Module 2: Free Fall.
- Module 3: Simple Pendulum.
- Module 4: Series and Parallel Circuits.
- Unit tests for all physics functions.
- Deployed live URL.

P1 (ship if on schedule)
- Projectile "Hit the target" challenge mode.
- Shareable setup link (inputs encoded in the URL hash).
- Free Fall compare mode (Earth vs Moon drop side by side).

P2 (only if everything else is done)
- English / Hinglish toggle (all UI text already lives in one translations file).
- Light theme.

If behind schedule, cut P1 and P2. Never cut tests or polish of P0.

## 5. Module specifications

### Conventions (all modules)
- SI units. y axis points up. Gravity `g` is editable, default 9.8 m/s^2, minimum 0.1.
- UI shows angles in degrees. Physics functions take radians.
- Display numbers with 2 decimal places and units. Use tabular monospace numerals.
- All physics lives in `src/physics/*.ts` as pure functions with no React or DOM code.
- Handle edge cases: speed 0, angle 0 or 90, height 0. Never show NaN or Infinity; clamp inputs.

### 5.1 Projectile Motion

Inputs (slider + number field, both in sync)
- Initial speed v: 1 to 100 m/s (default 20)
- Launch angle theta: 0 to 90 degrees (default 45)
- Initial height h: 0 to 50 m (default 0)
- Gravity g (default 9.8)

Formulas
- vx = v cos(theta)
- vy0 = v sin(theta)
- Time of flight T = (vy0 + sqrt(vy0^2 + 2 g h)) / g
- Max height H = h + vy0^2 / (2 g)
- Range R = vx * T
- Position: x(t) = vx t, y(t) = h + vy0 t - (1/2) g t^2
- Impact velocity: vy_f = vy0 - g T, impact speed = sqrt(vx^2 + vy_f^2), impact angle below horizontal = atan(|vy_f| / vx)

Outputs: time of flight, max height, range, impact speed, impact angle.

Canvas behavior
- Graph-paper grid with labeled axes in meters; scale adapts to the trajectory automatically.
- Dotted full trajectory drawn upfront; the projectile animates along it.
- Velocity vector arrows during flight: vx in teal, vy in coral. A readout next to the projectile shows t, x, y.
- Play / Pause / Reset, speed control (0.25x, 0.5x, 1x, 2x). Space toggles play, R resets.
- Apex marker with its height label. Landing marker with its range label.

Pin run (compare)
- "Pin this run" saves the current trajectory as a muted dashed curve labeled like "30 deg, 20 m/s".
- Up to 3 pinned runs. "Clear pins" removes them. This lets a student see that 45 degrees gives the maximum range at h = 0.

Worked solution panel (steps, each with formula, substitution, result)
1. Resolve the velocity into components
2. Time of flight
3. Maximum height
4. Range
5. Impact velocity
Numbers in substitutions update live as sliders move. Render formulas with KaTeX.

P1: Hit the target challenge
- A target appears at a random distance 15 to 60 m (ground level, radius 1.5 m).
- The student tunes speed and angle, launches, and sees hit or miss with the distance error. Attempt counter, "New target" button.

### 5.2 Free Fall

Inputs
- Drop height h: 1 to 500 m (default 45)
- Initial downward speed v0: 0 to 50 m/s (default 0)
- Gravity presets: Earth 9.8, Moon 1.62, Mars 3.71, Jupiter 24.79, plus custom.

Formulas (positive direction downward from the drop point)
- Time to ground T = (-v0 + sqrt(v0^2 + 2 g h)) / g
- Impact speed v = sqrt(v0^2 + 2 g h)
- Distance fallen: s(t) = v0 t + (1/2) g t^2; speed v(t) = v0 + g t

Canvas: a tall scene with a height scale, a falling object with a motion trail (positions drawn at equal time intervals so the spacing grows), live readouts.
Mini graphs below: position vs time and velocity vs time, with a moving marker.
Worked solution: time to ground, impact speed.

P1: Compare mode drops two objects at once under two different gravity presets (for example Earth vs Moon) and shows the time difference.

### 5.3 Simple Pendulum

Inputs
- Length L: 0.1 to 5 m (default 1)
- Initial angle theta0: 1 to 90 degrees (default 30)
- Gravity g
- Mass (0.1 to 10 kg). It must have no effect on the period, and the UI should say so ("Mass does not change the period.").

Formulas
- Small-angle period T0 = 2 pi sqrt(L / g)
- Better period estimate (theta0 in radians): T ~ T0 (1 + theta0^2/16 + 11 theta0^4/3072)
- Max speed at the bottom: v_max = sqrt(2 g L (1 - cos(theta0)))
- Simulation: integrate theta'' = -(g / L) sin(theta) with RK4 and a fixed step of 1/240 s. Do not use the small-angle approximation for the animation.

Outputs: small-angle period, better-estimate period, "small-angle error %" between them, max speed, frequency.

Canvas: pendulum bob on a rod with a pivot, a fading arc trail, and a live angle readout.
Energy panel: live bars for kinetic and potential energy showing the exchange, with total energy constant.
Worked solution: period (small-angle), correction for large angle, max speed.

### 5.4 Series and Parallel Circuits

Inputs
- Mode: Series or Parallel
- Battery voltage V: 1 to 24 V (default 12)
- Resistors: 2 to 4, each 1 to 100 ohm (default 4 and 6)

Formulas
- Series: R_eq = sum(R_i); I = V / R_eq; each resistor V_i = I R_i
- Parallel: 1 / R_eq = sum(1 / R_i); each resistor I_i = V / R_i; I_total = V / R_eq
- Power: P_i = V_i * I_i; total P = V * I_total

Outputs: equivalent resistance, total current, and a table with voltage, current and power per resistor.

- Canvas 2D schematic: a clean circuit drawing with standard symbols (battery plates, zigzag resistors, wires) drawn as canvas paths. Animated current: dots move along the wires, with speed proportional to current. In parallel, each branch's dots reflect that branch's current. Value labels sit on each component.
Worked solution: equivalent resistance, total current, per-resistor values.
Guard: minimum resistance 1 ohm so a short circuit is impossible.

## 6. UX specification

### Layout
- Header: wordmark "PCM Visualizer" with a small inline SVG mark (a parabola arc ending in a dot, amber). Right side: the text "GenHacks 2026". No marketing hero. The app opens directly on Projectile Motion with the default example already animated, so the canvas is never empty.
- Desktop (1100px and wider), three columns:
  - Left rail (about 200px): numbered module list: 01 Projectile, 02 Free Fall, 03 Pendulum, 04 Circuits. Active item has an amber left border.
  - Center: the canvas, with playback controls under it.
  - Right panel (about 360px): Controls on top, Results below, then Worked solution (collapsible steps).
- Tablet (700 to 1100px): left rail collapses into a top tab bar; canvas on top, controls and results below.
- Mobile (under 700px): canvas first (full width), playback controls, then a stacked Controls / Results / Solution with section headers. Touch-friendly sliders (44px tap targets).
- Canvas scales with devicePixelRatio and resizes with its container.

### Interaction details
- Sliders update the simulation live (debounced to animation frames). Changing an input redraws the new trajectory immediately and parks the animation at the end of the new path, so the whole new arc is visible while the slider moves; Play (or Space) replays it from t = 0.
- Result numbers animate smoothly to new values (short ease, under 200 ms), and respect reduced motion.
- Keyboard: Space = play/pause, R = reset, arrow keys adjust the focused slider, Tab order follows visual order.
- Tooltips on result labels explain the physics in one sentence.
- URL hash stores the active module (and, in P1, the input values).

### States
- Default example preloaded in every module.
- Invalid number input: clamp to range and show a small inline hint, never an error dialog.
- Reduced motion: show the full static trajectory and a Play button instead of auto-playing.

### Accessibility
- Text contrast at least 4.5:1 (verify the muted text color).
- Visible focus ring: 2px amber outline with 2px offset.
- Every control has a label. Results region uses aria-live="polite" but only announces on user-triggered changes.
- Canvas gets a text alternative summarizing the current result.

## 7. Design system

Concept: a lab notebook crossed with an instrument panel. Dark graphite surfaces, graph-paper canvas, one warm signal color for what matters, and one cool color for secondary data. It should feel calm and precise, like measurement software, and not like a generic AI landing page.

### Color tokens (put in `src/styles/tokens.css`, use only these)
```css
:root {
  --bg: #0E1210;          /* app background, graphite with a slight green cast */
  --panel: #151B18;       /* cards and panels */
  --raised: #1C2420;      /* inputs, hover states */
  --line: #26312B;        /* borders, minor grid lines */
  --line-strong: #34433B; /* major grid lines, active borders */
  --text: #E9EEEA;
  --muted: #93A59B;       /* secondary text, axis labels */
  --amber: #FFB020;       /* primary: trajectory, key results, CTAs, focus */
  --amber-ink: #0E1210;   /* text on amber buttons */
  --teal: #38D0B9;        /* secondary: horizontal velocity, pinned highlights */
  --coral: #FF6A55;       /* tertiary: vertical velocity, impact, warnings */
  --radius: 8px;
}
```
Usage rules: amber is for the single most important thing on screen (the live trajectory, the main result, the primary button). Teal and coral are only for data (vectors, secondary curves). Muted gray is for pinned runs and axis labels. Never use more than 3 accent colors on one screen.

### Typography (install via `@fontsource` packages, no external CDN)
- Display (module titles only): Fraunces, 600
- UI text: IBM Plex Sans, 400 / 500 / 600
- Numbers, formulas, readouts: IBM Plex Mono with `font-variant-numeric: tabular-nums`
- Scale: 12 / 14 / 16 / 20 / 28 / 40 px. Body 14-16px, line-height 1.5.

### Spacing and shape
- 4px base unit: 4, 8, 12, 16, 24, 32, 48.
- Radius 8px on panels and inputs, 999px only for small tags.
- 1px borders using `--line`. No heavy shadows; panels are flat and defined by borders.

### Components
- Panel: `--panel` background, 1px `--line` border, 16px padding, small uppercase muted section label (letter-spacing 0.08em).
- Slider: 4px track in `--line-strong`, amber filled portion, 16px thumb with a 2px `--bg` border. Number field beside it in mono.
- Button primary: amber background, `--amber-ink` text, 8px radius. Secondary: transparent with 1px `--line-strong` border.
- Result card: label in muted, big mono number in `--text` (the single headline result in amber), unit in muted.
- Step in worked solution: step number, formula (KaTeX), substitution line, result line in amber mono.
- Canvas: `--bg` fill, minor grid every 1 unit in `--line`, major grid every 5 units in `--line-strong`, axis labels in muted mono 11px.

### Anti-slop rules (important)
- No purple or blue-purple gradients, no gradient text, no glassmorphism or blur effects, no neon glows.
- No emojis as icons. Use simple inline SVG or text.
- No stock hero section, floating blobs, or decorative illustrations.
- No lorem ipsum, no vague claims like "AI-powered" or "revolutionary". Copy is short, specific and instructional.
- Do not make every element a rounded card with the same shadow.
- No UI component libraries (no MUI, Chakra, shadcn defaults). All components are custom using the tokens above.
- Every number shown has units. Every label says what it measures.

## 8. Technical specification

Stack
- Vite + React 18 + TypeScript
- Plain CSS with CSS variables and CSS Modules (no Tailwind, no UI kit)
- HTML5 Canvas 2D for every scene, including the circuit schematic (battery plates, zigzag resistors and wires are canvas paths, not inline SVG)
- KaTeX for formulas
- Vitest for unit tests
- Allowed dependencies only: react, react-dom, katex, @fontsource/fraunces, @fontsource/ibm-plex-sans, @fontsource/ibm-plex-mono, vitest, and the standard Vite/TypeScript dev tooling. Ask before adding anything else.

Structure
```
src/
  physics/        projectile.ts  freefall.ts  pendulum.ts  circuits.ts  (+ *.test.ts)
  components/     layout, controls, results, solution steps, shared UI
  modules/        ProjectileModule, FreeFallModule, PendulumModule, CircuitsModule
  canvas/         renderers (pure draw functions) and useAnimationLoop hook
  i18n/           en.ts  (all UI strings live here)
  styles/         tokens.css  global.css
  App.tsx  main.tsx
```

Rendering rules
- Animation is time-based using the requestAnimationFrame timestamp and a speed multiplier. It must not depend on frame rate.
- Renderers are pure functions: `draw(ctx, state, theme)`. Physics results come from `src/physics` only. No formulas inside components.
- Keep each file under 300 lines. Add short comments explaining the physics.

Performance: initial load under 2 seconds on a normal connection; animation at a steady 60 fps on a mid-range laptop.

Deployment: free static hosting (Vercel or Netlify). The live URL goes on the Devpost page.

## 9. Testing requirements

Write Vitest tests for every physics function. All must pass before a milestone is considered done. Tolerances are shown.

Projectile
- v = 20, theta = 45 deg, h = 0, g = 9.8: T = 2.89 s, H = 10.20 m, R = 40.82 m, impact speed = 20.00 m/s (tolerance 0.01)
- v = 15, theta = 30 deg, h = 10, g = 9.8: T = 2.39 s, H = 12.87 m, R = 30.99 m (tolerance 0.01)
- Edge cases: theta = 0 with h > 0 still lands; theta = 90 gives range ~ 0; v = 0 with h > 0 is a plain drop.

Free fall
- h = 45, v0 = 0, g = 9.8: T = 3.03 s, impact speed = 29.70 m/s
- h = 45, v0 = 0, g = 1.62 (Moon): T = 7.45 s, impact speed = 12.07 m/s

Pendulum
- L = 1, g = 9.8: small-angle period = 2.007 s
- L = 1, g = 9.8, theta0 = 60 deg: simulated period ~ 2.154 s (tolerance 0.01)
- L = 1, g = 9.8, theta0 = 30 deg: max speed = 1.62 m/s
- Changing mass must not change any output.
- Energy check: KE + PE stays constant within 0.1% over 10 periods.

Circuits (V = 12)
- Series 4 ohm + 6 ohm: R_eq = 10, I = 1.2 A, V1 = 4.8 V, V2 = 7.2 V, total P = 14.4 W
- Parallel 4 ohm + 6 ohm: R_eq = 2.4, I_total = 5.0 A, I1 = 3.0 A, I2 = 2.0 A, total P = 60.0 W

## 10. Milestones

| Milestone | Target date | Deliverable |
|---|---|---|
| M0 | 3 Dec | Scaffold, tokens, fonts, layout shell, navigation, physics test setup |
| M1 | 6 Dec | Projectile complete: sim, results, worked solution, pin runs, tests passing |
| M2 | 11 Dec | Free Fall and Pendulum complete with tests |
| M3 | 15 Dec | Circuits complete with tests |
| M4 | 19 Dec | P1 features if on time, responsive and accessibility pass, bug fixes |
| M5 | 23 Dec | Deploy, README with screenshots, demo video, Devpost page |
| Submit | 24 Dec | Submit. 25 to 26 Dec is buffer only. |

The official deadline (26 Dec, 5:00 PM EST) is 27 Dec at about 3:30 AM IST. Do not rely on the buffer.

## 11. Working rules for the coding agent

1. Read this entire PRD before writing code. Work on one milestone at a time and stop to report after each one.
2. Never change a formula from section 5 without asking. Every physics function must match the test values in section 9.
3. Before saying a milestone is done, run `npm test` and `npm run build` and fix all errors and warnings.
4. Do not add dependencies beyond the allowed list.
5. Use only the color tokens and fonts from section 7. No hard-coded colors outside `tokens.css`.
6. No placeholder text, no emojis in the UI, no lorem ipsum.
7. Keep files small, with comments explaining the physics. Commit after each working feature with a clear message such as `feat(projectile): add worked solution panel`.
8. If something is unclear, ask a question instead of inventing a requirement.

## 12. Submission checklist

Devpost requirements: project page (name, what it does, how it was built, tools used), a demo video of up to 3 minutes on YouTube or Vimeo with embedding enabled, a link to the public GitHub repo, the chosen track (Open), and every team member added.

- [ ] Public GitHub repo with a visible commit history from the start of the project
- [ ] README: what and why, features, screenshots or GIF, tech stack, how to run, physics formulas used, and an honest disclosure of which AI tools were used and for what
- [ ] Live demo URL
- [ ] Demo video under 3:00
- [ ] Devpost project page with the track set to Open
- [ ] Everything is public and the links work before the deadline
- [ ] The project is entirely new work started during GenHacks (no reused earlier projects)

Demo video outline
- 0:00-0:20 The problem: students memorize formulas without intuition.
- 0:20-1:40 Projectile live demo: change angle, pin runs to compare 30/45/60 degrees, show the worked solution updating with the numbers.
- 1:40-2:20 Quick tour of Free Fall (Earth vs Moon), Pendulum (energy bars) and Circuits (current flow).
- 2:20-2:50 How it was built (React, Canvas, tested physics), AI tools disclosure, what comes next (Hinglish toggle, more topics).
- End card: live URL and repo.

Judging criteria and how this project addresses them
- Impact: a real study problem the builder lives as a PCM student.
- Technical execution: tested physics engine, RK4 pendulum, responsive canvas rendering, deployed.
- Creativity: pin-run comparison, planet gravity presets, hit-the-target challenge, energy bars.
- Presentation: a clear 3-minute video and a README with screenshots.

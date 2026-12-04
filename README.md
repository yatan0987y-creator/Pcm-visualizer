# PCM Visualizer

An interactive physics lab for Class 11–12 PCM students. Change real inputs with sliders and
watch an accurate simulation, live results and a worked solution that uses your own numbers.

Built for **GenHacks 2026** (Open track, solo build).

## Status

| Milestone | Scope | State |
| --- | --- | --- |
| M0 | Scaffold, design tokens, fonts, layout shell, navigation, test setup | Done |
| M1 | Projectile Motion: simulation, results, worked solution, pin runs, tests | Done |
| M2 | Free Fall (with compare mode) and Simple Pendulum | Done |
| M3 | Series and Parallel Circuits | Done |
| M4 | P1 features, responsive + accessibility pass | Done |
| M5 | Deploy, README with screenshots, demo video, Devpost page | Remaining |

All four modules, the deep links, example presets and the accessibility pass are in place and
covered by 120 unit tests. What is left is the submission work in M5.

## How to run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest, physics + helper unit tests
npm run build      # type check, then production build
npm run preview    # serve the production build locally
```

## Stack

Vite + React 18 + TypeScript, plain CSS with tokens and CSS Modules, HTML5 Canvas 2D for the
animated scenes and for the circuit schematic (drawn as canvas paths), KaTeX for formulas,
Vitest for tests.
No backend, no API keys, no UI component library.

## Layout of the code

```
src/
  physics/     pure physics functions + tests
  lib/         hash links, number formatting, frame timing, small hooks + tests
  components/  layout, shared UI, result cards, solution steps
  modules/     one component per module + the shared module scaffold
  canvas/      pure draw functions, theme reader, DPR-aware canvas hook
  i18n/        en.ts — every UI string lives here
  styles/      tokens.css (only place with colour literals) + global.css
```

## Principles

- Physics lives in `src/physics` as pure functions; components never do maths.
- Every displayed number carries a unit and two decimals; NaN and Infinity are never shown.
- Colours and type come only from `src/styles/tokens.css`.
- Renderers are pure: `draw(ctx, state, theme)`.

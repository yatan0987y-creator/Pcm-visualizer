#!/usr/bin/env node
/**
 * Capture the screenshots that README.md embeds, from a running copy of the app.
 *
 *   node scripts/capture-screenshots.mjs
 *   BASE_URL=http://localhost:4173 node scripts/capture-screenshots.mjs
 *
 * `playwright-core` is deliberately *not* a dependency of the app: install it
 * with `npm install --no-save playwright-core` and this script drives the Chrome
 * (or Edge) that is already on the machine — no browser download.
 *
 * Every state is set through the URL hash, because the app mirrors its sliders
 * there (`#/projectile?speed=20&angle=45`). That makes the run reproducible, and
 * an input change parks the animation at the end of the path, so no screenshot
 * catches a half-drawn arc. The few things a hash cannot carry — pinned runs, a
 * mode switch, a mid-swing pause — are driven through the same controls a
 * student presses, addressed by their accessible name.
 */
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

/** Target site; override with BASE_URL to shoot a local build instead. */
const BASE_URL = (process.env.BASE_URL ?? 'https://pcm-visualizer.vercel.app').replace(/\/+$/, '')

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(HERE, '..', 'docs', 'screenshots')

/** Desktop shots: a 1440x900 window at 2x, on the app's own dark theme. */
const DESKTOP = {
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  colorScheme: 'dark',
}

/** Phone shots: iPhone-class 390x844 at 3x, with a real mobile viewport. */
const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  colorScheme: 'dark',
  isMobile: true,
  hasTouch: true,
}

/** Long enough for fonts, KaTeX and the canvas' ResizeObserver to settle. */
const SETTLE_MS = 400

/** Gravity used by every deterministic hash below, m/s². */
const GRAVITY = 9.8

const shots = []
const consoleErrors = []
const failures = []

// ---------------------------------------------------------------------------
// Page helpers
// ---------------------------------------------------------------------------

/** Chrome first, then the Edge that ships with Windows. Fail loudly if neither. */
async function launchBrowser() {
  const tried = []
  for (const channel of ['chrome', 'msedge']) {
    try {
      const browser = await chromium.launch({ channel, headless: true })
      console.log(`Browser: ${channel} (${browser.version()})`)
      return browser
    } catch (error) {
      tried.push(`  ${channel}: ${String(error.message).split('\n')[0]}`)
    }
  }
  throw new Error(`No installed browser could be launched.\n${tried.join('\n')}`)
}

/** A page whose console errors and uncaught exceptions are collected, not ignored. */
async function openPage(context, label) {
  const page = await context.newPage()
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`${label} console: ${message.text()}`)
  })
  page.on('pageerror', (error) => consoleErrors.push(`${label} pageerror: ${error.message}`))
  return page
}

/** Wait for webfonts and a short settle beat; called before every shot. */
async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(SETTLE_MS)
}

/**
 * Load one deterministic state and wait until the module has actually rendered.
 * `hash` is a full hash such as "#/projectile?speed=20&angle=45".
 *
 * The counter in the query string matters: navigating from "#/projectile?a" to
 * "#/projectile?b" is a same-document navigation, so React would keep the old
 * sliders, pins and mode instead of re-seeding from the hash. A unique query
 * forces a fresh document, which is what makes each state deterministic.
 */
let navigations = 0

async function openModule(page, hash) {
  navigations += 1
  await page.goto(`${BASE_URL}/?shot=${navigations}${hash}`, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole('heading', { level: 1 }).waitFor({ timeout: 30000 })
  await page.waitForTimeout(150)
}

/**
 * Save one screenshot. `target` crops to that element; otherwise the whole
 * viewport (or the whole page, with `fullPage`) is captured from scroll top with
 * nothing focused, so a retake matches the committed image.
 */
async function capture(page, file, { fullPage = false, target = null } = {}) {
  if (target) {
    await target.scrollIntoViewIfNeeded()
  } else {
    await page.evaluate(() => window.scrollTo(0, 0))
  }
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  })
  await page.mouse.move(0, 0)
  await settle(page)

  const filePath = path.join(OUT_DIR, file)
  if (target) await target.screenshot({ path: filePath })
  else await page.screenshot({ path: filePath, fullPage })

  shots.push(file)
  console.log(`  saved ${file}`)
}

/** A panel is a <section> with an h2 heading; address it by that heading. */
function panelNamed(page, name) {
  return page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name, exact: true }) })
    .first()
}

/** The canvas stage carries role="img" plus a description of what it shows. */
function canvasStage(page) {
  return page.getByRole('img').first()
}

/** Type an exact value into a slider's number field (accessible name "<label> value"). */
async function setNumber(page, label, value) {
  const field = page.getByLabel(`${label} value`, { exact: true })
  await field.fill(String(value))
  await field.blur()
  await page.waitForTimeout(60)
}

/** The four shots every module contributes: overview plus three close-ups. */
async function captureModuleShots(page, moduleId) {
  await capture(page, `${moduleId}-overview.png`)
  await capture(page, `${moduleId}-canvas.png`, { target: canvasStage(page) })
  await capture(page, `${moduleId}-solution.png`, { target: panelNamed(page, 'Worked solution') })
  await capture(page, `${moduleId}-results.png`, { target: panelNamed(page, 'Results') })
}

// ---------------------------------------------------------------------------
// Projectile: hero with pinned runs, then the challenge mode
// ---------------------------------------------------------------------------

/** Horizontal range for a launch from ground level, m. Same maths as the app. */
function flightRange(speed, angleDeg, gravity = GRAVITY) {
  const theta = (angleDeg * Math.PI) / 180
  // R = vx * T with T = vy0 / g, so R = 2 vx vy0 / g = u² sin 2θ / g.
  return (2 * speed * Math.cos(theta) * speed * Math.sin(theta)) / gravity
}

/**
 * The nearest whole-number speed/angle pair to a target distance, so the
 * challenge shot lands inside the 1.5 m ring while the sliders still read as
 * integers. Nothing here fakes a result: the app judges the shot itself.
 */
function aimAt(target, gravity = GRAVITY) {
  let best = { speed: 20, angle: 45, error: Number.POSITIVE_INFINITY }
  for (let speed = 5; speed <= 60; speed += 1) {
    for (let angle = 30; angle <= 60; angle += 1) {
      const error = Math.abs(flightRange(speed, angle, gravity) - target)
      if (error < best.error) best = { speed, angle, error }
    }
  }
  return best
}

async function captureProjectile(page) {
  console.log('Projectile')
  const pin = page.getByRole('button', { name: 'Pin this run', exact: true })

  // Hero: 20 m/s at 45°, with the runs at 30°, 45° and 60° kept on the canvas.
  await openModule(page, '#/projectile?speed=20&angle=30&height=0&g=9.8')
  await pin.click()
  await setNumber(page, 'Launch angle', 45)
  await pin.click()
  await setNumber(page, 'Launch angle', 60)
  await pin.click()
  await setNumber(page, 'Launch angle', 45)
  const pinned = panelNamed(page, 'Pinned runs').locator('li')
  const pinnedCount = await pinned.count()
  if (pinnedCount !== 3) throw new Error(`hero.png needs 3 pinned runs, found ${pinnedCount}`)
  console.log('  hero: three pinned runs at 30, 45 and 60 degrees')
  await capture(page, 'hero.png')
  await capture(page, 'projectile-pins.png', { target: panelNamed(page, 'Pinned runs') })

  // Overview and close-ups of the plain sandbox state.
  await openModule(page, '#/projectile?speed=20&angle=45&height=0&g=9.8')
  await captureModuleShots(page, 'projectile')

  // Challenge: switch mode, aim at the target the app drew, launch, keep the verdict.
  await page.getByRole('button', { name: 'Challenge', exact: true }).click()
  const challengePanel = panelNamed(page, 'Hit the target')
  await challengePanel.waitFor()
  const targetText = await challengePanel.locator('dd').first().innerText()
  const target = Number.parseFloat(targetText)
  if (!Number.isFinite(target)) throw new Error(`Unreadable target distance: "${targetText}"`)
  const aim = aimAt(target)
  console.log(`  target ${target} m -> ${aim.speed} m/s at ${aim.angle} deg`)
  await setNumber(page, 'Initial speed', aim.speed)
  await setNumber(page, 'Launch angle', aim.angle)
  await page.getByRole('button', { name: '2×', exact: true }).click()
  await page.getByRole('button', { name: 'Launch', exact: true }).click()
  const verdict = page.getByText(/Distance error/)
  await verdict.waitFor({ timeout: 30000 })
  const verdictText = (await verdict.innerText()).replace(/\s+/g, ' ').trim()
  if (!/\b(Hit|Miss)\b/.test(verdictText)) throw new Error(`No verdict on screen: "${verdictText}"`)
  console.log(`  verdict: ${verdictText}`)
  await capture(page, 'projectile-challenge.png', { fullPage: true })
}

// ---------------------------------------------------------------------------
// Free Fall, Simple Pendulum, Series and Parallel
// ---------------------------------------------------------------------------

async function captureFreeFall(page) {
  console.log('Free Fall')
  await openModule(page, '#/free-fall?height=45&v0=0&g=9.8')
  await captureModuleShots(page, 'free-fall')

  // Compare mode: Earth against the Moon, both drops parked on the ground line.
  await page.getByRole('switch', { name: /compare mode/i }).click()
  await page.getByRole('heading', { name: 'Two drops', exact: true }).waitFor()
  const compareRows = await panelNamed(page, 'Two drops').locator('tbody tr').count()
  if (compareRows !== 3) throw new Error(`Compare table needs 3 rows, found ${compareRows}`)
  console.log('  compare table: Earth, Moon and the difference')
  await capture(page, 'freefall-compare.png', { fullPage: true })
}

async function capturePendulum(page) {
  console.log('Pendulum')
  await openModule(page, '#/pendulum?length=1&angle=30&mass=1&g=9.8')
  await captureModuleShots(page, 'pendulum')

  // Energy exchange: play, stop a third of a swing in, so both bars are partial.
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  const energyPanel = panelNamed(page, 'Energy')
  for (const label of ['Kinetic', 'Potential', 'Total']) {
    await energyPanel.getByText(label, { exact: true }).waitFor()
  }
  const angleNow = (await energyPanel.locator('p').first().innerText()).replace(/\s+/g, ' ').trim()
  console.log(`  paused mid-swing: ${angleNow}`)
  await capture(page, 'pendulum-energy.png', { fullPage: true })
}

async function captureCircuits(page) {
  console.log('Circuits')
  await openModule(page, '#/circuits?mode=series&voltage=12&count=2&r1=4&r2=6')
  await captureModuleShots(page, 'circuits')
  await capture(page, 'circuits-series.png', { fullPage: true })

  // Three 10 Ω resistors side by side: R_eq = 10/3, so the total current jumps.
  await openModule(page, '#/circuits?mode=parallel&voltage=12&count=3&r1=10&r2=10&r3=10')
  await capture(page, 'circuits-parallel.png', { fullPage: true })
}

// ---------------------------------------------------------------------------
// Phones: no sideways scroll at 390px, plus the two mobile shots
// ---------------------------------------------------------------------------

const MOBILE_MODULES = [
  ['projectile', '#/projectile?speed=20&angle=45&height=0&g=9.8'],
  ['free-fall', '#/free-fall?height=45&v0=0&g=9.8'],
  ['pendulum', '#/pendulum?length=1&angle=30&mass=1&g=9.8'],
  ['circuits', '#/circuits?mode=series&voltage=12&count=2&r1=4&r2=6'],
]

async function checkPhones(page) {
  console.log('Phones (390x844)')
  for (const [moduleId, hash] of MOBILE_MODULES) {
    await openModule(page, hash)
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    const pass = scrollWidth <= clientWidth
    console.log(
      `${pass ? 'PASS' : 'FAIL'} ${moduleId}: scrollWidth=${scrollWidth} clientWidth=${clientWidth}`,
    )
    if (!pass) failures.push(`${moduleId} overflows at 390px (${scrollWidth} > ${clientWidth})`)

    if (moduleId === 'projectile') await capture(page, 'mobile-projectile.png')
    if (moduleId === 'circuits') await capture(page, 'mobile-circuits.png')
  }
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

/** Report every file written, then fail loudly on any collected problem. */
async function report(runError) {
  console.log('\nFiles written')
  let total = 0
  for (const file of shots) {
    const { size } = await stat(path.join(OUT_DIR, file))
    total += size
    console.log(`  ${file.padEnd(28)} ${(size / 1024).toFixed(1)} KB`)
  }
  console.log(`  ${shots.length} files, ${(total / 1024).toFixed(1)} KB total`)

  if (runError) failures.unshift(`run aborted: ${runError.message}`)
  if (consoleErrors.length > 0) {
    console.log('\nConsole errors from the page')
    for (const message of consoleErrors) console.log(`  - ${message}`)
    failures.push(`${consoleErrors.length} console error(s) on the page`)
  }

  if (failures.length > 0) {
    console.error(`\nFAILED (${failures.length})`)
    for (const failure of failures) console.error(`  - ${failure}`)
    process.exitCode = 1
    return
  }
  console.log('\nAll checks passed: no console errors, no sideways scroll at 390px.')
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  console.log(`Target: ${BASE_URL}`)

  const browser = await launchBrowser()
  let runError = null
  try {
    const desktop = await browser.newContext(DESKTOP)
    const desktopPage = await openPage(desktop, 'desktop')
    await captureProjectile(desktopPage)
    await captureFreeFall(desktopPage)
    await capturePendulum(desktopPage)
    await captureCircuits(desktopPage)
    await desktop.close()

    const phone = await browser.newContext(MOBILE)
    const phonePage = await openPage(phone, 'phone')
    await checkPhones(phonePage)
    await phone.close()
  } catch (error) {
    runError = error
  } finally {
    await browser.close()
  }

  await report(runError)
}

main().catch((error) => {
  console.error(`\nFAILED: ${error.message}`)
  console.error(error.stack ?? '')
  process.exitCode = 1
})

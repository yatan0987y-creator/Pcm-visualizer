/**
 * Renderers are pure functions: draw(ctx, state, theme). They never read the
 * DOM, so the theme object is the only bridge to the design tokens.
 * Colours come from src/styles/tokens.css — never from a literal in this file.
 */
export type CanvasTheme = {
  bg: string
  panel: string
  line: string
  lineStrong: string
  text: string
  muted: string
  amber: string
  teal: string
  coral: string
  monoFont: string
  uiFont: string
}

function readToken(styles: CSSStyleDeclaration, token: string): string {
  const value = styles.getPropertyValue(token).trim()
  if (!value) {
    throw new Error(`Design token ${token} is missing — load src/styles/tokens.css before drawing.`)
  }
  return value
}

/** Read the live token values once per mount and hand them to the renderers. */
export function readTheme(element: Element = document.documentElement): CanvasTheme {
  const styles = window.getComputedStyle(element)
  return {
    bg: readToken(styles, '--bg'),
    panel: readToken(styles, '--panel'),
    line: readToken(styles, '--line'),
    lineStrong: readToken(styles, '--line-strong'),
    text: readToken(styles, '--text'),
    muted: readToken(styles, '--muted'),
    amber: readToken(styles, '--amber'),
    teal: readToken(styles, '--teal'),
    coral: readToken(styles, '--coral'),
    monoFont: readToken(styles, '--font-mono'),
    uiFont: readToken(styles, '--font-ui'),
  }
}

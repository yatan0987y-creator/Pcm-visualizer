/**
 * One world → screen mapping for every 2D scene.
 *
 * Cells stay square because both axes share a single pixels-per-unit scale, so a
 * parabola looks like a parabola and a pendulum arc looks like an arc. Whatever
 * space is left over stays empty instead of stretching the drawing.
 */
export type Viewport = { width: number; height: number }

/** The world rectangle a scene guarantees to show. */
export type World = { xMin: number; xMax: number; yMin: number; yMax: number }

/** Frame around the plot: room for the tick labels on the left and bottom. */
export const GRID_PADDING = { top: 18, right: 18, bottom: 30, left: 46 } as const

export type Camera = {
  toX: (x: number) => number
  toY: (y: number) => number
  pxPerUnit: number
  left: number
  top: number
  width: number
  height: number
}

/**
 * Where leftover space goes: `start` pins the world to the left/bottom edge (a
 * ground line stays on the bottom), `center` splits it evenly so a pivot or a
 * bob sits in the middle of the sheet.
 */
export type AxisAlign = 'start' | 'center'

export type Alignment = { x?: AxisAlign; y?: AxisAlign }

/** Build the mapping; `y` grows upward, so larger y is closer to the top. */
export function makeCamera(viewport: Viewport, world: World, align: Alignment = {}): Camera {
  const left = GRID_PADDING.left
  const top = GRID_PADDING.top
  const width = Math.max(viewport.width - GRID_PADDING.left - GRID_PADDING.right, 1)
  const height = Math.max(viewport.height - GRID_PADDING.top - GRID_PADDING.bottom, 1)

  const worldWidth = Math.max(world.xMax - world.xMin, 1e-6)
  const worldHeight = Math.max(world.yMax - world.yMin, 1e-6)
  const pxPerUnit = Math.min(width / worldWidth, height / worldHeight)

  const spareX = align.x === 'center' ? (width - worldWidth * pxPerUnit) / 2 : 0
  const spareY = align.y === 'center' ? (height - worldHeight * pxPerUnit) / 2 : 0

  return {
    toX: (x: number) => left + spareX + (x - world.xMin) * pxPerUnit,
    toY: (y: number) => top + height - spareY - (y - world.yMin) * pxPerUnit,
    pxPerUnit,
    left,
    top,
    width,
    height,
  }
}

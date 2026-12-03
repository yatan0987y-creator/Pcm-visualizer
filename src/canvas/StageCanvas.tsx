import styles from './StageCanvas.module.css'
import { useCanvasStage } from './useCanvasStage'
import type { DrawFn } from './types'

type StageCanvasProps = {
  /** Text alternative describing what the canvas currently shows. */
  label: string
  draw: DrawFn
}

/** Canvas host that keeps itself sized to its container at device resolution. */
export function StageCanvas({ label, draw }: StageCanvasProps) {
  const canvasRef = useCanvasStage(draw)

  return (
    <div className={styles.host}>
      <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={label} />
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { createLabelRenderer } from '../jar-slider/core/labelRenderer.js'
import { JAR_ASPECT, LABEL_CONFIG } from '../jar-slider/core/constants.js'

const FRONT = LABEL_CONFIG.FRONT_ROT / 360 - 0.075 // front-facing label angle, same as the product intro

// A single jar wearing its real label. Fills its parent: give the parent a size and position.
export default function LabelJar({ jar }) {
  const ref = useRef(null)
  useEffect(() => {
    let alive = true
    let renderer = null
    let mat = null
    ;(async () => {
      try {
        const THREE = await import('three')
        const canvas = ref.current
        if (!alive || !canvas) return
        const ctx = canvas.getContext('2d')
        const items = [{ canvas, needsRender: true }]
        renderer = createLabelRenderer(THREE, { getItems: () => items, aspect: 1 / JAR_ASPECT, config: LABEL_CONFIG })
        renderer.resize()
        mat = renderer.createMaterial(jar.label, () => { if (alive) { renderer.render(mat, FRONT); renderer.blit(ctx) } })
      } catch { /* bare jar stays if WebGL is unavailable */ }
    })()
    return () => { alive = false; mat?.dispose(); renderer?.dispose() }
  }, [jar.label])
  return (
    <span className="labeljar">
      <img src={jar.img} alt={jar.name} draggable="false" />
      <canvas ref={ref} aria-hidden="true" />
    </span>
  )
}
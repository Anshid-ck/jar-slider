import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import DragScroll from './DragScroll.jsx'
import { createLabelRenderer } from '../jar-slider/core/labelRenderer.js'
import { JAR_ASPECT, LABEL_CONFIG } from '../jar-slider/core/constants.js'

const FRONT = LABEL_CONFIG.FRONT_ROT / 360 - 0.075 // same front-facing angle as the product intro jar

// Product cards whose jars wear their real label. One WebGL renderer draws every label in turn.
export default function RelatedJars({ list }) {
  const canvases = useRef([])

  useEffect(() => {
    let alive = true
    let renderer = null
    const mats = []
    ;(async () => {
      try {
        const THREE = await import('three')
        if (!alive) return
        const items = canvases.current.filter(Boolean).map((canvas) => ({ canvas, ctx: canvas.getContext('2d'), needsRender: true }))
        renderer = createLabelRenderer(THREE, { getItems: () => items, aspect: 1 / JAR_ASPECT, config: LABEL_CONFIG })
        renderer.resize()
        items.forEach((it, i) => {
          const m = renderer.createMaterial(list[i].label, () => {
            if (!alive) return
            renderer.render(m, FRONT)
            renderer.blit(it.ctx)
          })
          mats.push(m)
        })
      } catch { /* cards simply show the bare jar if WebGL is unavailable */ }
    })()
    return () => {
      alive = false
      mats.forEach((m) => m.dispose())
      renderer?.dispose()
    }
  }, [list])

  return (
    <DragScroll className="prow" aria-label="Other products, drag to browse">
      {list.map((j, i) => (
        <Link key={j.id} to={`/pantry/${j.id}`} className="card pcard" style={{ background: j.bg }} draggable="false">
          <span className="pcard__jar">
            <img src={j.img} alt={j.name} loading="lazy" draggable="false" />
            <canvas ref={(el) => { canvases.current[i] = el }} aria-hidden="true" />
          </span>
          <h3>{j.name}</h3>
        </Link>
      ))}
    </DragScroll>
  )
}
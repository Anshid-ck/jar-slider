import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createLabelRenderer } from '../jar-slider/core/labelRenderer.js'
import { JAR_ASPECT, LABEL_CONFIG } from '../jar-slider/core/constants.js'
import './CinematicCarousel.css'

// ---- All the knobs in one place -------------------------------------------------------------------------
const CAROUSEL = {
  cardWidth: 0.3,        // card width as a share of the stage width (clamped by minCard / maxCard)
  minCard: 230, maxCard: 400,
  aspect: 1.32,          // card height / width
  spacing: 0.66,         // distance between cards as a share of card width (smaller = more overlap)
  perspective: 1300,     // px; smaller = stronger 3D
  depth: 170,            // px each step away from the centre moves back
  activeScale: 1.08,     // centre card
  sideScale: 0.13,       // scale lost per step away
  rotate: 34,            // deg, side cards turn toward the centre
  inactiveOpacity: 0.28, // opacity lost per step away
  inactiveBlur: 2.2,     // px of blur per step away
  radius: 28,            // card corner radius, px
  glowColor: '255, 190, 120', // rgb of the glow border and the mouse-tracking glow
  glowOpacity: 0.55,
  shadowSoftness: 60,    // px blur of the cinematic shadow
  shadowOpacity: 0.45,
  bgFrom: '#f3e3c6', bgTo: '#d9b98a', // card gradient (shows when a card has no video)
  duration: 1,           // spring speed: 1 = default, <1 slower and softer, >1 snappier
  dragSensitivity: 1,    // 1 = card follows the finger/cursor 1:1
  autoplay: true, autoplayMs: 3200, loop: true,
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mod = (v, n) => ((v % n) + n) % n
const wrap = (v, n) => mod(v + n / 2, n) - n / 2
const FRONT = LABEL_CONFIG.FRONT_ROT / 360 - 0.075 // front-facing label angle, same as the product intro jar

// list: [{ id, name, img, label, bg?, video? }]. A `video` path on a jar plays behind its card.
export default function CinematicCarousel({ list, config, label = 'Other products' }) {
  const C = { ...CAROUSEL, ...config }
  const n = list.length
  const Cref = useRef(C)
  const [cardW, setCardW] = useState(320)
  const [active, setActive] = useState(0)
  const wide = useRef(cardW)

  const stageRef = useRef(null)
  const cards = useRef([])
  const canvases = useRef([])
  const glow = useRef(null)
  const st = useRef({ pos: 0, target: 0, vel: 0, drag: false, raf: 0, last: 0, idle: 0, inView: true, hover: false, moved: 0, shown: -1 })
  const api = useRef({})

  // ---- labelled jars: one WebGL renderer draws every label ---------------------------------------------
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
          const m = renderer.createMaterial(list[i].label, () => { if (!alive) return; renderer.render(m, FRONT); renderer.blit(it.ctx) })
          mats.push(m)
        })
      } catch { /* bare jar photos remain if WebGL is unavailable */ }
    })()
    return () => { alive = false; mats.forEach((m) => m.dispose()); renderer?.dispose() }
  }, [list])

  // ---- engine: spring + pointer + autoplay ---------------------------------------------------------------
  useEffect(() => {
    const s = st.current
    const stage = stageRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const now = () => performance.now()

    const render = () => {
      const c = Cref.current
      const w = wide.current
      for (let i = 0; i < n; i++) {
        const el = cards.current[i]
        if (!el) continue
        const d = c.loop ? wrap(i - s.pos, n) : i - s.pos
        const a = Math.abs(d)
        const near = Math.max(0, 1 - a) // 1 at the centre
        const sc = a < 1 ? 1 - c.sideScale * a + (c.activeScale - 1) * near : Math.max(0.5, 1 - c.sideScale * a)
        const x = Math.sign(d) * Math.min(a, 1) * w * c.spacing * 1.25 + Math.sign(d) * Math.max(0, a - 1) * w * c.spacing
        const rot = -clamp(d, -1.4, 1.4) * c.rotate * 0.8
        el.style.transform = `translate3d(${x.toFixed(1)}px,0,${(-a * c.depth).toFixed(1)}px) rotateY(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`
        el.style.opacity = a > 2.6 ? '0' : clamp(1 - c.inactiveOpacity * a, 0, 1).toFixed(3)
        el.style.filter = a * c.inactiveBlur > 0.05 ? `blur(${Math.min(8, a * c.inactiveBlur).toFixed(2)}px)` : 'none'
        el.style.zIndex = String(100 - Math.round(a * 10))
        el.style.pointerEvents = a > 2.6 ? 'none' : 'auto'
        el.style.visibility = a > 2.7 ? 'hidden' : 'visible'
      }
      const idx = mod(Math.round(s.pos), n)
      if (idx !== s.shown) { s.shown = idx; setActive(idx) }
    }
    const step = (t) => {
      const dt = Math.min(0.033, (t - s.last) / 1000 || 0.016)
      s.last = t
      if (!s.drag) {
        const k = 90 * Cref.current.duration * Cref.current.duration
        const c = 2 * Math.sqrt(k) * 0.9
        s.vel += (k * (s.target - s.pos) - c * s.vel) * dt
        s.pos += s.vel * dt
      }
      render()
      if (s.drag || Math.abs(s.target - s.pos) > 0.0004 || Math.abs(s.vel) > 0.002) s.raf = requestAnimationFrame(step)
      else { s.pos = s.target; s.vel = 0; render(); s.raf = 0 }
    }
    const kick = () => { if (!s.raf) { s.last = now(); s.raf = requestAnimationFrame(step) } }
    const bump = () => { s.idle = now() }
    const bound = (v) => (Cref.current.loop ? v : clamp(v, 0, n - 1))
    api.current = { kick, bump, render, bound }

    const ro = new ResizeObserver(() => {
      const c = Cref.current
      const w = stage.clientWidth || 1200
      setCardW(clamp(w * c.cardWidth * (w < 700 ? 1.45 : w < 1000 ? 1.15 : 1), c.minCard, c.maxCard))
    })
    ro.observe(stage)

    // drag / swipe / flick
    let x0 = 0, p0 = 0, hist = []
    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      s.drag = true; s.moved = 0; x0 = e.clientX; p0 = s.pos; hist = [{ t: now(), p: s.pos }]
      stage.classList.add('is-dragging'); bump(); kick()
    }
    const onMove = (e) => {
      const r = stage.getBoundingClientRect()
      stage.style.setProperty('--gx', `${e.clientX - r.left}px`)
      stage.style.setProperty('--gy', `${e.clientY - r.top}px`)
      if (!s.drag) return
      const dx = e.clientX - x0
      s.moved = Math.max(s.moved, Math.abs(dx))
      if (s.moved > 6 && !stage.hasPointerCapture?.(e.pointerId)) stage.setPointerCapture?.(e.pointerId)
      s.pos = s.target = p0 - (dx * Cref.current.dragSensitivity) / (wide.current * Cref.current.spacing * 1.25)
      s.vel = 0
      hist.push({ t: now(), p: s.pos }); if (hist.length > 8) hist.shift()
      bump()
    }
    const onUp = () => {
      if (!s.drag) return
      s.drag = false; stage.classList.remove('is-dragging')
      const ref = hist.find((h) => now() - h.t < 120) || hist[0]
      const v = (s.pos - ref.p) / Math.max(0.016, (now() - ref.t) / 1000)
      s.target = bound(Math.round(s.pos + clamp(v * 0.2, -2, 2)))
      bump(); kick()
    }
    const onEnter = () => { s.hover = true }
    const onLeave = () => { s.hover = false }
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)
    stage.addEventListener('pointerenter', onEnter)
    stage.addEventListener('pointerleave', onLeave)

    // autoplay: only while visible, idle and not hovered
    const timer = window.setInterval(() => {
      const c = Cref.current
      if (!c.autoplay || reduced || s.drag || s.hover || !s.inView || document.hidden) return
      if (now() - s.idle < c.autoplayMs) return
      s.idle = now()
      const next = Math.round(s.target) + 1
      s.target = c.loop || next < n ? next : 0
      kick()
    }, 300)
    const io = new IntersectionObserver(([en]) => { s.inView = en.isIntersecting }, { threshold: 0.2 })
    io.observe(stage)

    render()
    return () => {
      cancelAnimationFrame(s.raf); s.raf = 0
      ro.disconnect(); io.disconnect(); window.clearInterval(timer)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
      stage.removeEventListener('pointerenter', onEnter)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [n])

  useEffect(() => {
    Cref.current = { ...CAROUSEL, ...config }
    wide.current = cardW
    api.current.render?.()
  }, [cardW, config])

  const go = (d) => { const s = st.current; s.target = api.current.bound(Math.round(s.target) + d); api.current.bump(); api.current.kick() }
  const onCard = (e, i) => {
    const s = st.current
    const d = C.loop ? wrap(i - s.pos, n) : i - s.pos
    if (s.moved > 6) { e.preventDefault(); return } // it was a drag, not a click
    if (Math.abs(d) > 0.5) { e.preventDefault(); s.target = api.current.bound(Math.round(s.pos + d)); api.current.bump(); api.current.kick() }
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }
  const cardH = cardW * C.aspect
  const vars = {
    '--cc-radius': `${C.radius}px`, '--cc-glow': C.glowColor, '--cc-glow-a': C.glowOpacity,
    '--cc-shadow-blur': `${C.shadowSoftness}px`, '--cc-shadow-a': C.shadowOpacity,
    '--cc-from': C.bgFrom, '--cc-to': C.bgTo, perspective: `${C.perspective}px`, height: cardH * 1.18 + 20,
  }

  return (
    <div className="cc" role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="cc__stage" ref={stageRef} style={vars} tabIndex={0} onKeyDown={onKey}>
        <span className="cc__cursor" ref={glow} aria-hidden="true" />
        <div className="cc__ring">
          {list.map((j, i) => (
            <Link
              key={j.id}
              to={`/pantry/${j.id}`}
              className={`cc__card${i === active ? ' is-active' : ''}`}
              ref={(el) => { cards.current[i] = el }}
              style={{ width: cardW, height: cardH, marginLeft: -cardW / 2, marginTop: -cardH / 2, '--card-from': j.bg, }}
              draggable="false"
              aria-label={j.name}
              tabIndex={i === active ? 0 : -1}
              onClick={(e) => onCard(e, i)}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
                e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
              }}
            >
              {j.video && <video className="cc__video" src={j.video} autoPlay muted loop playsInline aria-hidden="true" />}
              <span className="cc__spot" aria-hidden="true" />
              <span className="cc__jar">
                <img src={j.img} alt="" loading="lazy" draggable="false" />
                <canvas ref={(el) => { canvases.current[i] = el }} aria-hidden="true" />
              </span>
              <span className="cc__name">{j.name}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="cc__nav">
        <button type="button" className="cc__btn" onClick={() => go(-1)} aria-label="Previous product">←</button>
        <span className="cc__count" aria-live="polite">{active + 1} / {n}</span>
        <button type="button" className="cc__btn" onClick={() => go(1)} aria-label="Next product">→</button>
      </div>
    </div>
  )
}
import { useEffect, useMemo, useRef, useState } from 'react'
import './WhirlSlideshow.css'

// Whirl slideshow: photos on a convex 3D ring. The active card faces front; cards further round the ring
// tilt away, fade to black and blur. Everything is driven by one small spring engine (no animation library),
// so drag, flick, autoplay, scroll-spin and the arc indicator all feel the same.
const S = {
  spread: 25,          // degrees between neighbouring cards on the ring
  spacing: 24,         // px gap between neighbouring cards at the front
  cardsInView: 4,      // cards visible at once on desktop (3 on tablet, 2 on phones)
  ratio: 16 / 9,       // card shape
  size: 0.88,          // card width = 88% of one "slot" (container width / (cards in view - 1))
  radius: 30,          // card corner radius, px
  farOpacity: 0.3,     // opacity of the farthest cards (they also fade to black)
  blur: 7,             // px of blur on the farthest cards; grows with distance from the centre
  interval: 2500,      // autoplay, ms
  parallax: 0.05,      // how far images drift inside their cards (fraction of card width per slot)
  curve: 22,           // sag of the arc indicator, px
  scrollPerPx: 1 / 260, // slides turned per px of page scroll
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mod = (v, n) => ((v % n) + n) % n
const wrap = (v, n) => mod(v + n / 2, n) - n / 2 // v folded into [-n/2, n/2)

function layoutFor(width) {
  const inView = width >= 1000 ? S.cardsInView : width >= 600 ? 3 : 2
  const cardW = clamp((S.size * width) / (inView - 1), 220, 680)
  return { stageW: width, cardW, cardH: cardW / S.ratio }
}

export default function WhirlSlideshow({ images, label = 'Photo gallery', onImageError }) {
  const n0 = images.length
  // The ring needs at least 8 cards to wrap out of sight, so short lists are repeated (in whole copies).
  const slides = useMemo(() => {
    const copies = Math.max(1, Math.ceil(8 / Math.max(1, n0)))
    return Array.from({ length: n0 * copies }, (_, i) => images[i % n0])
  }, [images, n0])
  const N = slides.length

  const [dims, setDims] = useState(() => ({ ...layoutFor(1200), arcW: 320 }))
  const [active, setActive] = useState(0)

  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const cards = useRef([])
  const pics = useRef([])
  const shades = useRef([])
  const thumb = useRef(null)
  const live = useRef({ N, n0, dims }) // latest values for the animation loop
  const st = useRef({ pos: 0, target: 0, vel: 0, dragging: false, raf: 0, last: 0, lastInteract: 0, inView: true, reduced: false, moved: 0, shown: -1 })
  const api = useRef({})

  useEffect(() => { live.current = { N, n0, dims } }, [N, n0, dims])

  useEffect(() => {
    const s = st.current
    s.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const now = () => performance.now()
    const arcX = (t) => 12 + (live.current.dims.arcW - 24) * t
    const arcY = (t) => 6 + 4 * S.curve * t * (1 - t)

    const render = () => {
      const { N: n, n0: u, dims: dm } = live.current
      const R = (dm.cardW + S.spacing) / ((S.spread * Math.PI) / 180)
      for (let i = 0; i < n; i++) {
        const el = cards.current[i]
        if (!el) continue
        const d = wrap(i - s.pos, n)
        const ad = Math.abs(d)
        if (ad > 3.25) { el.style.visibility = 'hidden'; continue }
        const th = d * S.spread
        const rad = (th * Math.PI) / 180
        const t = Math.min(1, ad / 2.5)
        const edge = ad > 3 ? (3.25 - ad) / 0.25 : 1
        el.style.visibility = 'visible'
        el.style.opacity = ((1 - t * (1 - S.farOpacity)) * edge).toFixed(3)
        el.style.filter = t * S.blur > 0.05 ? `blur(${(t * S.blur).toFixed(2)}px)` : 'none'
        el.style.transform = `translate3d(${(R * Math.sin(rad)).toFixed(1)}px,0,${(R * (Math.cos(rad) - 1)).toFixed(1)}px) rotateY(${th.toFixed(2)}deg)`
        el.style.zIndex = String(1000 - Math.round(ad * 100))
        if (shades.current[i]) shades.current[i].style.opacity = (t * 0.6).toFixed(3)
        if (pics.current[i]) pics.current[i].style.transform = s.reduced ? 'none' : `translate3d(${(-clamp(d, -2, 2) * dm.cardW * S.parallax).toFixed(1)}px,0,0)`
      }
      if (thumb.current && u > 1) {
        const t = clamp(mod(s.pos, u) / (u - 1), 0, 1)
        thumb.current.setAttribute('cx', arcX(t).toFixed(1))
        thumb.current.setAttribute('cy', arcY(t).toFixed(1))
      }
      const idx = mod(Math.round(s.pos), u)
      if (idx !== s.shown) { s.shown = idx; setActive(idx) }
    }

    const step = (t) => {
      const dt = Math.min(0.033, (t - s.last) / 1000 || 0.016)
      s.last = t
      if (!s.dragging) {
        // critically damped spring: smooth, no overshoot
        const k = 120
        const c = 2 * Math.sqrt(k) * 0.92
        s.vel += (k * (s.target - s.pos) - c * s.vel) * dt
        s.pos += s.vel * dt
      }
      render()
      if (s.dragging || Math.abs(s.target - s.pos) > 0.0004 || Math.abs(s.vel) > 0.002) s.raf = requestAnimationFrame(step)
      else { s.pos = s.target; s.vel = 0; render(); s.raf = 0 }
    }
    const kick = () => { if (!s.raf) { s.last = now(); s.raf = requestAnimationFrame(step) } }
    const touch = () => { s.lastInteract = now() }
    api.current = { render, kick, touch }

    // ---- size ----
    const stage = stageRef.current
    const ro = new ResizeObserver(() => {
      const w = stage.clientWidth || 1200
      const l = layoutFor(w)
      setDims({ ...l, arcW: clamp(w * 0.7, 220, 380) })
    })
    ro.observe(stage)

    // ---- drag / swipe / flick ----
    let startX = 0
    let startPos = 0
    let hist = []
    const pxPerSlot = () => live.current.dims.cardW + S.spacing
    const onDown = (e) => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('.whirl__arc')) return
      s.dragging = true
      s.moved = 0
      startX = e.clientX
      startPos = s.pos
      hist = [{ t: now(), p: s.pos }]
      stage.setPointerCapture?.(e.pointerId)
      stage.classList.add('is-dragging')
      touch()
      kick()
    }
    const onMove = (e) => {
      if (!s.dragging) return
      const dx = e.clientX - startX
      s.moved = Math.max(s.moved, Math.abs(dx))
      s.pos = s.target = startPos - dx / pxPerSlot()
      s.vel = 0
      hist.push({ t: now(), p: s.pos })
      if (hist.length > 8) hist.shift()
      touch()
    }
    const onUp = () => {
      if (!s.dragging) return
      s.dragging = false
      stage.classList.remove('is-dragging')
      const ref = hist.find((h) => now() - h.t < 120) || hist[0]
      const v = (s.pos - ref.p) / Math.max(0.016, (now() - ref.t) / 1000) // slides per second
      s.target = Math.round(s.pos + clamp(v * 0.22, -3, 3))
      touch()
      kick()
    }
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)

    // ---- page scroll spins the ring ----
    let lastY = window.scrollY
    let snap = 0
    const onScroll = () => {
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      if (!dy || !s.inView || s.reduced) return
      s.target += dy * S.scrollPerPx
      touch()
      kick()
      window.clearTimeout(snap)
      snap = window.setTimeout(() => { s.target = Math.round(s.target); kick() }, 160)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    // ---- autoplay: every 2.5 s, only while visible, idle and the tab is open ----
    let lastAdvance = now()
    const timer = window.setInterval(() => {
      const t = now()
      if (s.reduced || s.dragging || !s.inView || document.hidden) { lastAdvance = t; return }
      if (t - lastAdvance >= S.interval && t - s.lastInteract >= S.interval) {
        lastAdvance = t
        s.target = Math.round(s.target) + 1
        kick()
      }
    }, 250)
    const io = new IntersectionObserver(([en]) => { s.inView = en.isIntersecting }, { threshold: 0.1 })
    io.observe(rootRef.current)

    render()
    return () => {
      cancelAnimationFrame(s.raf)
      s.raf = 0
      ro.disconnect()
      io.disconnect()
      window.clearInterval(timer)
      window.clearTimeout(snap)
      window.removeEventListener('scroll', onScroll)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
    }
  }, [])

  // sizes or the slide list changed: redraw the ring in place
  useEffect(() => { api.current.render?.() }, [dims, N])

  const go = (delta) => { const s = st.current; s.target = Math.round(s.target) + delta; api.current.touch(); api.current.kick() }
  const goTo = (idx) => {
    const s = st.current
    const cur = mod(Math.round(s.target), n0)
    const delta = wrap(idx - cur, n0)
    if (delta) { s.target = Math.round(s.target) + delta; api.current.touch(); api.current.kick() }
  }
  const onCardClick = (i) => {
    const s = st.current
    if (s.moved > 6) return
    const d = wrap(i - s.pos, N)
    if (Math.abs(d) > 0.5) { s.target = Math.round(s.pos + d); api.current.touch(); api.current.kick() }
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }

  // ---- arc indicator ----
  const arcW = dims.arcW || 320
  const arcH = S.curve + 30
  const pt = (t) => [12 + (arcW - 24) * t, 6 + 4 * S.curve * t * (1 - t)]
  const scrub = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const f = clamp((e.clientX - r.left - 12) / (r.width - 24), 0, 1)
    goTo(Math.round(f * (n0 - 1)))
  }
  const arcDown = (e) => { e.currentTarget.setPointerCapture?.(e.pointerId); e.currentTarget.dataset.drag = '1'; scrub(e) }
  const arcMove = (e) => { if (e.currentTarget.dataset.drag) scrub(e) }
  const arcUp = (e) => { delete e.currentTarget.dataset.drag }

  return (
    <section className="whirl" ref={rootRef} aria-roledescription="carousel" aria-label={label}>
      <div className="whirl__stage" ref={stageRef} style={{ height: dims.cardH + 150 }} tabIndex={0} onKeyDown={onKey}>
        <div className="whirl__ring">
          {slides.map((img, i) => (
            <div
              key={i}
              className="whirl__card"
              ref={(el) => { cards.current[i] = el }}
              style={{ width: dims.cardW, height: dims.cardH, marginLeft: -dims.cardW / 2, marginTop: -dims.cardH / 2, borderRadius: S.radius }}
              aria-hidden={i >= n0 ? 'true' : undefined}
              onClick={() => onCardClick(i)}
            >
              <img ref={(el) => { pics.current[i] = el }} src={img.src} alt={i >= n0 ? '' : img.alt} loading="lazy" draggable="false" onError={() => onImageError?.(img.src)} />
              <span className="whirl__shade" ref={(el) => { shades.current[i] = el }} />
            </div>
          ))}
        </div>
      </div>
      {n0 > 1 && (
        <svg
          className="whirl__arc"
          width={arcW}
          height={arcH}
          viewBox={`0 0 ${arcW} ${arcH}`}
          role="slider"
          tabIndex={0}
          aria-label="Gallery position"
          aria-valuemin={1}
          aria-valuemax={n0}
          aria-valuenow={active + 1}
          onKeyDown={onKey}
          onPointerDown={arcDown}
          onPointerMove={arcMove}
          onPointerUp={arcUp}
          onPointerCancel={arcUp}
        >
          <path d={`M 12 6 Q ${arcW / 2} ${6 + 2 * S.curve} ${arcW - 12} 6`} fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" strokeLinecap="round" />
          <path d={`M 12 6 Q ${arcW / 2} ${6 + 2 * S.curve} ${arcW - 12} 6`} fill="none" stroke="transparent" strokeWidth="30" />
          {Array.from({ length: n0 }, (_, i) => { const [x, y] = pt(n0 > 1 ? i / (n0 - 1) : 0); return <circle key={i} cx={x} cy={y} r="3" fill="currentColor" fillOpacity={i === active ? 0.9 : 0.4} /> })}
          <circle ref={thumb} cx={pt(0)[0]} cy={pt(0)[1]} r="8" fill="currentColor" />
        </svg>
      )}
    </section>
  )
}
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { announceIntroReady } from './jarFlight.js'
import { jars } from '../content/site.js'
import { createLabelRenderer } from '../jar-slider/core/labelRenderer.js'
import { JAR_ASPECT, LABEL_CONFIG } from '../jar-slider/core/constants.js'
import './FeaturedProduct.css'

gsap.registerPlugin(ScrollTrigger)

// Final label angle (turns): nudges the front panel to the middle of the jar.
const END_SPIN = 0.075

// Pinned scroll scene: the jar rises from the bottom, tilts and overlaps the big heading,
// then the supporting text appears. Reduced-motion users get the finished composition, unpinned.
export default function FeaturedProduct({ jar = jars[0], showLink = true }) {
  const root = useRef(null)
  const canvasRef = useRef(null)
  const spin = useRef({ v: 1 + END_SPIN }) // label angle: starts exactly one full turn before the final centred position, so the label is already centred on the jar at first load
  const draw = useRef(() => {})

  // Wrap the label around the jar with the same renderer the hero slider uses.
  useEffect(() => {
    let alive = true
    let renderer = null
    let labelJar = null
    ;(async () => {
      try {
        const THREE = await import('three')
        const canvas = canvasRef.current
        if (!alive || !canvas) return
        const ctx = canvas.getContext('2d')
        const items = [{ canvas, needsRender: true }]
        renderer = createLabelRenderer(THREE, { getItems: () => items, aspect: 1 / JAR_ASPECT, config: LABEL_CONFIG })
        renderer.resize()
        draw.current = () => {
          if (!labelJar) return
          renderer.render(labelJar, LABEL_CONFIG.FRONT_ROT / 360 - spin.current.v)
          renderer.blit(ctx)
        }
        labelJar = renderer.createMaterial(jar.label, () => { if (!alive) return; draw.current(); announceIntroReady() })
        window.addEventListener('resize', onResize)
      } catch { announceIntroReady() /* label simply stays off if WebGL is unavailable */ }
    })()
    const onResize = () => { renderer?.resize(); draw.current() }
    return () => {
      alive = false
      draw.current = () => {}
      window.removeEventListener('resize', onResize)
      labelJar?.dispose()
      renderer?.dispose()
    }
  }, [jar.label])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: reduce)', () => { spin.current.v = END_SPIN }) // static: label faces front
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root)
      spin.current.v = 1 + END_SPIN
      gsap.set(q('.feat__jar'), { yPercent: 55, scale: 0.7, rotate: 0 })
      gsap.set([q('.feat__side'), q('.feat__text')], { opacity: 0, y: 30 })
      // Touch screens: a shorter pin and tighter scrub so the jar keeps pace with the finger (desktop keeps the slow cinematic feel).
      const touch = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches
      gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: touch ? '+=70%' : '+=140%', pin: true, scrub: touch ? 0.15 : 0.6, invalidateOnRefresh: true },
      })
        .to(q('.feat__title'), { yPercent: -8, ease: 'none' }, 0)
        .to(q('.feat__jar'), { yPercent: 0, scale: 1, rotate: -7, ease: 'power2.out', duration: 1 }, 0)
        .to(spin.current, { v: END_SPIN, ease: 'power2.out', duration: 1, onUpdate: () => draw.current() }, 0)
        .to(q('.feat__side'), { opacity: 1, y: 0, duration: 0.4 }, 0.5)
        .to(q('.feat__text'), { opacity: 1, y: 0, duration: 0.4 }, 0.8)
    })
    return () => mm.revert()
  }, [])

  return (
    // The outer div stays React's own node: GSAP's pin wrapper is inserted inside it, not beside the section.
    <div className="feat-wrap">
    <section className="feat" ref={root} style={{ '--feat-bg': jar.bg }} aria-labelledby="feat-title">
      <h2 className="feat__title" id="feat-title">{jar.name.split(' ')[0]}</h2>
      <div className="feat__pos">
        <div className="feat__jar">
          <img src={jar.img} alt={jar.name} draggable="false" />
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
      </div>
      <p className="feat__side feat__side--l">Protein cream</p>
      <p className="feat__side feat__side--r">MADE IN INDIA</p>
      <div className="feat__text">
        <p>{jar.note}</p>
        {showLink && <Link className="button" to={`/pantry/${jar.id}`}>View product</Link>}
      </div>
    </section>
    </div>
  )
}
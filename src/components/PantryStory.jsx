import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { jars, productDefaults, productInfo } from '../content/site.js'
import { getLenis } from './SmoothScroll.jsx'
import { createLabelRenderer } from '../jar-slider/core/labelRenderer.js'
import { JAR_ASPECT, LABEL_CONFIG } from '../jar-slider/core/constants.js'
import './PantryStory.css'

gsap.registerPlugin(ScrollTrigger)

const FRONT = LABEL_CONFIG.FRONT_ROT / 360 - 0.075 // label faces the viewer, same as the product intro jar

// Collection order from the brief; names, notes and links all come from the existing product data.
const ORDER = ['pistachio-cream', 'almond-cream', 'peanut-cream', 'cashew-cream', 'coconut-cream', 'chocolate-cream', 'walnut-cream']
const idx = (id) => jars.findIndex((j) => j.id === id)
const TINT = { 'pistachio-cream': '#d8dfb4', 'almond-cream': '#ecd3a6', 'peanut-cream': '#e8bf86', 'cashew-cream': '#f0dcb6', 'coconut-cream': '#f2e9d6', 'chocolate-cream': '#cba98f', 'walnut-cream': '#dbb88f' }
// 12-column placement for the editorial gallery (desktop): [column start, column end, row, offset-from-top (rem), aspect]
const SLOT = [[1, 6, 1, 0, '4 / 5'], [7, 11, 1, 7, '1 / 1.12'], [2, 6, 2, 0, '1 / 1.08'], [8, 13, 2, 6, '4 / 5'], [1, 5, 3, 0, '1 / 1.12'], [6, 10, 3, 5, '4 / 5'], [10, 13, 3, 1, '3 / 4']]

const STORY = [
  { name: 'almond', n: 1, kicker: 'Roasted almonds', text: 'Golden, toasty and ground into a cream that is smooth, rich and unmistakably nutty.' },
  { name: 'pistachio', n: 1, kicker: 'Fresh pistachios', text: 'Green, buttery and quietly sweet. The jar we reach for when the table needs something special.' },
  { name: 'peanut', n: 3, kicker: 'Peanuts', text: 'Warm roasted flavour, spread thick. The comfort of the classic, made to be shared.' },
]
const TRIO = [
  { name: 'cashew', n: 1, label: 'Cashew', text: 'Soft and gently sweet.' },
  { name: 'coconut', n: 1, label: 'Coconut', text: 'Light, tropical and silky.' },
  { name: 'chocolate', n: 4, label: 'Chocolate', text: 'Dark, glossy and made for the spoon.' },
  { name: 'walnut', n: 2, label: 'Walnut', text: 'Deep, earthy and rich.' },
]
const TEXTURE = [
  { name: 'chocolate', n: 3, cap: 'Rich chocolate cream', pos: '70% 45%', cls: 'is-wide' },
  { name: 'pistachio', n: 3, cap: 'Thick pistachio cream', pos: '55% 30%', cls: '' },
  { name: 'peanut', n: 4, cap: 'Smooth peanut butter', pos: '60% 40%', cls: '' },
  { name: 'coconut', n: 2, cap: 'Creamy coconut', pos: '45% 50%', cls: 'is-wide' },
]
const MOMENTS = [
  { name: 'peanut', n: 2, cap: 'Warm toast, slow mornings' },
  { name: 'almond', n: 4, cap: 'Coffee on the terrace' },
  { name: 'cashew', n: 2, cap: 'Spread it thick' },
  { name: 'pistachio', n: 4, cap: 'Fresh bread, open window' },
]
const TABS = [['story', 'Story'], ['collection', 'Collection'], ['texture', 'Texture'], ['moments', 'Moments']]
const FINALE = ['pistachio-cream', 'peanut-cream', 'almond-cream', 'chocolate-cream', 'cashew-cream', 'coconut-cream', 'walnut-cream']

// Gallery photo with two responsive sizes (public/images/gallery/sm = 900px, md = 1600px).
const Photo = ({ name, n, alt = '', sizes = '100vw', eager = false, style }) => (
  <img
    src={`/images/gallery/md/${name}-${n}.webp`}
    srcSet={`/images/gallery/sm/${name}-${n}.webp 900w, /images/gallery/md/${name}-${n}.webp 1600w`}
    sizes={sizes}
    width="1600"
    height="1000"
    alt={alt}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    draggable="false"
    style={style}
  />
)

// A jar photo with its real label wrapped on by the shared renderer (see the effect in PantryStory).
const LabelledJar = ({ jar, className, alt = '' }) => (
  <span className={`ps-jar ${className || ''}`}>
    <img src={jar.img} alt={alt} width="1110" height="1417" decoding="async" draggable="false" />
    <canvas className="ps-lbl" data-idx={idx(jar.id)} aria-hidden="true" />
  </span>
)

// Heading whose words rise out of a mask when it scrolls into view.
const Words = ({ text, as: Tag = 'h2', className = '' }) => (
  <Tag className={`p-words ${className}`} aria-label={text}>
    {text.split(' ').map((w, i) => <span className="p-w" key={i} aria-hidden="true"><span className="p-w__in">{w}</span></span>)}
  </Tag>
)

const Fig = ({ className = '', cap, children }) => (
  <figure className={`p-fig ${className}`}>
    <div className="p-fig__box">{children}</div>
    {cap && <figcaption>{cap}</figcaption>}
  </figure>
)

export default function PantryStory() {
  const root = useRef(null)
  const [tab, setTab] = useState('story')
  const [pill, setPill] = useState(false)

  // One WebGL renderer draws every jar label on the page, instead of one context per jar.
  useEffect(() => {
    let alive = true
    let renderer = null
    const mats = []
    ;(async () => {
      try {
        const THREE = await import('three')
        if (!alive) return
        const items = [...root.current.querySelectorAll('canvas.ps-lbl')].map((canvas) => ({ canvas, ctx: canvas.getContext('2d'), needsRender: true }))
        renderer = createLabelRenderer(THREE, { getItems: () => items, aspect: 1 / JAR_ASPECT, config: LABEL_CONFIG })
        renderer.resize()
        items.forEach((it) => {
          const m = renderer.createMaterial(jars[it.canvas.dataset.idx].label, () => { if (!alive) return; renderer.render(m, FRONT); renderer.blit(it.ctx) })
          mats.push(m)
        })
      } catch { /* plain jar photos stay if WebGL is unavailable */ }
    })()
    return () => { alive = false; mats.forEach((m) => m.dispose()); renderer?.dispose() }
  }, [])

  useEffect(() => {
    const el = root.current
    const q = gsap.utils.selector(el)
    const mm = gsap.matchMedia()

    // section tabs and the floating pill work with or without motion
    const triggers = TABS.map(([id]) => ScrollTrigger.create({ trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setTab(id) }))
    triggers.push(ScrollTrigger.create({ trigger: q('.p-intro')[0], start: 'top 80%', endTrigger: q('.p-finale')[0], end: 'top 60%', onToggle: (s) => setPill(s.isActive) }))

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 01 hero: letters rise, the wide photo strip opens to full bleed as you scroll
      gsap.from(q('.p-hero__letter'), { yPercent: 115, duration: 1.4, ease: 'power4.out', stagger: 0.06, delay: 0.1 })
      gsap.from(q('.p-hero__eyebrow, .p-hero__lede'), { y: 18, opacity: 0, duration: 1, ease: 'power2.out', delay: 0.7, stagger: 0.15 })
      gsap.fromTo(q('.p-bigphoto__clip'), { clipPath: 'inset(0% 2.5% 66% 2.5% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: q('.p-bigphoto')[0], start: 'top 72%', end: 'top 0%', scrub: true } })
      gsap.fromTo(q('.p-bigphoto img'), { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: q('.p-bigphoto')[0], start: 'top 72%', end: 'bottom 30%', scrub: true } })

      // headings, paragraphs, labels
      q('.p-words').forEach((h) => gsap.from(h.querySelectorAll('.p-w__in'), { yPercent: 108, duration: 1.1, ease: 'power4.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }))
      q('[data-rise]').forEach((n) => gsap.from(n, { y: 34, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true } }))

      // images: reveal through a clipping mask, then drift slowly inside it
      q('.p-fig').forEach((f) => {
        const box = f.querySelector('.p-fig__box')
        const img = f.querySelector('img')
        gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 88%', once: true } })
        gsap.fromTo(img, { scale: 1.3 }, { scale: 1.08, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 88%', once: true } })
        gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // collection: tiles rise one by one, jars float against their panel
      q('.p-card').forEach((c) => {
        gsap.from(c, { y: 70, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } })
        gsap.fromTo(c.querySelector('.ps-jar'), { yPercent: 5 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // staggered offset for the moments strip
      q('.p-moment').forEach((m, i) => gsap.fromTo(m, { yPercent: i % 2 ? 6 : -4 }, { yPercent: i % 2 ? -6 : 4, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } }))

      // finale: wordmark and jars
      gsap.from(q('.p-finale__mark'), { yPercent: 25, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: q('.p-finale')[0], start: 'top 60%', once: true } })
      gsap.from(q('.p-finale__jars .ps-jar'), { y: 90, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: q('.p-finale__jars')[0], start: 'top 90%', once: true } })
    })

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => { window.removeEventListener('load', refresh); triggers.forEach((t) => t.kill()); mm.revert() }
  }, [])

  const goTo = (id) => {
    const node = document.getElementById(id)
    if (!node) return
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(node, { offset: -10, duration: 1.4 })
    else node.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="ps" ref={root}>
      {/* 01 — PANTRY */}
      <section className="p-hero" aria-labelledby="p-title">
        <p className="p-hero__eyebrow">GrossoWe · Family farm &amp; kitchen</p>
        <h1 id="p-title" className="p-hero__title" aria-label="Pantry">
          {'PANTRY'.split('').map((l, i) => <span className="p-hero__mask" key={i} aria-hidden="true"><span className="p-hero__letter">{l}</span></span>)}
        </h1>
      </section>
      <div className="p-bigphoto">
        <div className="p-bigphoto__clip"><Photo name="walnut" n={1} alt="Hands spreading walnut protein cream on bread" sizes="100vw" eager /></div>
      </div>

      <section className="p-intro">
        <span className="p-diamond" aria-hidden="true" />
        <p className="p-lede" data-rise>Welcome to our pantry. A collection of carefully crafted creams, made with ingredients we love and created to bring something special to your everyday table.</p>
        <span className="p-diamond" aria-hidden="true" />
      </section>

      {/* 02 — THE STORY BEHIND EVERY JAR */}
      <section className="p-story" id="story" aria-label="The story behind every jar">
        <div className="p-wrap">
          <p className="p-kicker" data-rise>The story behind every jar</p>
          <Words as="h2" className="p-big" text="Good things begin with good ingredients." />
          {STORY.map((s, i) => (
            <article className={`p-row${i % 2 ? ' is-flip' : ''}`} key={s.name}>
              <Fig className="p-row__fig"><Photo name={s.name} n={s.n} alt={`${s.kicker}, styled with a GrossoWe jar`} sizes="(min-width: 900px) 55vw, 92vw" /></Fig>
              <div className="p-row__text">
                <span className="p-no" data-rise>{String(i + 1).padStart(2, '0')}</span>
                <h3 data-rise>{s.kicker}</h3>
                <p data-rise>{s.text}</p>
              </div>
            </article>
          ))}
          <div className="p-quad">
            {TRIO.map((t) => (
              <Fig className="p-quad__item" key={t.name} cap={<><b>{t.label}</b> {t.text}</>}>
                <Photo name={t.name} n={t.n} alt={`${t.label} protein cream with its ingredients`} sizes="(min-width: 900px) 24vw, 46vw" />
              </Fig>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — EXPLORE OUR PANTRY */}
      <section className="p-collection" id="collection" aria-label="Explore our pantry">
        <div className="p-wrap">
          <p className="p-kicker" data-rise>The collection</p>
          <Words as="h2" className="p-big" text="Explore our pantry." />
          <div className="p-grid">
            {ORDER.map((id, i) => {
              const jar = jars[idx(id)]
              const info = productInfo[id]
              const [c1, c2, row, off, ratio] = SLOT[i]
              return (
                <article className="p-card" key={id} style={{ '--c1': c1, '--c2': c2, '--row': row, '--off': `${off}rem`, '--ratio': ratio, '--tint': TINT[id] }}>
                  <Link to={`/pantry/${id}`} className="p-card__panel" aria-label={`${jar.name}: explore product`}>
                    <LabelledJar jar={jar} alt="" />
                    <span className="p-card__size" aria-label={`Jar size ${info?.size || productDefaults.weights[0]}`}>{info?.size || productDefaults.weights[0]}</span>
                  </Link>
                  <div className="p-card__info">
                    <h3>{jar.name}</h3>
                    <p>{jar.note}</p>
                    <span className="p-card__best">Best before {info?.bestBefore || productDefaults.shelfLife}</span>
                    <Link className="p-link" to={`/pantry/${id}`}>Explore product <i aria-hidden="true">→</i></Link>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* 04 — THE ART OF TEXTURE */}
      <section className="p-texture" id="texture" aria-label="The art of texture">
        <div className="p-wrap">
          <p className="p-kicker" data-rise>The art of texture</p>
          <Words as="h2" className="p-big" text="Every spoonful tells a story." />
          <div className="p-tex">
            {TEXTURE.map((t) => (
              <Fig className={`p-tex__item ${t.cls}`} key={t.name + t.n} cap={t.cap}>
                <Photo name={t.name} n={t.n} alt={t.cap} sizes={t.cls ? '(min-width: 900px) 62vw, 92vw' : '(min-width: 900px) 36vw, 92vw'} style={{ objectPosition: t.pos }} />
              </Fig>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — FROM OUR KITCHEN TO YOUR TABLE */}
      <section className="p-moments" id="moments" aria-label="From our kitchen to your table">
        <div className="p-wrap">
          <p className="p-kicker" data-rise>From our kitchen to your table</p>
          <Words as="h2" className="p-big" text="Made for the little moments that matter." />
          <div className="p-moments__row">
            {MOMENTS.map((m) => (
              <div className="p-moment" key={m.name + m.n}>
                <Fig cap={m.cap}><Photo name={m.name} n={m.n} alt={m.cap} sizes="(min-width: 900px) 24vw, 46vw" /></Fig>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06 — BRAND FINALE */}
      <section className="p-finale" aria-label="GrossoWe">
        <p className="p-finale__mark" aria-hidden="true">GrossoWe</p>
        <p className="p-finale__line" data-rise>Rooted in nature. Made with care. Shared with love.</p>
        <div className="p-finale__jars">
          {FINALE.map((id, i) => <LabelledJar key={id} jar={jars[idx(id)]} className={`p-fj p-fj--${i}`} />)}
        </div>
        <button type="button" className="p-cta" onClick={() => goTo('collection')}>Explore the collection</button>
      </section>

      <nav className={`p-pill${pill ? ' is-on' : ''}`} aria-label="Pantry sections">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? 'is-active' : ''} aria-current={tab === id ? 'true' : undefined} onClick={() => goTo(id)}>{label}</button>
        ))}
      </nav>
    </div>
  )
}
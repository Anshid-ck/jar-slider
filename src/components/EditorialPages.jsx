import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { site, jars, farmIntro, crops, processSteps, brandStory, farmHistory, visits } from '../content/site.js'
import { FarmMap } from './Parts.jsx'
import './EditorialPages.css'

gsap.registerPlugin(ScrollTrigger)

// ---- shared pieces (same editorial language as the Pantry page) -------------------------------------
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

const Words = ({ text, as: Tag = 'h2', className = '' }) => (
  <Tag className={`e-words ${className}`} aria-label={text}>
    {text.split(' ').map((w, i) => <span className="e-w" key={i} aria-hidden="true"><span className="e-w__in">{w}</span></span>)}
  </Tag>
)

const Fig = ({ className = '', ratio, cap, children }) => (
  <figure className={`e-fig ${className}`}>
    <div className="e-fig__box" style={ratio ? { '--ratio': ratio } : undefined}>{children}</div>
    {cap && <figcaption>{cap}</figcaption>}
  </figure>
)

const Hero = ({ eyebrow, title, lede, photo, long }) => (
  <>
    <header className="e-hero">
      <p className="e-hero__eyebrow">{eyebrow}</p>
      <h1 className={`e-hero__title${long ? ' is-long' : ''}`} aria-label={title}>
        {title.toUpperCase().split('').map((l, i) => <span className="e-hero__mask" key={i} aria-hidden="true"><span className="e-hero__letter">{l}</span></span>)}
      </h1>
      {lede && <p className="e-hero__lede">{lede}</p>}
    </header>
    {photo && <div className="e-bigphoto"><div className="e-bigphoto__clip"><Photo {...photo} eager sizes="100vw" /></div></div>}
  </>
)

const Diamond = () => <span className="e-diamond" aria-hidden="true" />

// One motion setup for every editorial page. Everything is visible by default; motion only runs when allowed.
function useEditorial(root) {
  useEffect(() => {
    const el = root.current
    const q = gsap.utils.selector(el)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(q('.e-hero__letter'), { yPercent: 115, duration: 1.4, ease: 'power4.out', stagger: 0.05, delay: 0.1 })
      gsap.from(q('.e-hero__eyebrow, .e-hero__lede'), { y: 18, opacity: 0, duration: 1, ease: 'power2.out', delay: 0.7, stagger: 0.15 })
      const big = q('.e-bigphoto')[0]
      if (big) {
        gsap.fromTo(q('.e-bigphoto__clip'), { clipPath: 'inset(0% 2.5% 66% 2.5% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: big, start: 'top 72%', end: 'top 0%', scrub: true } })
        gsap.fromTo(q('.e-bigphoto img'), { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: big, start: 'top 72%', end: 'bottom 30%', scrub: true } })
      }
      q('.e-words').forEach((h) => gsap.from(h.querySelectorAll('.e-w__in'), { yPercent: 108, duration: 1.1, ease: 'power4.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 90%', once: true } }))
      q('[data-rise]').forEach((n) => gsap.from(n, { y: 34, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true } }))
      q('.e-fig').forEach((f) => {
        const box = f.querySelector('.e-fig__box')
        const img = f.querySelector('img')
        gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 88%', once: true } })
        gsap.fromTo(img, { scale: 1.3 }, { scale: 1.08, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 88%', once: true } })
        gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      // hairlines draw themselves as their row arrives
      q('[data-line]').forEach((l) => gsap.fromTo(l, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left center', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: l, start: 'top 92%', once: true } }))
      // the timeline spine fills with scroll
      q('[data-spine]').forEach((s) => gsap.fromTo(s, { scaleY: 0 }, { scaleY: 1, transformOrigin: 'top center', ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top 70%', end: 'bottom 70%', scrub: true } }))
      // big numerals drift against the scroll
      q('[data-drift]').forEach((n) => gsap.fromTo(n, { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } }))
    })
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => { window.removeEventListener('load', refresh); mm.revert() }
  }, [root])
}

// Same behaviour as the old form: no backend yet, so it opens the visitor's email app with the message filled in.
const Form = ({ topic = 'Enquiry', dark = false }) => {
  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = `${f.get('message')}\n\n${f.get('name')} (${f.get('email')})`
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${topic}: ${f.get('name')}`)}&body=${encodeURIComponent(body)}`
  }
  return (
    <form className={`e-form${dark ? ' is-dark' : ''}`} onSubmit={submit}>
      <label>Name<input name="name" required autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Message<textarea name="message" rows="4" required /></label>
      <button type="submit" className="e-btn">Send message <i aria-hidden="true">→</i></button>
    </form>
  )
}

const Shell = ({ children }) => {
  const root = useRef(null)
  useEditorial(root)
  return <div className="e" ref={root}>{children}</div>
}

// ---- PRODUCTION ----------------------------------------------------------------------------------------------
const CROP_PHOTOS = { Pistachio: ['pistachio', 2], Almond: ['almond', 2], Cashew: ['cashew', 3], Peanut: ['peanut', 1] }

export const Production = () => (
  <Shell>
    <Hero long eyebrow="From farm to jar" title="Production" lede="Four crops shape what goes into our jars." photo={{ name: 'almond', n: 4, alt: 'A GrossoWe jar on a terrace table above green hills' }} />
    <section className="e-intro">
      <Diamond />
      <p className="e-lede" data-rise>{farmIntro}</p>
      <Diamond />
    </section>

    <section className="e-section" aria-label="Our crops">
      <div className="e-wrap">
        <p className="e-kicker" data-rise>The crops</p>
        <Words className="e-big" text="Four crops. One kitchen." />
        {crops.map((c, i) => {
          const [name, n] = CROP_PHOTOS[c.name] || ['almond', 1]
          return (
            <article className={`e-row${i % 2 ? ' is-flip' : ''}`} key={c.name}>
              <Fig className="e-row__fig"><Photo name={name} n={n} alt={`${c.name}, styled with a GrossoWe jar`} sizes="(min-width: 900px) 55vw, 92vw" /></Fig>
              <div className="e-row__text">
                <span className="e-no" data-rise>{String(i + 1).padStart(2, '0')}</span>
                <h3 data-rise>{c.name}</h3>
                <p data-rise>{c.text}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>

    <section className="e-dark" aria-label="How a jar is made">
      <div className="e-wrap e-process">
        <div className="e-process__head">
          <p className="e-kicker" data-rise>The method</p>
          <Words className="e-big" text="How a jar is made." />
        </div>
        <ol className="e-steps">
          {processSteps.map((s, i) => (
            <li key={s.name}>
              <span className="e-line" data-line />
              <span className="e-step__no" data-drift>{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 data-rise>{s.name}</h3>
                <p data-rise>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="e-section e-meet" aria-label="Meet the jars">
      <div className="e-wrap">
        <p className="e-kicker" data-rise>The results</p>
        <ul className="e-links">
          {jars.slice(0, 4).map((j) => (
            <li key={j.id}><Link to={`/pantry/${j.id}`}><span>{j.name}</span><i aria-hidden="true">→</i></Link><span className="e-line" data-line /></li>
          ))}
        </ul>
      </div>
    </section>
  </Shell>
)

// ---- EXPERIENCE ----------------------------------------------------------------------------------------------
export const Experience = () => (
  <Shell>
    <Hero long eyebrow="Visit GrossoWe" title="Experience" lede="Come and see where it all starts." photo={{ name: 'pistachio', n: 4, alt: 'Fresh bread with pistachio cream by a sunny window' }} />
    <section className="e-intro">
      <Diamond />
      <p className="e-lede" data-rise>Spend time with the people, the crops and the kitchen behind every jar.</p>
      <Diamond />
    </section>

    <section className="e-section" aria-label="Visits">
      <div className="e-wrap">
        <p className="e-kicker" data-rise>On the farm</p>
        <Words className="e-big" text="Five ways to spend the day." />
        <div className="e-mosaic">
          <Fig className="e-mosaic__a" ratio="4 / 5"><Photo name="walnut" n={2} alt="A jar among walnuts on a rustic table" sizes="(min-width: 900px) 30vw, 92vw" /></Fig>
          <Fig className="e-mosaic__b" ratio="1 / 1"><Photo name="cashew" n={1} alt="Cashews scattered around a jar" sizes="(min-width: 900px) 30vw, 92vw" /></Fig>
          <Fig className="e-mosaic__c" ratio="4 / 5"><Photo name="peanut" n={2} alt="Peanut cream on toast with coffee" sizes="(min-width: 900px) 30vw, 92vw" /></Fig>
        </div>
        <ol className="e-list">
          {visits.map((v, i) => (
            <li key={v.name}>
              <span className="e-line" data-line />
              <span className="e-list__no">{String(i + 1).padStart(2, '0')}</span>
              <h3 data-rise>{v.name}</h3>
              <p data-rise>{v.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="e-dark" aria-label="Plan your visit">
      <div className="e-wrap e-split">
        <div>
          <p className="e-kicker" data-rise>Experience enquiry</p>
          <Words className="e-big" text="Plan your visit." />
          <p className="e-note" data-rise>Tell us who is coming and what you would like to see. We will write back with dates.</p>
        </div>
        <Form topic="Experience enquiry" dark />
      </div>
    </section>
  </Shell>
)

// ---- ABOUT ---------------------------------------------------------------------------------------------------
export const About = () => (
  <Shell>
    <Hero eyebrow="Our story" title="About" lede={`${site.name} grows pistachios, almonds, cashews and peanuts.`} photo={{ name: 'walnut', n: 3, alt: 'A walnut cream jar among walnuts and leaves' }} />
    <section className="e-section e-statement" aria-label="Who we are">
      <div className="e-wrap">
        <p className="e-kicker" data-rise>Who we are</p>
        <Words as="p" className="e-quote" text={site.about} />
      </div>
    </section>

    <section className="e-section" aria-label="What we believe">
      <div className="e-wrap">
        <div className="e-pillars">
          {Object.values(brandStory).map((b, i) => (
            <article key={b.title}>
              <span className="e-line" data-line />
              <span className="e-no" data-rise>{String(i + 1).padStart(2, '0')}</span>
              <h3 data-rise>{b.title}</h3>
              <p data-rise>{b.text}</p>
            </article>
          ))}
        </div>
        <div className="e-duo">
          <Fig ratio="4 / 5"><Photo name="almond" n={3} alt="Almond cream jar on a curved plinth" sizes="(min-width: 900px) 40vw, 92vw" /></Fig>
          <Fig ratio="4 / 5" className="is-low"><Photo name="coconut" n={2} alt="Coconut cream jar with fresh coconut" sizes="(min-width: 900px) 40vw, 92vw" /></Fig>
        </div>
      </div>
    </section>

    <section className="e-dark" aria-label="Farm history">
      <div className="e-wrap">
        <p className="e-kicker" data-rise>Farm history</p>
        <Words className="e-big" text="A farm that grew a kitchen." />
        <ol className="e-timeline">
          <span className="e-timeline__spine" data-spine aria-hidden="true" />
          {farmHistory.map((h, i) => (
            <li key={i}>
              <span className="e-timeline__year" data-rise>{h.year}</span>
              <p data-rise>{h.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="e-section e-meet" aria-label="Keep exploring">
      <div className="e-wrap">
        <ul className="e-links">
          <li><Link to="/production"><span>How we make it</span><i aria-hidden="true">→</i></Link><span className="e-line" data-line /></li>
          <li><Link to="/experience"><span>Visit the farm</span><i aria-hidden="true">→</i></Link><span className="e-line" data-line /></li>
        </ul>
      </div>
    </section>
  </Shell>
)

// ---- CONTACT -------------------------------------------------------------------------------------------------
export const Contact = () => (
  <Shell>
    <Hero eyebrow="Get in touch" title="Hello" lede="Ask about our products or a visit." />
    <section className="e-section e-contact" aria-label="Contact details">
      <div className="e-wrap e-split">
        <div className="e-details">
          <div data-rise><span className="e-label">Email</span><a href={`mailto:${site.email}`}>{site.email}</a></div>
          <div data-rise><span className="e-label">Phone</span><a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></div>
          <div data-rise><span className="e-label">Address</span><p>{site.address}</p></div>
          <div data-rise>
            <span className="e-label">Follow</span>
            <p className="e-social">{site.social.map((x) => <a key={x.name} href={x.url} target="_blank" rel="noreferrer">{x.name}</a>)}</p>
          </div>
        </div>
        <Form />
      </div>
    </section>

    <section className="e-section e-mapsec" aria-label="Find the farm">
      <div className="e-wrap">
        <p className="e-kicker" data-rise>Find the farm</p>
        <div className="e-map" data-rise><FarmMap /></div>
      </div>
    </section>
  </Shell>
)
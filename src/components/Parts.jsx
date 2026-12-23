import { Link, useNavigate } from 'react-router-dom'
import { flyJar } from './jarFlight.js'
import { lazy, Suspense } from 'react'
import Reveal from './Reveal.jsx'
import { site, jars, crops, visits, processSteps, brandStory, farmHistory, sliderItems, heroContent } from '../content/site.js'

// Three.js is only needed on the home page, so load the hero on demand.
// The fallback matches the hero's one-screen height.
const JarSlider = lazy(() => import('../jar-slider/JarSlider.jsx'))
export const Slider = () => {
  const navigate = useNavigate()
  // Bubble phase: the slider swallows clicks that end a drag before they reach here, so only real clicks fly.
  const onClick = (e) => {
    const item = e.target.closest('a.jar-slider__item')
    const id = item?.getAttribute('href')?.split('/pantry/')[1]
    const jar = jars.find((j) => j.id === id)
    if (!jar) return
    e.preventDefault()
    flyJar({ item, bg: jar.bg, go: () => navigate(`/pantry/${jar.id}`) })
  }
  return (
    <div onClick={onClick}>
      <Suspense fallback={<div style={{ height: '100vh' }} />}>
        <JarSlider {...heroContent} items={sliderItems} loop />
      </Suspense>
    </div>
  )
}

export const Jar = ({ jar }) => <img src={jar.img} alt={jar.name} loading="lazy" />

export const Grid = () => (
  <div className="grid">
    {jars.map((jar, i) => (
      <Reveal key={jar.id} delay={i * 0.08}>
        <Link to={`/pantry/${jar.id}`} className="card" style={{ background: jar.bg }}>
          <Jar jar={jar} />
          <h3>{jar.name}</h3>
          <p>{jar.note}</p>
        </Link>
      </Reveal>
    ))}
  </div>
)

export const Crops = () => (
  <div className="grid four">
    {crops.map((c, i) => (
      <Reveal key={c.name} className="tile" delay={i * 0.08}>
        <span className="emoji" aria-hidden="true">{c.emoji}</span>
        <h3>{c.name}</h3>
        <p>{c.text}</p>
      </Reveal>
    ))}
  </div>
)

export const Process = () => (
  <ol className="process">
    {processSteps.map((st, i) => (
      <Reveal as="li" key={st.name} className="tile" delay={i * 0.08}>
        <span className="label">{String(i + 1).padStart(2, '0')}</span>
        <h3>{st.name}</h3>
        <p>{st.text}</p>
      </Reveal>
    ))}
  </ol>
)

// No backend yet: submitting opens the visitor's email app with the message filled in.
export const ContactForm = ({ topic = 'Enquiry' }) => {
  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = `${f.get('message')}\n\n${f.get('name')} (${f.get('email')})`
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${topic}: ${f.get('name')}`)}&body=${encodeURIComponent(body)}`
  }
  return (
    <form className="cform" onSubmit={submit}>
      <label>Name<input name="name" required autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Message<textarea name="message" rows="5" required /></label>
      <button className="button" type="submit">Send</button>
    </form>
  )
}

export const FarmMap = () => {
  const { lat, lon } = site.map
  const d = 0.01
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d},${lat - d},${lon + d},${lat + d}&layer=mapnik&marker=${lat},${lon}`
  return <iframe className="fmap" title="Farm location map" src={src} loading="lazy" />
}

export const Story = () => (
  <div className="story-sections">
    {Object.values(brandStory).map((b, i) => (
      <Reveal key={b.title} className="tile" delay={i * 0.08}>
        <h3>{b.title}</h3>
        <p>{b.text}</p>
      </Reveal>
    ))}
  </div>
)

export const History = () => (
  <ol className="history">
    {farmHistory.map((h, i) => (
      <Reveal as="li" key={i} delay={i * 0.08}>
        <span className="label">{h.year}</span>
        <p>{h.text}</p>
      </Reveal>
    ))}
  </ol>
)

export const Visits = () => (
  <div className="grid">
    {visits.map((v, i) => (
      <Reveal key={v.name} className="tile" delay={i * 0.08}>
        <h3>{v.name}</h3>
        <p>{v.text}</p>
      </Reveal>
    ))}
  </div>
)

export const Page = ({ title, intro, children }) => (
  <section className="page">
    <Reveal as="h1" y={24}>{title}</Reveal>
    <Reveal as="p" className="intro" delay={0.1} y={24}>{intro}</Reveal>
    {children}
  </section>
)
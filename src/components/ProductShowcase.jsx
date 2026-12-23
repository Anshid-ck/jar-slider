import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { jars } from '../content/site.js'
import './ProductShowcase.css'

// Horizontal product slider: scroll-snap track + arrows, hover effects, staggered reveal.
export default function ProductShowcase() {
  const track = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const go = (dir) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('.showcase__card')
    el.scrollBy({ left: dir * ((card?.offsetWidth || 300) + 24), behavior: 'smooth' })
  }

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="showcase__head">
        <motion.h2 id="showcase-title" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          The pantry
        </motion.h2>
        <div className="showcase__arrows">
          <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous products">←</button>
          <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Next products">→</button>
        </div>
      </div>

      <ul className="showcase__track" ref={track} onScroll={update}>
        {jars.map((jar, i) => (
          <motion.li
            key={jar.id}
            className="showcase__item"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px -8% 0px 0px' }}
            transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link to={`/pantry/${jar.id}`} className="showcase__card" style={{ '--card-bg': jar.bg }}>
              <span className="showcase__jar"><img src={jar.img} alt={jar.name} loading="lazy" draggable="false" /></span>
              <span className="showcase__name">{jar.name}</span>
              <span className="showcase__note">{jar.note}</span>
              <span className="showcase__more">View jar →</span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
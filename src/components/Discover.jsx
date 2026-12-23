import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import CinematicCarousel from './CinematicCarousel.jsx'

// "Discover other products": scroll-driven. The two title lines slide in from opposite sides, the jars sit in a
// cinematic 3D carousel (drag, arrows, autoplay).
export default function Discover({ list }) {
  const band = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: band, offset: ['start end', 'end start'] })
  const left = useTransform(p, [0, 0.4], reduce ? ['0%', '0%'] : ['-45%', '0%'])
  const right = useTransform(p, [0, 0.4], reduce ? ['0%', '0%'] : ['45%', '0%'])
  const fade = useTransform(p, [0, 0.25], reduce ? [1, 1] : [0, 1])

  return (
    <section className="band discover" ref={band}>
      <h2 className="band__title" aria-label="Discover other products">
        <motion.span className="band__line" style={{ x: left, opacity: fade }} aria-hidden="true">Discover</motion.span>
        <motion.span className="band__line" style={{ x: right, opacity: fade }} aria-hidden="true">other products</motion.span>
      </h2>
      <CinematicCarousel list={list} />
    </section>
  )
}
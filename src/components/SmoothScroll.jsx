import { useEffect } from 'react'
import Lenis from 'lenis'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Shared instance so other components (menu, ScrollTop) can pause / drive it.
let instance = null
// eslint-disable-next-line react-refresh/only-export-components
export const getLenis = () => instance

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
    instance = lenis
    lenis.on('scroll', ScrollTrigger.update) // keep GSAP in sync with smooth scrolling
    let raf = 0
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      instance = null
    }
  }, [])
  return null
}
import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { site } from '../content/site.js'
import { getLenis } from './SmoothScroll.jsx'
import './Header.css'

const ease = [0.76, 0, 0.24, 1]

const overlay = {
  hidden: { clipPath: 'inset(0 0 100% 0)' },
  show: { clipPath: 'inset(0 0 0% 0)', transition: { duration: 0.7, ease } },
  exit: { clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.6, ease, delay: 0.15 } },
}
const list = {
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
}
const item = {
  hidden: { y: '110%', opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  exit: { y: '110%', opacity: 0, transition: { duration: 0.3 } },
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const close = useCallback(() => setOpen(false), [])

  // close on route change (state adjusted during render, not in an effect)
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false) }

  // lock page scroll while the overlay is open
  useEffect(() => {
    const lenis = getLenis()
    if (open) { lenis?.stop(); document.body.style.overflow = 'hidden' }
    else { lenis?.start(); document.body.style.overflow = '' }
    return () => { document.body.style.overflow = ''; getLenis()?.start() }
  }, [open])

  // Esc closes
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${open ? ' is-open' : ''}${scrolled ? ' is-scrolled' : ''}`}>
      {/* HashRouter treats "#site-main" as a route, so focus the main area directly instead of following the link */}
      <a className="skip-link" href="#site-main" onClick={(e) => { e.preventDefault(); document.getElementById('site-main')?.focus() }}>Skip to content</a>

      <Link to="/" className="site-header__brand" onClick={close} aria-label={`${site.name} home`}>
        <span className="site-header__wordmark" aria-hidden="true">GrossoWe</span>
      </Link>

      <button
        type="button"
        className="site-header__toggle"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="site-header__toggle-label" aria-hidden="true">
          <span className={open ? 'is-hidden' : ''}>Menu</span>
          <span className={open ? '' : 'is-hidden'}>Close</span>
        </span>
        <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        <span className="site-header__icon" aria-hidden="true"><i /><i /></span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className="menu-overlay"
            variants={overlay}
            initial="hidden"
            animate="show"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
          >
            <motion.nav className="menu-overlay__nav" aria-label="Main" variants={list} initial="hidden" animate="show" exit="exit">
              <ul>
                <li><span className="mask"><motion.span variants={item}><NavLink to="/" end onClick={close}>Home</NavLink></motion.span></span></li>
                <li><span className="mask"><motion.span variants={item}><NavLink to="/pantry" onClick={close}>Pantry</NavLink></motion.span></span></li>
                <li><span className="mask"><motion.span variants={item}><NavLink to="/production" onClick={close}>Production</NavLink></motion.span></span></li>
                <li>
                  <span className="mask"><motion.span variants={item}><NavLink to="/experience" onClick={close}>Experience</NavLink></motion.span></span>
                  <ul className="menu-overlay__sub">
                    <li><span className="mask"><motion.span variants={item}><NavLink to="/about" onClick={close}>About</NavLink></motion.span></span></li>
                    <li><span className="mask"><motion.span variants={item}><NavLink to="/contact" onClick={close}>Contacts</NavLink></motion.span></span></li>
                  </ul>
                </li>
                <li><span className="mask"><motion.span variants={item}><a href={site.shopUrl} target="_blank" rel="noreferrer">Shop ↗</a></motion.span></span></li>
              </ul>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
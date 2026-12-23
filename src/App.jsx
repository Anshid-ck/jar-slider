import { useEffect, useRef } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import SmoothScroll, { getLenis } from './components/SmoothScroll.jsx'
import { jars } from './content/site.js'
import { Home, Pantry, Production, Experience, About, Contact, ProductRoute, NotFound } from './Pages.jsx'

const TITLES = { '/': 'Grossowe', '/pantry': 'Pantry', '/production': 'Production', '/experience': 'Experience', '/about': 'About', '/contact': 'Contact' }

// Per-page document title, and move keyboard/screen-reader focus to the new page's content.
function RouteA11y() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    const id = pathname.startsWith('/pantry/') ? pathname.split('/')[2] : null
    const jar = id && jars.find((j) => j.id === id || j.id === `${id}-cream`)
    const t = jar ? jar.name : TITLES[pathname] || 'Page not found'
    document.title = pathname === '/' ? 'Grossowe' : `${t} · Grossowe`
    // not on the very first load, so the first Tab still reaches the skip link and header
    if (first.current) first.current = false
    else document.getElementById('site-main')?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    // with smooth scrolling active, reset through Lenis so its internal position stays in sync
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// The home page is just the hero, so it has no footer.
function SiteFooter() {
  const { pathname } = useLocation()
  return pathname === '/' ? null : <Footer />
}

export default function App() {
  return (
    <HashRouter>
      <SmoothScroll />
      <ScrollTop />
      <RouteA11y />
      <Header />
      <main id="site-main" className="site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pantry" element={<Pantry />} />
          <Route path="/pantry/:id" element={<ProductRoute />} />
          <Route path="/production" element={<Production />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <SiteFooter />
    </HashRouter>
  )
}
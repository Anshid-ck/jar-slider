import gsap from 'gsap'

// Hero -> product intro hand-over. A fixed copy of the clicked jar (image + label canvas) flies to the
// intro jar's starting spot while a product-coloured wash fades in. The route change starts part-way through
// the flight (under the wash), so the intro has time to build its label; the overlay only fades once BOTH the
// flight has landed and the intro has drawn its label (the 'jar-intro-ready' event), or a safety timeout passes.
const READY_EVENT = 'jar-intro-ready'

export function flyJar({ item, bg, go }) {
  const img = item.querySelector('img')
  const canvas = item.querySelector('canvas')
  if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go()

  const r = img.getBoundingClientRect()
  const wash = document.createElement('div')
  wash.style.cssText = `position:fixed;inset:0;z-index:50;pointer-events:none;background:${bg};opacity:0`
  const jar = document.createElement('div')
  jar.style.cssText = `position:fixed;z-index:51;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`
  const pic = img.cloneNode()
  pic.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain'
  jar.append(pic)
  let copy = null
  if (canvas?.width) {
    copy = document.createElement('canvas')
    copy.width = canvas.width
    copy.height = canvas.height
    copy.getContext('2d').drawImage(canvas, 0, 0)
    copy.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
    jar.append(copy)
  }
  document.body.append(wash, jar)

  // Target = where the intro jar starts: centred, 0.7 scale of the intro jar, pushed 55% of its height down.
  const vh = window.innerHeight
  const full = Math.min(vh * 0.68, window.innerWidth * 0.88)
  const h = full * 0.7
  const w = h * (r.width / r.height)
  const target = { left: window.innerWidth / 2 - w / 2, top: vh * 0.44 + 0.55 * full - h / 2, width: w, height: h }

  let landed = false
  let ready = false
  let done = false
  let timer = 0

  const cleanup = () => {
    if (done) return
    done = true
    window.clearTimeout(timer)
    window.removeEventListener(READY_EVENT, onReady)
    // The hero label was caught mid-turn while the intro label faces front: drop the copy's label first so the two never show together.
    if (copy) gsap.to(copy, { opacity: 0, duration: 0.2, ease: 'power1.out' })
    gsap.to([wash, jar], { opacity: 0, duration: 0.45, delay: 0.1, onComplete: () => { wash.remove(); jar.remove() } })
  }
  const check = () => { if (landed && ready) window.setTimeout(cleanup, 120) }
  const onReady = () => { ready = true; check() }

  // Listen from the start: the intro can finish its label before the flight lands.
  window.addEventListener(READY_EVENT, onReady)
  timer = window.setTimeout(cleanup, 5000) // safety: never leave the overlay stuck on very slow phones

  gsap.timeline({ onComplete: () => { landed = true; check() } })
    .to(wash, { opacity: 1, duration: 0.7, ease: 'power1.inOut' }, 0)
    .to(jar, { ...target, duration: 0.9, ease: 'power3.inOut' }, 0)
    .call(go, null, 0.6) // navigate under the (almost opaque) wash so the intro starts building its label earlier
}

export const announceIntroReady = () => window.dispatchEvent(new Event(READY_EVENT))
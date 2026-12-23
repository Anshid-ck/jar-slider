import { useEffect, useRef } from 'react'

// Horizontal scroller you can grab and drag with the mouse. Touch uses native swiping, and keyboard
// users can focus it and use the arrow keys. Releasing lets scroll-snap settle on the nearest panel.
export default function DragScroll({ className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    let down = false
    let startX = 0
    let startLeft = 0
    let moved = 0

    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      down = true
      moved = 0
      startX = e.clientX
      startLeft = el.scrollLeft
    }
    const onMove = (e) => {
      if (!down) return
      const dx = e.clientX - startX
      moved = Math.max(moved, Math.abs(dx))
      if (moved > 5) {
        el.classList.add('is-dragging')
        el.scrollLeft = startLeft - dx
      }
    }
    const end = () => {
      if (!down) return
      down = false
      el.classList.remove('is-dragging') // scroll-snap re-engages and settles on the nearest panel
    }
    const onClickCapture = (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0 } }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    el.addEventListener('click', onClickCapture, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      el.removeEventListener('click', onClickCapture, true)
    }
  }, [])

  return (
    <div ref={ref} className={`dragscroll ${className}`} tabIndex={0} role="region" {...rest}>
      {children}
    </div>
  )
}
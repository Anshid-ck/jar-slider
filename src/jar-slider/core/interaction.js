// interaction.js
import {
  WHEEL_MULT,
  DRAG_MULT,
  DRAG_THRESHOLD_PX,
  RELEASE_MOMENTUM_MULT,
  RELEASE_VELOCITY_MAX,
} from './constants.js';

export function createInteractionState() {
  return { target: 0, scrollProgress: 0, dragging: false, pointerInside: false, pointerX: 0, pointerY: 0 };
}

export function attachInteraction({ root, wrap, state, verticalWheel = false }) {
  const setTarget = (v) => {
    state.target = v; // Ae
  };

  // Vertical wheel/trackpad scrolling is left alone so the page can scroll past the hero
  // (page scroll progress drives the jars instead). Only a horizontal gesture moves them directly.
  // With `verticalWheel` (hero is the whole page, nothing to scroll to) the vertical wheel spins the
  // jars too, in both directions and without end, because the slider wraps around.
  const onWheel = (e) => {
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!horizontal && !verticalWheel) return;
    e.preventDefault();
    setTarget(state.target - (horizontal ? e.deltaX : e.deltaY) * WHEEL_MULT);
  };

  let pointerDown = false; 
  let pointerId = -1;      
  let didDrag = false;     
  let lastX = 0;           
  let startX = 0;          
  let velocity = 0;          
  let lastTime = 0;        

  const onPointerDown = (e) => {
    pointerDown = true;
    pointerId = e.pointerId;
    state.dragging = false;
    didDrag = false;
    lastX = e.clientX;
    startX = e.clientX;
    velocity = 0;
    lastTime = e.timeStamp || performance.now();
  };

  const onPointerMove = (e) => {
    if (!pointerDown || e.pointerId !== pointerId) return;
    if (!state.dragging) {
      if (Math.abs(e.clientX - startX) <= DRAG_THRESHOLD_PX) return;
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch {
        return;
      }
      state.dragging = true;
      didDrag = true;
      lastX = e.clientX;
      lastTime = e.timeStamp || performance.now();
      return;
    }
    const dx = e.clientX - lastX;
    const now = e.timeStamp || performance.now();
    const dt = Math.max(1, now - lastTime);
    velocity = velocity * 0.72 + (dx / dt) * 0.28;
    lastX = e.clientX;
    lastTime = now;
    setTarget(state.target + dx * DRAG_MULT);
  };

  const onPointerUp = (e) => {
    if (pointerId !== -1 && e.pointerId !== pointerId) return;
    if (state.dragging) {
      try {
        wrap.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      const v = Math.max(-RELEASE_VELOCITY_MAX, Math.min(RELEASE_VELOCITY_MAX, velocity));
      setTarget(state.target + v * DRAG_MULT * RELEASE_MOMENTUM_MULT);
    }
    velocity = 0;
    pointerDown = false;
    pointerId = -1;
    state.dragging = false;
  };

  const onRootPointerMove = (e) => {
    if (e.pointerType !== 'touch') {
      state.pointerInside = true;
      state.pointerX = e.clientX;
      state.pointerY = e.clientY;
    }
  };
  const onRootPointerLeave = () => {
    state.pointerInside = false;
  };

  // Swallow the click that follows a drag so jars aren't activated.
  const onClickCapture = (e) => {
    if (didDrag) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  wrap.addEventListener('wheel', onWheel, { passive: false });
  wrap.addEventListener('pointerdown', onPointerDown);
  wrap.addEventListener('pointermove', onPointerMove);
  wrap.addEventListener('pointerup', onPointerUp);
  wrap.addEventListener('pointercancel', onPointerUp);
  wrap.addEventListener('click', onClickCapture, true);
  root.addEventListener('pointermove', onRootPointerMove, { passive: true });
  root.addEventListener('pointerleave', onRootPointerLeave);

  return function detach() {
    wrap.removeEventListener('wheel', onWheel);
    wrap.removeEventListener('pointerdown', onPointerDown);
    wrap.removeEventListener('pointermove', onPointerMove);
    wrap.removeEventListener('pointerup', onPointerUp);
    wrap.removeEventListener('pointercancel', onPointerUp);
    wrap.removeEventListener('click', onClickCapture, true);
    root.removeEventListener('pointermove', onRootPointerMove);
    root.removeEventListener('pointerleave', onRootPointerLeave);
  };
}
// initJarSlider.js
import * as C from './constants.js';
import { createSpring, stepSpring, clamp } from './math.js';
import { measureLayout, wrappedX } from './layout.js';
import { createLabelRenderer } from './labelRenderer.js';
import { createInteractionState, attachInteraction } from './interaction.js';

export function initJarSlider(root, options = {}) {
  const wrap = root.querySelector('[data-jar-slider-wrap]');   
  const track = root.querySelector('[data-jar-slider-track]'); 
  const elements = Array.from(root.querySelectorAll('[data-jar-slider-item]'));
  if (!wrap || !track || !elements.length) return null;

  const labelDelayMs = options.labelDelayMs ?? C.LABEL_DELAY_MS; 
  const config = { ...C.LABEL_CONFIG };                          
  const count = elements.length;                                 
  // Match the WebGL canvas to the actual jar image's width / height ratio.
  const cameraAspect = 1 / C.JAR_ASPECT;                    

  // Initial CSS variable state (intro starts hidden).
  root.style.setProperty('--jar-circle-rotation', '0deg');
  root.style.setProperty('--jar-shape-intro-opacity', '0');
  root.style.setProperty('--jar-shape-intro-y', `${C.INTRO_TRAVEL_PX * 0.42}px`);
  root.style.setProperty('--jar-badge-intro-opacity', '0');
  root.style.setProperty('--jar-badge-intro-y', `${C.INTRO_TRAVEL_PX * 0.22}px`);
  root.style.setProperty('--jar-badge-intro-rotation', `${C.BADGE_INTRO_ROTATION_DEG}deg`);

  let layout = measureLayout(root, track, count);

  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)'); 
  const canHover = () => hoverQuery.matches;                                  
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)'); 

  let renderer = null; 
  let alive = true;    
  let disposed = false; 

  // ---- Per-item state 
  const items = elements
    .map((element) => {
      const canvas = element.querySelector('canvas');
      const labelUrl = element.dataset.label || '';
      const ctx = canvas?.getContext('2d') ?? null;
      if (!canvas || !ctx || !labelUrl) return null;
      const item = {
        element, canvas, ctx, labelUrl,
        jar: null, labelReady: false,
        cycleStart: -1, hoverQueued: false, isPointerOver: false,
        pointerEnterTime: -1, hoverDwellStart: -1,
        introDelay: 0, renderedOffset: Number.NaN, needsRender: true,
        turn: createSpring(), lean: createSpring(), lift: createSpring(),
        pullX: createSpring(), pullY: createSpring(),
        teardown: () => {},
      };
      element.style.opacity = '0';
      const onEnter = () => {
        if (!canHover()) {
          item.cycleStart = -1; item.hoverQueued = false; item.isPointerOver = false;
          return;
        }
        item.isPointerOver = true;
        item.hoverQueued = true;
        item.pointerEnterTime = performance.now();
      };
      const onLeave = () => {
        item.isPointerOver = false;
        item.hoverQueued = false;
      };
      element.addEventListener('pointerenter', onEnter);
      element.addEventListener('pointerleave', onLeave);
      item.teardown = () => {
        element.removeEventListener('pointerenter', onEnter);
        element.removeEventListener('pointerleave', onLeave);
      };
      return item;
    })
    .filter(Boolean);

  // ---- Intro stagger 
  const computeIntroDelays = () => {
    const vw = window.innerWidth;
    const visible = [];
    const offscreen = [];
    items.forEach((item, index) => {
      const x = wrappedX(index, 0, layout);
      if (x + layout.itemW / 2 > 0 && x - layout.itemW / 2 < vw) {
        visible.push({ index, xCenter: x });
        return;
      }
      const distance = x < vw / 2 ? Math.abs(x + layout.itemW / 2) : Math.abs(x - vw - layout.itemW / 2);
      offscreen.push({ index, distance });
    });
    visible.sort((a, b) => a.xCenter - b.xCenter).forEach(({ index }, i) => {
      items[index].introDelay = i * C.INTRO_STAGGER_MS;
    });
    offscreen.sort((a, b) => a.distance - b.distance).forEach(({ index }, i) => {
      items[index].introDelay = (visible.length + i) * C.INTRO_STAGGER_MS;
    });
  };

  // ---- Label loading / reveal 
  let labelTimeout = 0;  
  let revealStart = -1;   
  const markReveal = () => {
    if (revealStart < 0) revealStart = performance.now(); 
  };
  const revealFallbackTimeout = window.setTimeout(markReveal, labelDelayMs + C.REVEAL_FALLBACK_EXTRA_MS); 

  const ensureJar = (item, done) => { 
    if (item.jar) { done(); return; }
    if (!renderer) { done(); return; }
    item.jar = renderer.createMaterial(
      item.labelUrl,
      () => { item.labelReady = true; item.needsRender = true; done(); },
      done,
    );
  };

  // Visible jars first (reveal when all are ready, or after 4s), then the rest by distance.
  const loadLabels = () => {
    const vw = window.innerWidth;
    const visible = [];
    const rest = [];
    items.forEach((item, index) => {
      const x = wrappedX(index, 0, layout);
      if (x + layout.itemW / 2 > 0 && x - layout.itemW / 2 < vw) { visible.push(index); return; }
      const distance = x < vw / 2 ? Math.abs(x + layout.itemW / 2) : Math.abs(x - vw - layout.itemW / 2);
      rest.push({ index, distance });
    });
    rest.sort((a, b) => a.distance - b.distance);
    let started = false;
    const loadRest = () => {
      if (started || disposed) return;
      started = true;
      window.clearTimeout(labelTimeout);
      rest.forEach(({ index }) => ensureJar(items[index], () => {}));
    };
    let pending = visible.length;
    if (!pending) { markReveal(); loadRest(); return; }
    labelTimeout = window.setTimeout(() => { markReveal(); loadRest(); }, C.LABEL_VISIBLE_TIMEOUT_MS);
    visible.forEach((index) => {
      ensureJar(items[index], () => {
        pending -= 1;
        if (pending <= 0) { markReveal(); loadRest(); }
      });
    });
  };

  // Lazy-load three.js after `labelDelayMs` 
  const loadThree = async () => {
    try {
      const THREE = await import('three');
      if (!alive || renderer) return;
      renderer = createLabelRenderer(THREE, { getItems: () => items, aspect: cameraAspect, config });
      renderer.resize();
      loadLabels();
    } catch {
      markReveal();
    }
  };

  computeIntroDelays();

  // ---- Interaction 
  const state = createInteractionState();
  const detachInteraction = attachInteraction({ root, wrap, state, verticalWheel: !!options.verticalWheel });

  const onResize = () => { 
    layout = measureLayout(root, track, count);
    renderer?.resize();
    computeIntroDelays();
    if (!canHover()) {
      items.forEach((item) => { item.cycleStart = -1; item.hoverQueued = false; item.isPointerOver = false; });
    }
  };
  window.addEventListener('resize', onResize);

  // ---- Animation loop
  let position = 0;          
  let velocity = 0;          
  let lastFrame = performance.now(); 
  let lastActive = -1;       
  let pointerInfluence = 0;  
  let smoothPx = 0;          
  let smoothPy = 0;          
  let rafId = 0;             
  const startTime = performance.now(); 

  const labelStartTimeout = window.setTimeout(loadThree, labelDelayMs); 

  const tick = (now) => {
    if (!alive) return;
    const dt = Math.min(C.MAX_FRAME_DT, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    const motionOK = !reducedMotion.matches;                         
    const pointerActive = motionOK && state.pointerInside && canHover(); 

    let px = 0;
    let py = 0;
    if (pointerActive || pointerInfluence > 0) {
      const rect = root.getBoundingClientRect();
      px = state.pointerX - rect.left;
      py = state.pointerY - rect.top;
      if (pointerActive && rect.width > 0 && rect.height > 0) {
        const k = 1 - Math.exp(-4 * dt);
        const nx = clamp((px / rect.width) * 2 - 1, -1, 1);
        const ny = clamp((py / rect.height) * 2 - 1, -1, 1);
        smoothPx += (nx - smoothPx) * k;
        smoothPy += (ny - smoothPy) * k;
      }
    }
    pointerInfluence += ((pointerActive ? 1 : 0) - pointerInfluence) * (1 - Math.exp(-3 * dt));
    if (!pointerActive && pointerInfluence < 0.001) pointerInfluence = 0;
    const parallaxX = smoothPx * pointerInfluence; 
    const parallaxY = smoothPy * pointerInfluence; 
    root.style.setProperty('--jar-parallax-x', parallaxX.toFixed(4));
    root.style.setProperty('--jar-parallax-y', parallaxY.toFixed(4));

    // Smoothed scroll position and its velocity.
    const prev = position;
    const rate = state.dragging ? C.SMOOTH_RATE_DRAG : C.SMOOTH_RATE_IDLE;
    // goal = drag/horizontal-wheel target + page-scroll contribution (progress 0..1 -> N slots)
    const goal = state.target - state.scrollProgress * layout.spacing * C.SCROLL_TRAVEL_SLOTS;
    position += (goal - position) * (1 - Math.exp(-rate * dt));
    if (Math.abs(goal - position) < 0.05) position = goal;
    velocity = dt > 0 ? (position - prev) / dt : 0;

    const vw = window.innerWidth; 
    const isNarrow = vw <= 480;
    root.style.setProperty(
      '--jar-circle-rotation',
      `${position * (isNarrow ? C.BADGE_ROT_MOBILE : C.BADGE_ROT_DESKTOP)}deg`,
    );

    const hoverCapable = canHover(); 
    const speed = Math.abs(velocity); 
    if (state.dragging || speed > C.VELOCITY_ACTIVE) lastActive = now;
    const settled = !state.dragging && speed <= layout.spacing * C.HOVER_SPEED_FACTOR; 
    const vNorm = Math.min(1, Math.abs(velocity) / C.VELOCITY_NORM);                   
    const vNormSq = vNorm * vNorm;                                                      
    const velocityLean = -Math.sign(velocity) * vNorm * C.LEAN_FROM_VELOCITY_DEG;       
    const velocityScale = 1 - vNormSq * C.SCALE_SHRINK_FROM_VELOCITY;                   
    const velocityBlur = vNormSq * (isNarrow ? C.BLUR_FROM_VELOCITY_MOBILE : C.BLUR_FROM_VELOCITY_DESKTOP); 

    // Shape + badge intro.
    const shapeT = C.easeOutCubic(Math.min(1, Math.max(0, now - startTime - C.SHAPE_INTRO_DELAY_MS) / C.INTRO_DURATION_MS));
    root.style.setProperty('--jar-shape-intro-opacity', `${shapeT}`);
    root.style.setProperty('--jar-shape-intro-y', `${(1 - shapeT) * C.INTRO_TRAVEL_PX * 0.42}px`);
    const badgeT = C.easeOutCubic(Math.min(1, Math.max(0, now - startTime - C.BADGE_INTRO_DELAY_MS) / C.INTRO_DURATION_MS));
    root.style.setProperty('--jar-badge-intro-opacity', `${badgeT}`);
    root.style.setProperty('--jar-badge-intro-y', `${(1 - badgeT) * C.INTRO_TRAVEL_PX * 0.22}px`);
    root.style.setProperty('--jar-badge-intro-rotation', `${(1 - badgeT) * C.BADGE_INTRO_ROTATION_DEG}deg`);

    const { spacing, itemW, itemH, swayPeriod, trackCx, trackCy, cos, sin } = layout;

    items.forEach((item, index) => {
      const xLeft = wrappedX(index, position, layout);   // fe
      const q = xLeft / vw;
      const warpedX = (q + C.WARP_STRENGTH * C.WARP_WIDTH * Math.tanh((q - 0.5) / C.WARP_WIDTH)) * vw; 
      const centerness = q >= 0 && q <= 1 ? Math.sin(q * Math.PI) : 0;                              
      const slotFrac = spacing / vw;                                                                 
      const slotsFromCenter = slotFrac > 0 ? Math.abs(q - 0.5) / slotFrac : 0;                       
      const falloff = 1 - C.DISTANCE_FALLOFF * Math.min(1, slotsFromCenter);                         
      const scale = (C.SCALE_EDGE + centerness * (C.SCALE_CENTER - C.SCALE_EDGE)) * falloff;        
      const brightness = C.BRIGHTNESS_MIN + centerness ** C.BRIGHTNESS_POWER * (C.BRIGHTNESS_MAX - C.BRIGHTNESS_MIN); 

      // Per-item intro.
      const introT = revealStart < 0 ? 0 : Math.min(1, Math.max(0, now - revealStart - item.introDelay) / C.INTRO_DURATION_MS); 
      const intro = C.easeOutCubic(introT);                          
      const introY = (1 - intro) * C.INTRO_TRAVEL_PX;                
      const introScale = C.INTRO_SCALE_START + intro * (1 - C.INTRO_SCALE_START); 

      const swayPhase = index * spacing + position;                  
      const swayDeg = Math.sin((swayPhase / swayPeriod) * Math.PI * 2) * C.SWAY_AMPLITUDE_DEG; // _a
      const jitterY = C.Y_JITTER[index % C.Y_JITTER.length] * itemH; 
      const along = warpedX - vw / 2;                                
      const down = jitterY + introY;                                 
      const screenX = trackCx + along * cos - down * sin;            
      const screenY = trackCy + along * sin + down * cos;            

      // Spring targets.
      let turnTarget = motionOK ? -clamp(velocity / C.VELOCITY_NORM, -1, 1) * C.TURN_FROM_VELOCITY_DEG : 0; // wt
      let leanTarget = velocityLean; 
      let liftTarget = 0;            
      let pullXTarget = 0;           
      let pullYTarget = 0;           

      if (pointerInfluence > 0) {
        const dx = px - screenX;           
        const dy = py - screenY;           
        const alongTrack = dx * cos + dy * sin;   
        const acrossTrack = -dx * sin + dy * cos; 
        const radius = itemW * C.POINTER_RADIUS_FACTOR; 
        const gauss = Math.exp(-((alongTrack * alongTrack + acrossTrack * acrossTrack) / (radius * radius)));
        const dirAlong = Math.tanh(alongTrack / radius);          
        const dirAcross = Math.tanh(acrossTrack / (itemH * 0.8)); 
        const weight = pointerInfluence * (C.POINTER_BASE_INFLUENCE + (1 - C.POINTER_BASE_INFLUENCE) * gauss); 
        const sizeRatio = scale / C.SCALE_CENTER;                 
        const parAlong = (parallaxX * cos + parallaxY * sin) * C.PARALLAX_PULL * sizeRatio;   
        const parAcross = (-parallaxX * sin + parallaxY * cos) * C.PARALLAX_PULL * sizeRatio; 
        turnTarget += dirAlong * C.POINTER_TURN_DEG * weight;
        leanTarget += dirAlong * C.POINTER_LEAN_DEG * gauss * pointerInfluence;
        liftTarget = C.POINTER_LIFT * gauss * pointerInfluence;
        pullXTarget = dirAlong * C.POINTER_PULL_PX * gauss * pointerInfluence + parAlong;
        pullYTarget = dirAcross * C.POINTER_PULL_PX * gauss * pointerInfluence + parAcross;
      }

      const stiffness = C.SPRING_STIFFNESS * (1 - C.SPRING_STIFFNESS_JITTER / 2 + C.SPRING_STIFFNESS_JITTER * ((index * C.GOLDEN) % 1)); 
      stepSpring(item.turn, turnTarget, stiffness, dt, C.SPRING_DAMPING);
      stepSpring(item.lean, leanTarget, stiffness, dt, C.SPRING_DAMPING);
      stepSpring(item.lift, liftTarget, stiffness, dt, C.SPRING_DAMPING);
      stepSpring(item.pullX, pullXTarget, stiffness, dt, C.SPRING_DAMPING);
      stepSpring(item.pullY, pullYTarget, stiffness, dt, C.SPRING_DAMPING);

      const tx = warpedX - itemW / 2 + item.pullX.value;   
      const ty = jitterY + introY + item.pullY.value;      
      const finalScale = scale * introScale * velocityScale * (1 + item.lift.value); 
      item.element.style.transform = `translate(${tx}px, ${ty}px) rotate(${swayDeg + item.lean.value}deg) scale(${finalScale})`;
      item.element.style.opacity = `${intro}`;

      const blurMax = isNarrow ? C.BLUR_MAX_MOBILE : C.BLUR_MAX_DESKTOP;
      const blur = Math.min(blurMax, slotsFromCenter * slotsFromCenter * C.BLUR_DISTANCE_COEF) + velocityBlur; 
      item.element.style.filter = `brightness(${brightness}) blur(${blur.toFixed(2)}px)`;

      // ---- Hover spin 
      let spin = 0; 
      if (!settled || !item.isPointerOver) item.hoverDwellStart = -1;
      else if (item.hoverDwellStart < 0) item.hoverDwellStart = now;
      const enteredAfterMotion = item.pointerEnterTime > lastActive; 
      if (
        hoverCapable && item.isPointerOver && item.hoverQueued && item.cycleStart < 0 &&
        item.hoverDwellStart >= 0 && (enteredAfterMotion || now - item.hoverDwellStart >= C.HOVER_DWELL_MS)
      ) {
        item.cycleStart = now;
        item.hoverQueued = false;
      }
      if (hoverCapable && item.cycleStart >= 0) {
        const elapsed = (now - item.cycleStart) / 1000;
        if (elapsed >= C.SPIN_DURATION_S) item.cycleStart = -1;
        else spin = C.easeInOutQuint(elapsed / C.SPIN_DURATION_S);
      } else if (!hoverCapable) {
        item.cycleStart = -1;
        item.hoverQueued = false;
        item.isPointerOver = false;
      }
      if (item.cycleStart >= 0) item.element.dataset.spinElapsed = ((now - item.cycleStart) / 1000).toFixed(3);
      else if (item.element.dataset.spinElapsed) delete item.element.dataset.spinElapsed;

      // ---- WebGL label draw (only when visible and the offset changed) 
      const introSpin = intro * C.INTRO_SPIN_TURNS;                                  
      const turnQuantized = Math.round(item.turn.value / 360 / C.TURN_QUANTUM) * C.TURN_QUANTUM; 
      const offset = config.FRONT_ROT / 360 - spin - introSpin - turnQuantized;       
      const onScreen = xLeft + itemW > 0 && xLeft - itemW < vw;                       
      if (renderer && item.jar && item.labelReady && (item.needsRender || (onScreen && item.renderedOffset !== offset))) {
        renderer.render(item.jar, offset);
        renderer.blit(item.ctx);
        item.renderedOffset = offset;
        item.needsRender = false;
      }
    });

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return {
    /** p: 0..1 scroll progress through the hero. */
    setScroll(p) { state.scrollProgress = clamp(p, 0, 1); },
    destroy() {
      alive = false;
      disposed = true;
      window.clearTimeout(labelTimeout);
      window.clearTimeout(labelStartTimeout);
      window.clearTimeout(revealFallbackTimeout);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      detachInteraction();
      items.forEach((item) => {
        item.teardown();
        item.jar?.dispose();
      });
      renderer?.dispose();
      renderer = null;
    },
  };
}
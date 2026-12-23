// JarSlider.jsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { initJarSlider } from './core/initJarSlider';
import './tokens.css';
import './JarSlider.css';

const EAGER_ITEMS = 5; 
const LABEL_DELAY_MS = 1000; 
export default function JarSlider({
  title = '',
  brand = '',                 // big background wordmark
  intro = '',                 // short line above the jars
  prompt = '',
  cta = null,                 // { href, label, target }
  items = [],                 // [{ id, jar, label, alt, width, height, link, target }]
  shapeImage = null,          // { url, width, height }  (original: back-slider-home.svg)
  badgeImage = null,          // { url, width, height }  (original: circle-text-<locale>.svg)
  labelDelayMs = LABEL_DELAY_MS,
  loop = false, // true: hero is one screen and the vertical wheel spins the jars endlessly
}) {
  const heroRef = useRef(null);   // tall scroll track (sticky hero lives inside)
  const rootRef = useRef(null);
  const instanceRef = useRef(null);
  const [ready, setReady] = useState(false);       // data-jar-slider-ready
  const [promptReady, setPromptReady] = useState(false);

  const itemsKey = useMemo(
    () => items.map((o) => `${o.id}|${o.jar}|${o.label}|${o.link || ''}`).join('~'),
    [items],
  );

  // Scroll progress 0..1 through the hero -> camera/jar movement, then fade into the next section.
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => instanceRef.current?.setScroll(v));
  const fade = useTransform(scrollYProgress, [0.82, 1], [1, 1]); // hero is the last thing on Home: stay visible
  const lift = useTransform(scrollYProgress, [0.82, 1], [0, 0]);
  const brandY = useTransform(scrollYProgress, [0, 1], [0, 140]);

  // Preload label textures: high priority for the first EAGER_ITEMS.
  useEffect(() => {
    items.forEach((o, i) => {
      if (!o.label) return;
      const img = new Image();
      img.decoding = 'async';
      img.setAttribute('fetchpriority', i < EAGER_ITEMS ? 'high' : 'low');
      img.src = o.label;
    });
  }, [itemsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  
  useEffect(() => {
    // intentional: flips after mount so the prompt's CSS fade-in transition runs
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPromptReady(true);
    const instance = rootRef.current ? initJarSlider(rootRef.current, { labelDelayMs, verticalWheel: loop }) : null;
    instanceRef.current = instance;
    instance?.setScroll(scrollYProgress.get());
    setReady(!!instance);
    return () => {
      setReady(false);
      instanceRef.current = null;
      instance?.destroy();
    };
  }, [itemsKey, labelDelayMs, loop]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={heroRef} className={loop ? 'jar-hero jar-hero--loop' : 'jar-hero'}>
    <motion.div className="jar-hero__sticky" style={{ opacity: fade, y: lift }}>
    <section
      ref={rootRef}
      className="jar-slider"
      data-jar-slider=""
      data-jar-slider-ready={ready ? 'true' : 'false'}
    >
      {title && <h1 className="visually-hidden">{title}</h1>}

      {/* layer 2: typography */}
      {(brand || intro) && (
        <div className="jar-slider__type" aria-hidden="true">
          {intro && <p className="jar-slider__intro">{intro}</p>}
          {brand && <motion.div className="jar-slider__brand" style={{ y: brandY }}>{brand}</motion.div>}
        </div>
      )}

      <div className="jar-slider__shape-layer" aria-hidden="true">
        {shapeImage && (
          <img className="jar-slider__shape-image" src={shapeImage.url} width={shapeImage.width}
               height={shapeImage.height} alt="" decoding="async" />
        )}
        {badgeImage && (
          <div className="jar-slider__badge jar-slider__badge--artwork">
            <img className="jar-slider__badge-artwork" src={badgeImage.url} width={badgeImage.width}
                 height={badgeImage.height} alt="" decoding="async" />
          </div>
        )}
      </div>

      {(cta || prompt) && (
        <div className="jar-slider__overlay">
          {cta && (
            <a className="jar-slider__cta" href={cta.href} target={cta.target || undefined}
               rel={cta.target === '_blank' ? 'noreferrer' : undefined}>
              {cta.label}
            </a>
          )}
          {prompt && <p className={`jar-slider__prompt${promptReady ? ' is-ready' : ''}`}>{prompt}</p>}
        </div>
      )}

      <div className="jar-slider__wrapper" data-jar-slider-wrap="">
        <div className="jar-slider__marquee">
          <div className="jar-slider__track" data-jar-slider-track="">
            {items.map((item, i) => {
              const Tag = item.link ? 'a' : 'div';
              const linkProps = item.link
                ? {
                    href: item.link,
                    target: item.target || undefined,
                    rel: item.target === '_blank' ? 'noreferrer' : undefined,
                    'aria-label': item.alt,
                  }
                : {};
              return (
                <Tag key={item.id} className="jar-slider__item" {...linkProps}
                     data-jar-slider-item="" data-jar={item.jar} data-label={item.label}>
                  <img className="jar-slider__base" src={item.jar}
                       sizes="(max-width: 768px) 150px, 300px" alt={item.alt}
                       width={item.width} height={item.height}
                       loading={i < EAGER_ITEMS ? 'eager' : 'lazy'}
                       fetchPriority={i < EAGER_ITEMS ? undefined : 'low'} decoding="async" />
                  <canvas className="jar-slider__label" aria-hidden="true" />
                </Tag>
              );
            })}
          </div>
        </div>
      </div>
    </section>
    </motion.div>
    </div>
  );
}
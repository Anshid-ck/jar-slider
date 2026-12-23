// layout.js
import { JAR_ASPECT, ITEM_SIZE_MULT } from './constants.js';

export function measureLayout(root, track, count) {
  const vw = window.innerWidth;                     
  const vh = window.innerHeight;                    
  const isMobile = vw <= 480;                       
  const isTablet = !isMobile && vw <= 1024;         

  const slotBase = vw / (isMobile || isTablet ? 3 : 4);                         
  const spacing = slotBase * (isMobile ? 1.15 : isTablet ? 1.265 : 0.92);       
  let itemW = slotBase * (isMobile ? 0.73 : isTablet ? 0.7875 : 0.5358) * ITEM_SIZE_MULT;
  let itemH = itemW * JAR_ASPECT;                                                 
  const maxH = vh * 0.72;                                                         
  if (itemH > maxH) {
    itemH = maxH;
    itemW = itemH / JAR_ASPECT;
  }
  const loopLength = count * spacing;               
  const swayPeriod = 3 * spacing;                   
  const wrapMargin = itemW * 2;                     
  const marqueeH = Math.min(itemH * 1.35, vh * 0.95); 

  root.style.setProperty('--jar-item-w', `${itemW}px`);
  root.style.setProperty('--jar-item-h', `${itemH}px`);
  root.style.setProperty('--jar-marquee-h', `${marqueeH}px`);

  const rootRect = root.getBoundingClientRect();    
  const trackRect = track.getBoundingClientRect();  
  const trackCx = trackRect.left + trackRect.width / 2 - rootRect.left; 
  const trackCy = trackRect.top + trackRect.height / 2 - rootRect.top;  
  const angle =
    ((Number.parseFloat(getComputedStyle(root).getPropertyValue('--jar-marquee-angle')) || 0) * Math.PI) / 180; 

  return {
    isMobile,
    isTablet,
    spacing,
    itemW,
    itemH,
    loopLength,
    swayPeriod,
    wrapMargin,
    marqueeH,
    trackCx,
    trackCy,
    cos: Math.cos(angle), 
    sin: Math.sin(angle), 
  };
}


export function wrappedX(index, offset, layout) {
  let c = (index * layout.spacing + layout.itemW / 2 + offset + layout.wrapMargin) % layout.loopLength;
  if (c < 0) c += layout.loopLength;
  return c - layout.wrapMargin;
}

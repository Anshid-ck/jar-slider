//constants.js
// ---- Jar / label geometry
// The supplied Pistachio-jar.png is 1110 × 1417 px.
// JAR_ASPECT is height / width, matching the source jar image.
export const JAR_ASPECT = 1417 / 1110;       
export const ITEM_SIZE_MULT = 1.15;         

// Per-item vertical offsets, as a fraction of item height.   
export const Y_JITTER = [-0.053, 0.043, -0.024, 0.057, -0.048, 0.029, -0.038, 0.053];

// Sway: rotation (deg) = sin(phase) * amplitude.             
export const SWAY_AMPLITUDE_DEG = 18;

// ---- Scale / brightness / depth
export const SCALE_EDGE = 0.55;            
export const SCALE_CENTER = 1.35;          
export const DISTANCE_FALLOFF = 0.1;        
export const BRIGHTNESS_MIN = 0.7;          
export const BRIGHTNESS_MAX = 1.1;          
export const BRIGHTNESS_POWER = 1;          
export const BLUR_MAX_DESKTOP = 4;          
export const BLUR_MAX_MOBILE = 2;          
export const BLUR_DISTANCE_COEF = 1;       

// ---- Track warp (tanh compression toward the edges) 
export const WARP_STRENGTH = 0.55;          
export const WARP_WIDTH = 0.16;             

// ---- Scroll smoothing / input 
export const SMOOTH_RATE_IDLE = 2.3;        
export const SMOOTH_RATE_DRAG = 11;         
export const WHEEL_MULT = 1.15;             
export const DRAG_MULT = 1.5;               
export const RELEASE_MOMENTUM_MULT = 190;   
export const RELEASE_VELOCITY_MAX = 3.5;    
export const DRAG_THRESHOLD_PX = 6;         
export const MAX_FRAME_DT = 1 / 30;         
export const VELOCITY_NORM = 2400;          

// ---- Velocity-driven effects
export const VELOCITY_ACTIVE = 6;           
export const LEAN_FROM_VELOCITY_DEG = 6;   
export const SCALE_SHRINK_FROM_VELOCITY = 0.05; 
export const BLUR_FROM_VELOCITY_DESKTOP = 3.2;  
export const BLUR_FROM_VELOCITY_MOBILE = 1.6;  
export const TURN_FROM_VELOCITY_DEG = 38;   //  (label spin while scrolling; skipped when prefers-reduced-motion)

// ---- Page scroll -> jars: how many jar slots the track travels over the whole hero scroll
export const SCROLL_TRAVEL_SLOTS = 4;

// ---- Badge rotation per px of scroll 
export const BADGE_ROT_DESKTOP = -0.012;   
export const BADGE_ROT_MOBILE = -0.03;      

// ---- Per-item springs 
export const SPRING_STIFFNESS = 70;         
export const SPRING_DAMPING = 9;            
export const SPRING_STIFFNESS_JITTER = 0.3; 
export const GOLDEN = 0.618034;             
export const TURN_QUANTUM = 1 / 2000;       

// ---- Pointer (desktop hover) interaction 
export const POINTER_TURN_DEG = 30;         
export const POINTER_BASE_INFLUENCE = 0.3;  
export const POINTER_LEAN_DEG = 5;          
export const POINTER_LIFT = 0.05;           
export const POINTER_RADIUS_FACTOR = 1.6;   
export const POINTER_PULL_PX = 16;          
export const PARALLAX_PULL = 26;            

// ---- Hover spin 
export const SPIN_DURATION_S = 2;           
export const HOVER_SPEED_FACTOR = 1.4;      
export const HOVER_DWELL_MS = 260;          

export const easeInOutQuint = (t) => (t < 0.5 ? 16 * t * t * t * t * t : 1 - (-2 * t + 2) ** 5 / 2);

// ---- Intro 
export const INTRO_DURATION_MS = 1150;      
export const INTRO_STAGGER_MS = 0;          
export const INTRO_TRAVEL_PX = 56;          
export const INTRO_SCALE_START = 0.9;       
export const INTRO_SPIN_TURNS = 1;          
export const SHAPE_INTRO_DELAY_MS = 0;      
export const BADGE_INTRO_DELAY_MS = 0;      
export const BADGE_INTRO_ROTATION_DEG = -18;
export const easeOutCubic = (t) => 1 - (1 - t) ** 3;

// ---- Label loading 
export const LABEL_DELAY_MS = 1000;        
export const LABEL_VISIBLE_TIMEOUT_MS = 4000;   
export const REVEAL_FALLBACK_EXTRA_MS = 6000;   

// ---- Cylinder / lighting 
export const LABEL_CONFIG = {
  CYL_TOP: 0.325,
  CYL_BOT: 0.815,
  CYL_WIDTH: 0.68,
  CYL_CURV: 3,
  GAP_LABEL: 0.09,
  FRONT_ROT: 182,
  LIGHT_INT: 0.58,
  LIGHT_AMB: 0.89,
  LIGHT_X: -1,
};
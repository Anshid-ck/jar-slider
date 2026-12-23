// math.js
export const createSpring = () => ({ value: 0, velocity: 0 });


export function stepSpring(spring, target, stiffness, dt, damping) {
  spring.velocity += ((target - spring.value) * stiffness - spring.velocity * damping) * dt;
  spring.value += spring.velocity * dt;
  if (Math.abs(spring.velocity) < 0.001 && Math.abs(target - spring.value) < 0.001) {
    spring.value = target;
    spring.velocity = 0;
  }
}


export const pickPixelRatio = (width, height, scale = 1, count = 1) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const pixels = width * scale * height * scale * count;
  return pixels ? Math.max(1, Math.min(dpr, Math.sqrt(12e6 / pixels))) : dpr;
};

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

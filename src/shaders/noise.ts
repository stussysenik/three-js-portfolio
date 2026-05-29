import { float, vec2, Fn, floor, fract, dot, mix, sin } from 'three/tsl';

/** Simple hash for pseudo-random (TSL) */
export const hash21 = Fn(([p_immutable]: [any]) => {
  const p = vec2(p_immutable);
  const n = dot(p, vec2(127.1, 311.7));
  return fract(sin(n).mul(43758.5453));
});

/** 2D value noise (TSL) */
export const valueNoise2D = Fn(([p_immutable]: [any]) => {
  const p = vec2(p_immutable);
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));

  const a = hash21(i);
  const b = hash21(i.add(vec2(1.0, 0.0)));
  const c = hash21(i.add(vec2(0.0, 1.0)));
  const d = hash21(i.add(vec2(1.0, 1.0)));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
});

/** FBM (Fractal Brownian Motion) 2D — 5 octaves (TSL) */
export const fbm2D = Fn(([p_immutable]: [any]) => {
  const p = vec2(p_immutable);

  const n0 = valueNoise2D(p).mul(0.5);
  const n1 = valueNoise2D(p.mul(2.0)).mul(0.25);
  const n2 = valueNoise2D(p.mul(4.0)).mul(0.125);
  const n3 = valueNoise2D(p.mul(8.0)).mul(0.0625);
  const n4 = valueNoise2D(p.mul(16.0)).mul(0.03125);

  return n0.add(n1).add(n2).add(n3).add(n4);
});

// @ts-nocheck — TSL types are overly strict for max/min swizzle which works at runtime
import { float, vec2, vec3, Fn, abs, max, min, length } from 'three/tsl';

/** Sphere SDF */
export const sdSphere = Fn(([p, r]: [any, any]) => {
  return length(p).sub(r);
});

/** Box SDF */
export const sdBox = Fn(([p, b]: [any, any]) => {
  const q = abs(p).sub(b);
  const qMax = max(q.x, max(q.y, q.z));
  return length(max(q, 0.0)).add(min(qMax, 0.0));
});

/** Torus SDF */
export const sdTorus = Fn(([p, t]: [any, any]) => {
  const qx = length(vec2(p.x, p.z)).sub(t.x);
  return length(vec2(qx, p.y)).sub(t.y);
});

/** Smooth union of two SDFs */
export const opSmoothUnion = Fn(([d1, d2, k]: [any, any, any]) => {
  const h = max(k.sub(abs(d1.sub(d2))), 0.0).div(k);
  return min(d1, d2).sub(h.mul(h).mul(k).mul(0.25));
});

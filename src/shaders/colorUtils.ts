// @ts-nocheck — TSL types are overly strict for cos(vec3) which works at runtime
import { float, vec3, Fn, clamp, min, fract, cos } from 'three/tsl';

/** HSL to RGB conversion (TSL) */
export const hsl2rgb = Fn(([h, s, l]: [any, any, any]) => {
  const a = s.mul(min(l, float(1.0).sub(l)));
  const f = Fn(([n]: [any]) => {
    const k = fract(n.div(12.0).add(h));
    return l.sub(a.mul(clamp(min(k, float(4.0).sub(k)).sub(1.0), -1.0, 1.0)));
  });
  return vec3(f(float(0.0)), f(float(8.0)), f(float(4.0)));
});

/** Palette function: cosine gradient (TSL) */
export const cosinePalette = Fn(
  ([t, a, b, c, d]: [any, any, any, any, any]) => {
    return a.add(b.mul(vec3(
      cos(float(6.28318).mul(c.x.mul(t).add(d.x))),
      cos(float(6.28318).mul(c.y.mul(t).add(d.y))),
      cos(float(6.28318).mul(c.z.mul(t).add(d.z)))
    )));
  }
);

import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import {
  Fn, float, vec2, vec3, vec4, uv, time,
  sin, cos, abs, fract, floor, dot, mix, length, clamp,
  uniform
} from 'three/tsl';

export default class TSLShaderArt extends DemoBase {
  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x000000);
    this.camera.position.set(0, 0, 1);
    this.camera.lookAt(0, 0, 0);

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });

    // Procedural shader art via TSL
    mat.colorNode = Fn(() => {
      const p = uv().sub(0.5).mul(4.0);
      const t = time.mul(0.3);

      // Domain warping
      const q = vec2(
        sin(p.x.mul(1.5).add(t)).add(cos(p.y.mul(1.3).sub(t.mul(0.7)))),
        cos(p.x.mul(1.1).sub(t.mul(0.5))).add(sin(p.y.mul(1.7).add(t.mul(0.3))))
      );

      const r = vec2(
        sin(q.x.mul(2.0).add(t.mul(0.4))).add(cos(q.y.mul(1.8))),
        cos(q.x.mul(1.6).sub(t.mul(0.2))).add(sin(q.y.mul(2.2).add(t)))
      );

      const d = length(r).mul(0.5);

      // Color palette
      const c1 = vec3(0.2, 0.7, 0.9);  // teal
      const c2 = vec3(0.8, 0.2, 0.5);  // magenta
      const c3 = vec3(0.1, 0.3, 0.8);  // deep blue
      const c4 = vec3(0.9, 0.6, 0.1);  // orange

      const blend1 = mix(c1, c2, sin(d.mul(3.14)).mul(0.5).add(0.5));
      const blend2 = mix(c3, c4, cos(d.mul(2.0).add(t)).mul(0.5).add(0.5));
      const finalColor = mix(blend1, blend2, sin(length(q).add(t.mul(0.2))).mul(0.5).add(0.5));

      return vec4(finalColor, 1.0);
    })();

    const mesh = new THREE.Mesh(geo, mat);
    this.scene.add(mesh);
  }

  update(delta: number, elapsed: number): void {
    // TSL time drives animation automatically
  }
}

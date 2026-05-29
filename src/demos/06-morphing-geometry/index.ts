import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import {
  Fn, float, vec3, vec4, sin, cos, time,
  positionLocal, normalLocal, mix, abs, length,
  normalize, dot, uniform
} from 'three/tsl';

export default class MorphingGeometry extends DemoBase {
  private mesh!: THREE.Mesh;

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x060612);
    this.camera.position.set(0, 0, 5);
    this.camera.lookAt(0, 0, 0);

    const geo = new THREE.IcosahedronGeometry(1.5, 64);
    const mat = new THREE.MeshStandardNodeMaterial({
      roughness: 0.15,
      metalness: 0.95,
    });

    // Morph position between sphere and spiky shapes
    mat.positionNode = Fn(() => {
      const pos = positionLocal.toVar();
      const n = normalize(pos);
      const t = time.mul(0.4);

      // Shape 1: spiky
      const spikes = sin(n.x.mul(8.0).add(t)).mul(sin(n.y.mul(8.0).add(t.mul(1.3)))).mul(sin(n.z.mul(8.0).sub(t.mul(0.7)))).mul(0.3);

      // Shape 2: twisted torus-ish
      const twist = sin(pos.y.mul(3.0).add(t.mul(2.0))).mul(0.2);

      // Blend factor
      const blend = sin(t.mul(0.5)).mul(0.5).add(0.5);

      const displacement = mix(spikes, twist, blend);
      const len = length(pos);

      return n.mul(len.add(displacement));
    })();

    // Iridescent color based on normal and view angle
    mat.colorNode = Fn(() => {
      const n = normalLocal;
      const t = time.mul(0.2);

      const r = sin(n.x.mul(3.0).add(t)).mul(0.5).add(0.5);
      const g = sin(n.y.mul(3.0).add(t.mul(1.3)).add(2.094)).mul(0.5).add(0.5);
      const b = sin(n.z.mul(3.0).add(t.mul(0.7)).add(4.189)).mul(0.5).add(0.5);

      return vec4(r, g, b, 1.0);
    })();

    this.mesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.mesh);

    // Lights
    const light1 = new THREE.DirectionalLight(0xffffff, 1.5);
    light1.position.set(5, 5, 5);
    this.scene.add(light1);

    const light2 = new THREE.DirectionalLight(0x8844ff, 0.8);
    light2.position.set(-5, -3, -5);
    this.scene.add(light2);

    this.scene.add(new THREE.AmbientLight(0x303050, 0.4));
  }

  update(delta: number, elapsed: number): void {
    this.mesh.rotation.y = elapsed * 0.15;
    this.mesh.rotation.x = Math.sin(elapsed * 0.1) * 0.2;

    this.camera.position.x = Math.sin(elapsed * 0.1) * 1.5;
    this.camera.position.y = Math.cos(elapsed * 0.08) * 0.5;
    this.camera.lookAt(0, 0, 0);
  }
}

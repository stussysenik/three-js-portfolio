import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import {
  Fn, float, vec2, vec3, vec4,
  sin, cos, time, positionLocal, normalLocal,
  uniform, mix
} from 'three/tsl';

export default class OceanSimulation extends DemoBase {
  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.camera.position.set(0, 8, 15);
    this.camera.lookAt(0, 0, 0);

    // Sky color gradient
    this.scene.background = new THREE.Color(0x0a1628);

    // Ocean plane with high subdivision
    const oceanGeo = new THREE.PlaneGeometry(40, 40, 200, 200);
    oceanGeo.rotateX(-Math.PI / 2);

    const oceanMat = new THREE.MeshStandardNodeMaterial({
      color: 0x0066aa,
      roughness: 0.1,
      metalness: 0.8,
      side: THREE.DoubleSide,
    });

    // TSL vertex displacement for waves
    oceanMat.positionNode = Fn(() => {
      const pos = positionLocal.toVar();
      const t = time.mul(0.8);

      // Wave 1
      const w1 = sin(pos.x.mul(0.4).add(t)).mul(cos(pos.z.mul(0.3).add(t.mul(0.7)))).mul(0.8);
      // Wave 2
      const w2 = sin(pos.x.mul(0.8).sub(t.mul(1.2))).mul(cos(pos.z.mul(0.6).add(t.mul(0.4)))).mul(0.4);
      // Wave 3
      const w3 = sin(pos.x.mul(1.5).add(pos.z.mul(1.2)).add(t.mul(1.5))).mul(0.2);

      const displacement = w1.add(w2).add(w3);

      return vec3(pos.x, pos.y.add(displacement), pos.z);
    })();

    // TSL color node: deeper = darker
    oceanMat.colorNode = Fn(() => {
      const pos = positionLocal;
      const t = time.mul(0.3);
      const wave = sin(pos.x.mul(0.5).add(t)).mul(0.5).add(0.5);
      const deepColor = vec3(0.0, 0.15, 0.35);
      const shallowColor = vec3(0.1, 0.5, 0.7);
      const foamColor = vec3(0.7, 0.85, 0.9);

      const base = mix(deepColor, shallowColor, wave);
      const foam = mix(base, foamColor, sin(pos.x.mul(3.0).add(pos.z.mul(2.5)).add(t.mul(2.0))).mul(0.5).add(0.5).pow(3.0));
      return vec4(foam, 1.0);
    })();

    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    this.scene.add(oceanMesh);

    // Lighting
    const sun = new THREE.DirectionalLight(0xffeedd, 1.5);
    sun.position.set(10, 15, 5);
    this.scene.add(sun);

    this.scene.add(new THREE.AmbientLight(0x203050, 0.5));

    // Sun disc
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      new THREE.MeshBasicNodeMaterial({ color: 0xffdd88 })
    );
    sunDisc.position.set(30, 20, -20);
    this.scene.add(sunDisc);
  }

  update(delta: number, elapsed: number): void {
    // Gentle camera movement
    this.camera.position.x = Math.sin(elapsed * 0.05) * 5;
    this.camera.position.z = 15 + Math.cos(elapsed * 0.04) * 3;
    this.camera.position.y = 8 + Math.sin(elapsed * 0.08) * 1;
    this.camera.lookAt(0, -1, 0);
  }
}

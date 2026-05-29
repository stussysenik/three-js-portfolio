import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import {
  Fn, float, vec4, instanceIndex, sin, cos, mix, color
} from 'three/tsl';

const PARTICLE_COUNT = 100000;
const MOBILE_PARTICLE_COUNT = 25000;

export default class ParticleGalaxy extends DemoBase {
  private particles!: THREE.InstancedMesh;
  private count: number;
  private basePositions!: Float32Array;
  private dummy = new THREE.Object3D();

  constructor(renderer: Renderer) {
    super(renderer);
    this.count = window.innerWidth < 768 ? MOBILE_PARTICLE_COUNT : PARTICLE_COUNT;
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x020208);
    this.camera.position.set(0, 15, 25);
    this.camera.lookAt(0, 0, 0);

    const geo = new THREE.PlaneGeometry(0.06, 0.06);
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Color per instance
    mat.colorNode = Fn(() => {
      const t = float(instanceIndex).div(float(this.count));
      const r = sin(t.mul(3.14).add(0.0)).mul(0.5).add(0.5);
      const g = sin(t.mul(3.14).add(2.0)).mul(0.5).add(0.5);
      const b = sin(t.mul(3.14).add(4.0)).mul(0.5).add(0.5);
      return vec4(r.mul(0.3), g.mul(0.8), b.mul(1.0), float(0.7).sub(t.mul(0.5)));
    })();

    this.particles = new THREE.InstancedMesh(geo, mat, this.count);
    this.basePositions = new Float32Array(this.count * 3);

    // Initialize galaxy spiral
    for (let i = 0; i < this.count; i++) {
      const t = i / this.count;
      const arms = 3;
      const arm = Math.floor(Math.random() * arms);
      const armAngle = (arm / arms) * Math.PI * 2;

      const dist = Math.pow(t, 0.5) * 20;
      const spinAngle = dist * 0.8 + armAngle;
      const scatter = (1 - t * 0.5) * 1.5;

      const x = Math.cos(spinAngle) * dist + (Math.random() - 0.5) * scatter;
      const y = (Math.random() - 0.5) * scatter * 0.3;
      const z = Math.sin(spinAngle) * dist + (Math.random() - 0.5) * scatter;

      this.basePositions[i * 3] = x;
      this.basePositions[i * 3 + 1] = y;
      this.basePositions[i * 3 + 2] = z;

      this.dummy.position.set(x, y, z);
      this.dummy.scale.setScalar(0.3 + Math.random() * 1.2);
      this.dummy.updateMatrix();
      this.particles.setMatrixAt(i, this.dummy.matrix);
    }

    this.particles.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particles);

    // Core glow
    const coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending
    });
    coreMat.colorNode = vec4(0.4, 0.9, 1.0, 0.15);
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 16), coreMat);
    this.scene.add(coreSphere);
  }

  update(delta: number, elapsed: number): void {
    // Rotate galaxy
    this.particles.rotation.y = elapsed * 0.05;

    // Orbit camera
    const camAngle = elapsed * 0.1;
    const camR = 30;
    this.camera.position.set(
      Math.cos(camAngle) * camR,
      12 + Math.sin(elapsed * 0.15) * 3,
      Math.sin(camAngle) * camR
    );
    this.camera.lookAt(0, 0, 0);
  }
}

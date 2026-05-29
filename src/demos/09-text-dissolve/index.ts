import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import { Fn, vec4, float, instanceIndex, sin, cos, time, mix } from 'three/tsl';

export default class TextDissolve extends DemoBase {
  private particles!: THREE.InstancedMesh;
  private particleData: { x: number; y: number; z: number; origX: number; origY: number }[] = [];
  private dummy = new THREE.Object3D();
  private dissolveAmount = 0;
  private dissolveDir = 1;

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x050508);
    this.camera.position.set(0, 0, 12);
    this.camera.lookAt(0, 0, 0);

    // Generate text bitmap on a canvas
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 512;
    textCanvas.height = 128;
    const ctx = textCanvas.getContext('2d')!;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 80px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WebGPU', 256, 64);

    // Sample pixels to create particle positions
    const imageData = ctx.getImageData(0, 0, 512, 128);
    const positions: { x: number; y: number }[] = [];

    const step = 2; // Sample every 2 pixels
    for (let y = 0; y < 128; y += step) {
      for (let x = 0; x < 512; x += step) {
        const idx = (y * 512 + x) * 4;
        if (imageData.data[idx] > 128) {
          positions.push({
            x: (x - 256) * 0.02,
            y: (64 - y) * 0.02,
          });
        }
      }
    }

    const count = positions.length;

    const geo = new THREE.PlaneGeometry(0.04, 0.04);
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    mat.colorNode = Fn(() => {
      const t = float(instanceIndex).div(float(count));
      const pulse = sin(time.mul(2.0).add(t.mul(10.0))).mul(0.3).add(0.7);
      return vec4(
        mix(float(0.4), float(1.0), t).mul(pulse),
        mix(float(1.0), float(0.5), t).mul(pulse),
        mix(float(0.9), float(0.3), t).mul(pulse),
        pulse.mul(0.9)
      );
    })();

    this.particles = new THREE.InstancedMesh(geo, mat, count);

    for (let i = 0; i < count; i++) {
      const p = positions[i];
      this.particleData.push({
        x: p.x,
        y: p.y,
        z: 0,
        origX: p.x,
        origY: p.y,
      });

      this.dummy.position.set(p.x, p.y, 0);
      this.dummy.updateMatrix();
      this.particles.setMatrixAt(i, this.dummy.matrix);
    }

    this.particles.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particles);
  }

  update(delta: number, elapsed: number): void {
    // Oscillate dissolve
    this.dissolveAmount += delta * 0.3 * this.dissolveDir;
    if (this.dissolveAmount > 1) { this.dissolveAmount = 1; this.dissolveDir = -1; }
    if (this.dissolveAmount < 0) { this.dissolveAmount = 0; this.dissolveDir = 1; }

    const d = this.dissolveAmount;

    for (let i = 0; i < this.particleData.length; i++) {
      const p = this.particleData[i];

      // Vortex dissolve
      const angle = (i / this.particleData.length) * Math.PI * 4 + elapsed * 0.5;
      const radius = d * (2 + Math.sin(i * 0.01) * 3);

      p.x = p.origX * (1 - d) + Math.cos(angle) * radius * d;
      p.y = p.origY * (1 - d) + Math.sin(angle) * radius * d;
      p.z = Math.sin(angle * 0.5 + i * 0.02) * d * 3;

      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.scale.setScalar(1 + d * 0.5);
      this.dummy.updateMatrix();
      this.particles.setMatrixAt(i, this.dummy.matrix);
    }

    this.particles.instanceMatrix.needsUpdate = true;

    // Camera
    this.camera.position.z = 12 + d * 3;
    this.camera.position.x = Math.sin(elapsed * 0.1) * d * 3;
  }
}

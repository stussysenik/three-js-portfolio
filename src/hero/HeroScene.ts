import * as THREE from 'three/webgpu';
import { DemoBase } from '../demos/DemoBase';
import type { Renderer } from '../core/Renderer';
import type { InputManager } from '../core/InputManager';
import {
  uniform, float, vec3, vec4, color, Fn,
  sin, cos, mix, instanceIndex, hash,
  instancedArray, time, positionLocal
} from 'three/tsl';

export class HeroScene extends DemoBase {
  private input: InputManager;
  private particles!: THREE.InstancedMesh;
  private particleCount = 50000;
  private mouseTarget = new THREE.Vector2(0, 0);
  private mouseSmooth = new THREE.Vector2(0, 0);

  constructor(renderer: Renderer, input: InputManager) {
    super(renderer);
    this.input = input;

    // Reduce particles on mobile
    if (window.innerWidth < 768) {
      this.particleCount = 12000;
    }
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x0a0a0f);

    this.camera.position.set(0, 0, 30);
    this.camera.lookAt(0, 0, 0);

    // Create particle system using instanced mesh
    const geometry = new THREE.PlaneGeometry(0.08, 0.08);
    const material = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Color based on instance position
    material.colorNode = Fn(() => {
      const idx = float(instanceIndex).div(float(this.particleCount));
      const hue = idx.mul(0.3).add(0.45); // teal to blue range
      const r = cos(hue.mul(6.28)).mul(0.5).add(0.5);
      const g = cos(hue.mul(6.28).sub(2.09)).mul(0.5).add(0.5);
      const b = cos(hue.mul(6.28).sub(4.19)).mul(0.5).add(0.5);
      const alpha = float(0.6).sub(idx.mul(0.4));
      return vec4(r.mul(0.4), g.mul(0.9), b.mul(0.85), alpha);
    })();

    this.particles = new THREE.InstancedMesh(geometry, material, this.particleCount);

    // Set initial positions in a spiral
    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.particleCount; i++) {
      const t = i / this.particleCount;
      const angle = t * Math.PI * 20;
      const radius = t * 25 + Math.random() * 2;
      const spiral = angle + (Math.random() - 0.5) * 0.5;

      dummy.position.set(
        Math.cos(spiral) * radius,
        (Math.random() - 0.5) * 4 + Math.sin(angle * 0.5) * 2,
        Math.sin(spiral) * radius
      );
      dummy.scale.setScalar(0.5 + Math.random() * 1.5);
      dummy.updateMatrix();
      this.particles.setMatrixAt(i, dummy.matrix);
    }

    this.particles.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particles);

    // Add ambient glow with point lights
    const light1 = new THREE.PointLight(0x64ffda, 2, 50);
    light1.position.set(10, 5, 10);
    this.scene.add(light1);

    const light2 = new THREE.PointLight(0x4488ff, 1.5, 50);
    light2.position.set(-10, -5, -10);
    this.scene.add(light2);
  }

  update(delta: number, elapsed: number): void {
    // Smooth mouse tracking
    this.mouseTarget.set(this.input.pointer.normalizedX, this.input.pointer.normalizedY);
    this.mouseSmooth.lerp(this.mouseTarget, delta * 2);

    // Rotate the particle system slowly + mouse influence
    this.particles.rotation.y = elapsed * 0.05 + this.mouseSmooth.x * 0.3;
    this.particles.rotation.x = Math.sin(elapsed * 0.03) * 0.1 + this.mouseSmooth.y * 0.15;
    this.particles.rotation.z = Math.sin(elapsed * 0.02) * 0.05;

    // Subtle camera drift
    this.camera.position.x = Math.sin(elapsed * 0.1) * 2 + this.mouseSmooth.x * 3;
    this.camera.position.y = Math.cos(elapsed * 0.08) * 1 + this.mouseSmooth.y * 2;
    this.camera.lookAt(0, 0, 0);
  }

  dispose(): void {
    super.dispose();
  }
}

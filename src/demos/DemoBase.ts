import * as THREE from 'three/webgpu';
import type { Renderer } from '../core/Renderer';

export abstract class DemoBase {
  protected renderer: Renderer;
  protected scene: THREE.Scene;
  protected camera: THREE.PerspectiveCamera;
  protected clock: THREE.Clock;

  constructor(renderer: Renderer) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.clock = new THREE.Clock();
  }

  abstract init(): Promise<void>;
  abstract update(delta: number, elapsed: number): void;

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose(): void {
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    this.scene.clear();
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.Camera {
    return this.camera;
  }
}

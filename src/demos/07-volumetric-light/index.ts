import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import { Fn, vec4, float, sin, cos, abs, time, uv, mix } from 'three/tsl';

export default class VolumetricLight extends DemoBase {
  private lightCones: THREE.Mesh[] = [];
  private objects: THREE.Mesh[] = [];

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x020204);
    this.camera.position.set(0, 6, 12);
    this.camera.lookAt(0, 2, 0);

    // Floor
    const floorMat = new THREE.MeshStandardNodeMaterial({
      color: 0x111118,
      roughness: 0.9,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    // Pillars / occluding geometry
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const r = 4;
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 6, 16),
        new THREE.MeshStandardNodeMaterial({
          color: 0x222233,
          roughness: 0.6,
          metalness: 0.4,
        })
      );
      pillar.position.set(Math.cos(angle) * r, 3, Math.sin(angle) * r);
      this.scene.add(pillar);
      this.objects.push(pillar);
    }

    // Central floating object
    const torusKnotGeo = new THREE.TorusKnotGeometry(0.8, 0.3, 128, 32);
    const torusKnotMat = new THREE.MeshStandardNodeMaterial({
      color: 0x64ffda,
      roughness: 0.1,
      metalness: 0.9,
      emissive: new THREE.Color(0x64ffda),
      emissiveIntensity: 0.3,
    });
    const torusKnot = new THREE.Mesh(torusKnotGeo, torusKnotMat);
    torusKnot.position.set(0, 3, 0);
    this.scene.add(torusKnot);
    this.objects.push(torusKnot);

    // Volumetric light cones (visual approximation of god rays)
    const coneGeo = new THREE.CylinderGeometry(0.1, 3, 10, 32, 1, true);
    const coneMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    coneMat.colorNode = Fn(() => {
      const u = uv();
      const falloff = float(1.0).sub(u.y).pow(2.0);
      const radial = float(1.0).sub(abs(u.x.sub(0.5)).mul(2.0)).pow(1.5);
      const alpha = falloff.mul(radial).mul(0.12);
      const t = time.mul(0.5);
      const flicker = sin(t.mul(3.0).add(u.y.mul(5.0))).mul(0.02).add(1.0);
      return vec4(0.6, 0.85, 1.0, alpha.mul(flicker));
    })();

    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(
        (i - 1) * 3,
        5,
        0
      );
      cone.userData.baseX = cone.position.x;
      this.scene.add(cone);
      this.lightCones.push(cone);
    }

    // Actual spot lights
    for (let i = 0; i < 3; i++) {
      const spot = new THREE.SpotLight(0x8899cc, 5, 20, Math.PI / 8, 0.5, 1);
      spot.position.set((i - 1) * 3, 10, 0);
      spot.target.position.set((i - 1) * 3, 0, 0);
      this.scene.add(spot);
      this.scene.add(spot.target);
    }

    this.scene.add(new THREE.AmbientLight(0x101020, 0.2));
  }

  update(delta: number, elapsed: number): void {
    // Rotate torus knot
    const knot = this.objects[this.objects.length - 1];
    knot.rotation.x = elapsed * 0.3;
    knot.rotation.y = elapsed * 0.4;
    knot.position.y = 3 + Math.sin(elapsed * 0.5) * 0.5;

    // Sway light cones gently
    for (let i = 0; i < this.lightCones.length; i++) {
      const cone = this.lightCones[i];
      cone.rotation.z = Math.sin(elapsed * 0.3 + i) * 0.05;
    }

    // Camera orbit
    const camAngle = elapsed * 0.08;
    this.camera.position.set(
      Math.cos(camAngle) * 12,
      6 + Math.sin(elapsed * 0.12) * 1.5,
      Math.sin(camAngle) * 12
    );
    this.camera.lookAt(0, 2, 0);
  }
}

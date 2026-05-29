import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import { pass } from 'three/tsl';
// @ts-ignore — bloom is in three examples addons
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';

export default class PostProcessing extends DemoBase {
  private postProcessing!: THREE.PostProcessing;
  private spheres: THREE.Mesh[] = [];

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x050510);
    this.camera.position.set(0, 3, 12);
    this.camera.lookAt(0, 0, 0);

    // Create several emissive spheres
    const colors = [0x64ffda, 0xff6488, 0x4488ff, 0xffaa22, 0xaa44ff];

    for (let i = 0; i < 12; i++) {
      const geo = new THREE.SphereGeometry(0.3 + Math.random() * 0.5, 32, 32);
      const col = colors[i % colors.length];
      const mat = new THREE.MeshStandardNodeMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 2,
        roughness: 0.1,
        metalness: 0.9,
      });

      const sphere = new THREE.Mesh(geo, mat);
      const angle = (i / 12) * Math.PI * 2;
      const radius = 3 + Math.random() * 2;
      sphere.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 4,
        Math.sin(angle) * radius
      );
      sphere.userData.angle = angle;
      sphere.userData.radius = radius;
      sphere.userData.speed = 0.2 + Math.random() * 0.3;
      sphere.userData.yOffset = sphere.position.y;

      this.scene.add(sphere);
      this.spheres.push(sphere);
    }

    // Central large sphere
    const centerMat = new THREE.MeshStandardNodeMaterial({
      color: 0x64ffda,
      emissive: new THREE.Color(0x64ffda),
      emissiveIntensity: 1,
      roughness: 0.0,
      metalness: 1.0,
    });
    const centerSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 64, 64),
      centerMat
    );
    this.scene.add(centerSphere);

    // Floor
    const floorMat = new THREE.MeshStandardNodeMaterial({
      color: 0x111122,
      roughness: 0.8,
      metalness: 0.3,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3;
    this.scene.add(floor);

    // Lights
    this.scene.add(new THREE.AmbientLight(0x202040, 0.3));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(5, 10, 5);
    this.scene.add(dirLight);

    // Post-processing with bloom
    this.postProcessing = new THREE.PostProcessing(this.renderer.instance);
    const scenePass = pass(this.scene, this.camera);
    const bloomPass = bloom(scenePass, 0.8, 0.4, 0.85);
    this.postProcessing.outputNode = scenePass.add(bloomPass);
  }

  update(delta: number, elapsed: number): void {
    // Animate spheres
    for (const sphere of this.spheres) {
      const a = sphere.userData.angle + elapsed * sphere.userData.speed;
      const r = sphere.userData.radius;
      sphere.position.x = Math.cos(a) * r;
      sphere.position.z = Math.sin(a) * r;
      sphere.position.y = sphere.userData.yOffset + Math.sin(elapsed * sphere.userData.speed * 2) * 0.5;
    }

    // Orbit camera
    const camAngle = elapsed * 0.12;
    this.camera.position.set(
      Math.cos(camAngle) * 12,
      4 + Math.sin(elapsed * 0.15) * 2,
      Math.sin(camAngle) * 12
    );
    this.camera.lookAt(0, 0, 0);

    // Render with post-processing
    this.postProcessing.renderAsync();
  }

  // Override to prevent double render
  getScene(): THREE.Scene {
    return this.scene;
  }
}

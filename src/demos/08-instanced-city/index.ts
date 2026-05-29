import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import { Fn, vec4, float, uv, time, sin, mix, positionWorld } from 'three/tsl';

export default class InstancedCity extends DemoBase {
  private buildings!: THREE.InstancedMesh;

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x0a0a18);
    this.camera.position.set(0, 20, 40);
    this.camera.lookAt(0, 5, 0);

    const buildingCount = 800;
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);

    const mat = new THREE.MeshStandardNodeMaterial({
      roughness: 0.7,
      metalness: 0.3,
    });

    // Window-like pattern on buildings
    mat.colorNode = Fn(() => {
      const u = uv();
      const worldPos = positionWorld;

      // Window grid
      const windowX = sin(u.x.mul(20.0)).mul(0.5).add(0.5).step(0.5);
      const windowY = sin(u.y.mul(30.0)).mul(0.5).add(0.5).step(0.5);
      const windowMask = windowX.mul(windowY);

      // Random window lights based on world position
      const randSeed = sin(worldPos.x.mul(17.3).add(worldPos.y.mul(31.7).add(worldPos.z.mul(13.1)))).mul(0.5).add(0.5);
      const lit = randSeed.step(0.4);

      const dark = vec4(0.08, 0.08, 0.12, 1.0);
      const warm = vec4(0.9, 0.7, 0.3, 1.0);
      const cool = vec4(0.3, 0.5, 0.9, 1.0);

      const lightColor = mix(warm, cool, randSeed);
      const windowColor = mix(dark, lightColor, windowMask.mul(lit).mul(0.8));

      return windowColor;
    })();

    this.buildings = new THREE.InstancedMesh(boxGeo, mat, buildingCount);

    const dummy = new THREE.Object3D();
    const gridSize = 30;
    const spacing = 2.5;
    let count = 0;

    for (let x = -gridSize / 2; x < gridSize / 2 && count < buildingCount; x++) {
      for (let z = -gridSize / 2; z < gridSize / 2 && count < buildingCount; z++) {
        // Skip some slots for streets
        if (Math.abs(x) % 5 === 0 || Math.abs(z) % 5 === 0) continue;

        // Random height
        const dist = Math.sqrt(x * x + z * z);
        const centerBias = Math.max(0, 1 - dist / 15);
        const height = 1 + Math.random() * 8 + centerBias * 12;
        const width = 0.8 + Math.random() * 0.8;
        const depth = 0.8 + Math.random() * 0.8;

        dummy.position.set(
          x * spacing + (Math.random() - 0.5) * 0.5,
          height / 2,
          z * spacing + (Math.random() - 0.5) * 0.5
        );
        dummy.scale.set(width, height, depth);
        dummy.updateMatrix();

        this.buildings.setMatrixAt(count, dummy.matrix);
        count++;
      }
    }

    this.buildings.count = count;
    this.buildings.instanceMatrix.needsUpdate = true;
    this.scene.add(this.buildings);

    // Ground
    const groundMat = new THREE.MeshStandardNodeMaterial({
      color: 0x0a0a12,
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), groundMat);
    ground.rotation.x = -Math.PI / 2;
    this.scene.add(ground);

    // Lighting — nighttime city
    this.scene.add(new THREE.AmbientLight(0x1a1a2e, 0.3));

    const moonLight = new THREE.DirectionalLight(0x4466aa, 0.5);
    moonLight.position.set(20, 30, 10);
    this.scene.add(moonLight);

    // Street level warm lights
    for (let i = 0; i < 8; i++) {
      const light = new THREE.PointLight(0xffaa44, 0.5, 15);
      light.position.set(
        (Math.random() - 0.5) * 40,
        2,
        (Math.random() - 0.5) * 40
      );
      this.scene.add(light);
    }

    // Fog
    this.scene.fog = new THREE.FogExp2(0x0a0a18, 0.015);
  }

  update(delta: number, elapsed: number): void {
    const camAngle = elapsed * 0.05;
    const camR = 40;
    this.camera.position.set(
      Math.cos(camAngle) * camR,
      15 + Math.sin(elapsed * 0.1) * 5,
      Math.sin(camAngle) * camR
    );
    this.camera.lookAt(0, 5, 0);
  }
}

import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import RAPIER from '@dimforge/rapier3d-compat';

const MAX_BODIES = 300;

interface PhysicsBody {
  rigidBody: RAPIER.RigidBody;
  index: number;
  shapeType: 'box' | 'sphere';
}

export default class PhysicsPlayground extends DemoBase {
  private world!: RAPIER.World;
  private bodies: PhysicsBody[] = [];
  private boxMesh!: THREE.InstancedMesh;
  private sphereMesh!: THREE.InstancedMesh;
  private boxCount = 0;
  private sphereCount = 0;
  private spawnTimer = 0;
  private dummy = new THREE.Object3D();

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x0a0a14);
    this.camera.position.set(0, 15, 25);
    this.camera.lookAt(0, 2, 0);

    // Init Rapier WASM
    await RAPIER.init();
    this.world = new RAPIER.World(new RAPIER.Vector3(0, -9.81, 0));

    // Ground
    const groundDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0);
    const groundBody = this.world.createRigidBody(groundDesc);
    const groundCollider = RAPIER.ColliderDesc.cuboid(15, 0.5, 15);
    this.world.createCollider(groundCollider, groundBody);

    const groundGeo = new THREE.BoxGeometry(30, 1, 30);
    const groundMat = new THREE.MeshStandardNodeMaterial({
      color: 0x1a1a2e,
      roughness: 0.8,
      metalness: 0.2
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.set(0, -0.5, 0);
    this.scene.add(groundMesh);

    // Walls
    this.createWall(15, 5, 0, 0.5, 5, 15);
    this.createWall(-15, 5, 0, 0.5, 5, 15);
    this.createWall(0, 5, 15, 15, 5, 0.5);
    this.createWall(0, 5, -15, 15, 5, 0.5);

    // Instanced meshes for boxes and spheres
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const boxMat = new THREE.MeshStandardNodeMaterial({
      color: 0x64ffda,
      roughness: 0.3,
      metalness: 0.7,
    });
    this.boxMesh = new THREE.InstancedMesh(boxGeo, boxMat, MAX_BODIES);
    this.boxMesh.count = 0;
    this.scene.add(this.boxMesh);

    const sphereGeo = new THREE.SphereGeometry(0.5, 16, 16);
    const sphereMat = new THREE.MeshStandardNodeMaterial({
      color: 0xff6488,
      roughness: 0.3,
      metalness: 0.7,
    });
    this.sphereMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, MAX_BODIES);
    this.sphereMesh.count = 0;
    this.scene.add(this.sphereMesh);

    // Lighting
    const ambLight = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 20, 10);
    this.scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x64ffda, 1, 30);
    pointLight.position.set(0, 10, 0);
    this.scene.add(pointLight);
  }

  private createWall(x: number, y: number, z: number, hx: number, hy: number, hz: number) {
    const wallDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z);
    const wallBody = this.world.createRigidBody(wallDesc);
    this.world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz), wallBody);
  }

  private spawnBody(): void {
    if (this.bodies.length >= MAX_BODIES) {
      // Remove oldest
      const old = this.bodies.shift()!;
      this.world.removeRigidBody(old.rigidBody);
    }

    const isBox = Math.random() > 0.5;
    const x = (Math.random() - 0.5) * 10;
    const z = (Math.random() - 0.5) * 10;
    const desc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(x, 15 + Math.random() * 5, z)
      .setRotation({
        x: Math.random(), y: Math.random(),
        z: Math.random(), w: Math.random()
      });

    const body = this.world.createRigidBody(desc);

    if (isBox) {
      const s = 0.3 + Math.random() * 0.5;
      this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(s, s, s).setRestitution(0.3).setFriction(0.5),
        body
      );
      this.bodies.push({ rigidBody: body, index: this.bodies.length, shapeType: 'box' });
    } else {
      const r = 0.3 + Math.random() * 0.3;
      this.world.createCollider(
        RAPIER.ColliderDesc.ball(r).setRestitution(0.5).setFriction(0.3),
        body
      );
      this.bodies.push({ rigidBody: body, index: this.bodies.length, shapeType: 'sphere' });
    }
  }

  update(delta: number, elapsed: number): void {
    // Spawn new bodies periodically
    this.spawnTimer += delta;
    if (this.spawnTimer > 0.15) {
      this.spawnTimer = 0;
      this.spawnBody();
    }

    // Step physics
    this.world.step();

    // Update instanced meshes
    let boxIdx = 0;
    let sphereIdx = 0;

    for (const body of this.bodies) {
      const pos = body.rigidBody.translation();
      const rot = body.rigidBody.rotation();

      this.dummy.position.set(pos.x, pos.y, pos.z);
      this.dummy.quaternion.set(rot.x, rot.y, rot.z, rot.w);
      this.dummy.updateMatrix();

      if (body.shapeType === 'box') {
        this.boxMesh.setMatrixAt(boxIdx++, this.dummy.matrix);
      } else {
        this.sphereMesh.setMatrixAt(sphereIdx++, this.dummy.matrix);
      }
    }

    this.boxMesh.count = boxIdx;
    this.sphereMesh.count = sphereIdx;
    if (boxIdx > 0) this.boxMesh.instanceMatrix.needsUpdate = true;
    if (sphereIdx > 0) this.sphereMesh.instanceMatrix.needsUpdate = true;

    // Orbit camera
    const camAngle = elapsed * 0.15;
    this.camera.position.set(
      Math.cos(camAngle) * 25,
      15 + Math.sin(elapsed * 0.2) * 3,
      Math.sin(camAngle) * 25
    );
    this.camera.lookAt(0, 3, 0);
  }

  dispose(): void {
    super.dispose();
    this.world.free();
  }
}

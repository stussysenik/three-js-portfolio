import * as THREE from 'three/webgpu';
import { DemoBase } from '../DemoBase';
import type { Renderer } from '../../core/Renderer';
import { Fn, vec4, float, instanceIndex, sin, cos, time } from 'three/tsl';

const BAR_COUNT = 64;

export default class AudioVisualizer extends DemoBase {
  private bars!: THREE.InstancedMesh;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData = new Uint8Array(BAR_COUNT);
  private dummy = new THREE.Object3D();
  private isAudioStarted = false;

  constructor(renderer: Renderer) {
    super(renderer);
  }

  async init(): Promise<void> {
    this.scene.background = new THREE.Color(0x050510);
    this.camera.position.set(0, 8, 20);
    this.camera.lookAt(0, 3, 0);

    // Bars as instanced mesh
    const geo = new THREE.BoxGeometry(0.4, 1, 0.4);
    const mat = new THREE.MeshStandardNodeMaterial({
      roughness: 0.3,
      metalness: 0.8,
    });

    mat.colorNode = Fn(() => {
      const t = float(instanceIndex).div(float(BAR_COUNT));
      const r = sin(t.mul(6.28).add(0.0)).mul(0.5).add(0.5);
      const g = sin(t.mul(6.28).add(2.09)).mul(0.5).add(0.5);
      const b = sin(t.mul(6.28).add(4.19)).mul(0.5).add(0.5);
      return vec4(r, g, b, 1.0);
    })();

    this.bars = new THREE.InstancedMesh(geo, mat, BAR_COUNT);

    // Initialize bar positions
    for (let i = 0; i < BAR_COUNT; i++) {
      const angle = (i / BAR_COUNT) * Math.PI * 2;
      const r = 6;
      this.dummy.position.set(Math.cos(angle) * r, 0.5, Math.sin(angle) * r);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.lookAt(0, 0.5, 0);
      this.dummy.updateMatrix();
      this.bars.setMatrixAt(i, this.dummy.matrix);
    }

    this.bars.instanceMatrix.needsUpdate = true;
    this.scene.add(this.bars);

    // Center sphere
    const sphereMat = new THREE.MeshStandardNodeMaterial({
      color: 0x64ffda,
      emissive: new THREE.Color(0x64ffda),
      emissiveIntensity: 0.5,
      roughness: 0.0,
      metalness: 1.0,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 32), sphereMat);
    sphere.position.y = 3;
    this.scene.add(sphere);

    // Floor
    const floorMat = new THREE.MeshStandardNodeMaterial({
      color: 0x0a0a15,
      roughness: 0.9,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    // Lighting
    this.scene.add(new THREE.AmbientLight(0x202040, 0.4));
    const topLight = new THREE.PointLight(0x64ffda, 2, 30);
    topLight.position.set(0, 15, 0);
    this.scene.add(topLight);

    // Try to start audio on user interaction
    const startAudio = () => {
      if (this.isAudioStarted) return;
      this.isAudioStarted = true;
      this.initAudio();
      document.removeEventListener('click', startAudio);
      document.removeEventListener('touchstart', startAudio);
    };
    document.addEventListener('click', startAudio);
    document.addEventListener('touchstart', startAudio);

    // Also generate fake data for preview before audio starts
  }

  private initAudio(): void {
    try {
      this.audioCtx = new AudioContext();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = BAR_COUNT * 2;

      // Create a simple oscillator-based sound
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const lfo = this.audioCtx.createOscillator();
      const lfoGain = this.audioCtx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.value = 80;
      osc2.type = 'sine';
      osc2.frequency.value = 160;
      gain.gain.value = 0.15;

      lfo.type = 'sine';
      lfo.frequency.value = 0.2;
      lfoGain.gain.value = 60;

      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);

      osc1.start();
      osc2.start();
      lfo.start();

      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    } catch (e) {
      console.warn('Audio not available:', e);
    }
  }

  update(delta: number, elapsed: number): void {
    // Get frequency data
    if (this.analyser) {
      this.analyser.getByteFrequencyData(this.freqData);
    } else {
      // Fake data before audio starts
      for (let i = 0; i < BAR_COUNT; i++) {
        this.freqData[i] = Math.floor(
          (Math.sin(elapsed * 2 + i * 0.3) * 0.5 + 0.5) * 200
        );
      }
    }

    // Update bar heights
    for (let i = 0; i < BAR_COUNT; i++) {
      const angle = (i / BAR_COUNT) * Math.PI * 2;
      const r = 6;
      const height = (this.freqData[i] / 255) * 8 + 0.2;

      this.dummy.position.set(
        Math.cos(angle) * r,
        height / 2,
        Math.sin(angle) * r
      );
      this.dummy.scale.set(1, height, 1);
      this.dummy.lookAt(0, height / 2, 0);
      this.dummy.updateMatrix();
      this.bars.setMatrixAt(i, this.dummy.matrix);
    }
    this.bars.instanceMatrix.needsUpdate = true;

    // Orbit camera
    const camAngle = elapsed * 0.1;
    this.camera.position.set(
      Math.cos(camAngle) * 20,
      10 + Math.sin(elapsed * 0.15) * 3,
      Math.sin(camAngle) * 20
    );
    this.camera.lookAt(0, 3, 0);
  }

  dispose(): void {
    super.dispose();
    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }
}

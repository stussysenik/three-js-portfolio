import * as THREE from 'three/webgpu';

export class Renderer {
  public instance!: THREE.WebGPURenderer;
  public isWebGPU = false;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  async init(): Promise<void> {
    this.instance = new THREE.WebGPURenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
    });

    await this.instance.init();

    this.isWebGPU = (this.instance.backend as any).isWebGPUBackend === true;

    this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.instance.setSize(window.innerWidth, window.innerHeight);
    this.instance.toneMapping = THREE.ACESFilmicToneMapping;
    this.instance.toneMappingExposure = 1.0;

    console.log(`[Renderer] Backend: ${this.isWebGPU ? 'WebGPU' : 'WebGL2'}`);
  }

  resize(width: number, height: number): void {
    this.instance.setSize(width, height);
  }

  get domElement(): HTMLCanvasElement {
    return this.instance.domElement;
  }
}

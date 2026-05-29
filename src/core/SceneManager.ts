import type { Renderer } from './Renderer';
import type { DemoBase } from '../demos/DemoBase';

export class SceneManager {
  private renderer: Renderer;
  private currentDemo: DemoBase | null = null;
  private animationId: number | null = null;
  private onFrameCallbacks: Array<(delta: number, elapsed: number) => void> = [];
  private _fps = 0;
  private _frameCount = 0;
  private _fpsTime = 0;

  constructor(renderer: Renderer) {
    this.renderer = renderer;
  }

  async loadDemo(demo: DemoBase): Promise<void> {
    this.unloadDemo();
    this.currentDemo = demo;
    await demo.init();
    this.startLoop();
  }

  unloadDemo(): void {
    this.stopLoop();
    if (this.currentDemo) {
      this.currentDemo.dispose();
      this.currentDemo = null;
    }
  }

  private startLoop(): void {
    if (this.animationId !== null) return;

    const clock = { last: performance.now(), elapsed: 0 };

    const loop = () => {
      this.animationId = requestAnimationFrame(loop);

      const now = performance.now();
      const delta = Math.min((now - clock.last) / 1000, 0.1);
      clock.last = now;
      clock.elapsed += delta;

      // FPS counter
      this._frameCount++;
      this._fpsTime += delta;
      if (this._fpsTime >= 1) {
        this._fps = Math.round(this._frameCount / this._fpsTime);
        this._frameCount = 0;
        this._fpsTime = 0;
      }

      if (this.currentDemo) {
        this.currentDemo.update(delta, clock.elapsed);
        this.renderer.instance.renderAsync(
          this.currentDemo.getScene(),
          this.currentDemo.getCamera()
        );
      }

      for (const cb of this.onFrameCallbacks) {
        cb(delta, clock.elapsed);
      }
    };

    loop();
  }

  private stopLoop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  resize(width: number, height: number): void {
    this.currentDemo?.resize(width, height);
  }

  onFrame(cb: (delta: number, elapsed: number) => void): void {
    this.onFrameCallbacks.push(cb);
  }

  removeOnFrame(cb: (delta: number, elapsed: number) => void): void {
    const idx = this.onFrameCallbacks.indexOf(cb);
    if (idx !== -1) this.onFrameCallbacks.splice(idx, 1);
  }

  get fps(): number {
    return this._fps;
  }

  get activeDemo(): DemoBase | null {
    return this.currentDemo;
  }
}

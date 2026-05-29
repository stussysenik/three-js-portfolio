export interface PointerState {
  x: number;
  y: number;
  normalizedX: number;
  normalizedY: number;
  isDown: boolean;
}

export class InputManager {
  public pointer: PointerState = {
    x: 0,
    y: 0,
    normalizedX: 0,
    normalizedY: 0,
    isDown: false,
  };

  public keys: Set<string> = new Set();

  private target: HTMLElement;

  constructor(target: HTMLElement) {
    this.target = target;
    this.bind();
  }

  private bind(): void {
    const onPointerMove = (e: PointerEvent) => {
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this.pointer.normalizedX = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.normalizedY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onPointerDown = () => { this.pointer.isDown = true; };
    const onPointerUp = () => { this.pointer.isDown = false; };

    const onKeyDown = (e: KeyboardEvent) => { this.keys.add(e.key); };
    const onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.key); };

    this.target.addEventListener('pointermove', onPointerMove);
    this.target.addEventListener('pointerdown', onPointerDown);
    this.target.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
  }
}

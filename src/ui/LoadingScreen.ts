import { $ } from '../utils/dom';

export class LoadingScreen {
  private element: HTMLElement | null;

  constructor() {
    this.element = $('#loading-screen');
  }

  setText(text: string): void {
    const textEl = this.element?.querySelector('.loader-text');
    if (textEl) textEl.textContent = text;
  }

  hide(): void {
    this.element?.classList.add('hidden');
    setTimeout(() => {
      if (this.element) this.element.style.display = 'none';
    }, 500);
  }

  show(): void {
    if (this.element) {
      this.element.style.display = '';
      this.element.classList.remove('hidden');
    }
  }
}

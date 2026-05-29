import { createElement } from '../utils/dom';
import type { DemoMeta } from '../demos/registry';
import { DEMOS } from '../demos/registry';

export class DemoOverlay {
  private container: HTMLElement;
  private fpsEl: HTMLElement;
  private titleEl: HTMLElement;
  private onBack: () => void;
  private onPrev: () => void;
  private onNext: () => void;
  private infoPanel: HTMLElement;

  constructor(
    parent: HTMLElement,
    meta: DemoMeta,
    callbacks: { onBack: () => void; onPrev: () => void; onNext: () => void }
  ) {
    this.onBack = callbacks.onBack;
    this.onPrev = callbacks.onPrev;
    this.onNext = callbacks.onNext;

    this.container = createElement('div', 'demo-overlay', parent);

    // Top bar
    const top = createElement('div', 'demo-overlay-top', this.container);
    const backBtn = createElement('button', 'demo-back-btn', top);
    backBtn.innerHTML = '&#8592; Gallery';
    backBtn.addEventListener('click', this.onBack);

    this.titleEl = createElement('div', 'demo-title-bar', top);
    this.titleEl.textContent = `${meta.number} — ${meta.title}`;

    // Bottom bar
    const bottom = createElement('div', 'demo-overlay-bottom', this.container);
    const prevBtn = createElement('button', 'demo-nav-btn', bottom);
    prevBtn.textContent = '← Prev';
    prevBtn.addEventListener('click', this.onPrev);

    this.fpsEl = createElement('div', 'demo-fps', bottom);
    this.fpsEl.textContent = '60 FPS';

    const nextBtn = createElement('button', 'demo-nav-btn', bottom);
    nextBtn.textContent = 'Next →';
    nextBtn.addEventListener('click', this.onNext);

    // Info panel
    this.infoPanel = createElement('div', 'demo-info-panel', this.container);
    this.infoPanel.innerHTML = `
      <h3>Key APIs</h3>
      <p>${meta.apis.map((a) => `<code>${a}</code>`).join(' ')}</p>
      <br/>
      <p>${meta.description}</p>
    `;
  }

  updateFps(fps: number): void {
    this.fpsEl.textContent = `${fps} FPS`;
  }

  dispose(): void {
    this.container.remove();
  }
}

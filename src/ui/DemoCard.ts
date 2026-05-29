import { createElement } from '../utils/dom';
import type { DemoMeta } from '../demos/registry';

export class DemoCard {
  public meta: DemoMeta;
  private element: HTMLElement;

  constructor(parent: HTMLElement, meta: DemoMeta, onClick: () => void) {
    this.meta = meta;

    this.element = createElement('div', 'demo-card', parent);
    this.element.setAttribute('data-demo-id', meta.id);
    this.element.addEventListener('click', onClick);

    // Thumbnail area
    const thumbnail = createElement('div', 'demo-card-thumbnail', this.element);
    // Placeholder gradient
    const gradient = createElement('div', 'demo-card-gradient', thumbnail);

    // Create a placeholder visual using a canvas with a unique color per demo
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d')!;
    const hue = parseInt(meta.number) * 36;
    const grad = ctx.createLinearGradient(0, 0, 640, 360);
    grad.addColorStop(0, `hsl(${hue}, 60%, 15%)`);
    grad.addColorStop(1, `hsl(${(hue + 60) % 360}, 60%, 8%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 360);
    // Draw number
    ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.3)`;
    ctx.font = 'bold 120px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.number, 320, 180);
    thumbnail.insertBefore(canvas, gradient);

    // Body
    const body = createElement('div', 'demo-card-body', this.element);
    const number = createElement('div', 'demo-card-number', body);
    number.textContent = `Demo ${meta.number}`;
    const title = createElement('h3', 'demo-card-title', body);
    title.textContent = meta.title;
    const desc = createElement('p', 'demo-card-desc', body);
    desc.textContent = meta.description;

    // Tags
    const tagsContainer = createElement('div', 'demo-card-tags', body);
    for (const tag of meta.tags) {
      const tagEl = createElement('span', 'demo-card-tag', tagsContainer);
      tagEl.textContent = tag;
    }
  }

  show(): void {
    this.element.style.display = '';
  }

  hide(): void {
    this.element.style.display = 'none';
  }

  getElement(): HTMLElement {
    return this.element;
  }
}

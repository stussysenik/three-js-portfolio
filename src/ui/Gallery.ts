import { createElement } from '../utils/dom';
import { DEMOS, getAllTags, type DemoMeta } from '../demos/registry';
import { DemoCard } from './DemoCard';
import { Navigation } from './Navigation';

export class Gallery {
  private container: HTMLElement;
  private cardGrid: HTMLElement;
  private cards: DemoCard[] = [];
  private navigation: Navigation;
  private activeTags: Set<string> = new Set();
  private onDemoSelect: (demoId: string) => void;

  constructor(parent: HTMLElement, onDemoSelect: (demoId: string) => void) {
    this.onDemoSelect = onDemoSelect;

    this.container = createElement('div', 'gallery-container', parent);

    // Header
    const header = createElement('div', 'gallery-header', this.container);
    const title = createElement('h1', 'gallery-title', header);
    title.textContent = 'Three.js WebGPU Demos';
    const subtitle = createElement('p', 'gallery-subtitle', header);
    subtitle.textContent = '10 interactive showcases of WebGPU compute, TSL shading, WASM physics, and more.';

    // Navigation / tag filter
    this.navigation = new Navigation(
      this.container,
      getAllTags(),
      (tag) => this.toggleTag(tag)
    );

    // Card grid
    this.cardGrid = createElement('div', 'card-grid', this.container);

    for (const demo of DEMOS) {
      const card = new DemoCard(this.cardGrid, demo, () => {
        this.onDemoSelect(demo.id);
      });
      this.cards.push(card);
    }
  }

  private toggleTag(tag: string): void {
    if (this.activeTags.has(tag)) {
      this.activeTags.delete(tag);
    } else {
      this.activeTags.add(tag);
    }
    this.navigation.setActiveTags(this.activeTags);
    this.filterCards();
  }

  private filterCards(): void {
    for (const card of this.cards) {
      if (this.activeTags.size === 0) {
        card.show();
      } else {
        const hasMatch = card.meta.tags.some((t) => this.activeTags.has(t));
        if (hasMatch) card.show();
        else card.hide();
      }
    }
  }

  show(): void {
    this.container.style.display = '';
  }

  hide(): void {
    this.container.style.display = 'none';
  }

  dispose(): void {
    this.container.remove();
  }
}

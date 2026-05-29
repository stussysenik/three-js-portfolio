import { createElement } from '../utils/dom';

export class Navigation {
  private container: HTMLElement;
  private pills: Map<string, HTMLElement> = new Map();
  private onTagClick: (tag: string) => void;

  constructor(parent: HTMLElement, tags: string[], onTagClick: (tag: string) => void) {
    this.onTagClick = onTagClick;
    this.container = createElement('div', 'tag-filter-bar', parent);

    for (const tag of tags) {
      const pill = createElement('button', 'tag-pill', this.container);
      pill.textContent = tag;
      pill.addEventListener('click', () => this.onTagClick(tag));
      this.pills.set(tag, pill);
    }
  }

  setActiveTags(active: Set<string>): void {
    for (const [tag, pill] of this.pills) {
      pill.classList.toggle('active', active.has(tag));
    }
  }
}

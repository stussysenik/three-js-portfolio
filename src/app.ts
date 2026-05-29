import { Renderer } from './core/Renderer';
import { SceneManager } from './core/SceneManager';
import { InputManager } from './core/InputManager';
import { Gallery } from './ui/Gallery';
import { DemoOverlay } from './ui/DemoOverlay';
import { LoadingScreen } from './ui/LoadingScreen';
import { DEMOS, type DemoMeta } from './demos/registry';
import { $ } from './utils/dom';
import type { DemoBase } from './demos/DemoBase';

type AppState = 'hero' | 'gallery' | 'demo';

export class App {
  private renderer!: Renderer;
  private sceneManager!: SceneManager;
  private input!: InputManager;
  private loading!: LoadingScreen;

  private gallery: Gallery | null = null;
  private overlay: DemoOverlay | null = null;
  private heroCleanup: (() => void) | null = null;

  private state: AppState = 'hero';
  private currentDemoId: string | null = null;
  private uiRoot!: HTMLElement;

  async init(): Promise<void> {
    this.loading = new LoadingScreen();

    const canvas = $('#main-canvas') as HTMLCanvasElement;
    this.uiRoot = $('#ui-root')!;

    // Init renderer
    this.renderer = new Renderer(canvas);
    await this.renderer.init();

    this.sceneManager = new SceneManager(this.renderer);
    this.input = new InputManager(canvas);

    // Listen for resize
    window.addEventListener('resize', () => this.onResize());

    // Listen for hash changes
    window.addEventListener('hashchange', () => this.onRoute());

    this.loading.hide();

    // Initial route
    this.onRoute();
  }

  private onRoute(): void {
    const hash = window.location.hash || '#/';

    if (hash === '#/' || hash === '') {
      this.showHero();
    } else if (hash === '#/gallery') {
      this.showGallery();
    } else if (hash.startsWith('#/demo/')) {
      const id = hash.replace('#/demo/', '');
      this.showDemo(id);
    }
  }

  private showHero(): void {
    this.cleanupCurrentState();
    this.state = 'hero';

    // Import and initialize hero scene
    import('./hero/HeroScene').then(async ({ HeroScene }) => {
      const hero = new HeroScene(this.renderer, this.input);
      await this.sceneManager.loadDemo(hero);

      // Create hero UI
      const heroContent = document.createElement('div');
      heroContent.className = 'hero-content';
      heroContent.innerHTML = `
        <h1 class="hero-title">Three.js <span class="accent">WebGPU</span></h1>
        <p class="hero-subtitle">10 interactive demos showcasing compute shaders, TSL, WASM physics, and the cutting edge of real-time 3D on the web.</p>
        <div class="hero-scroll-prompt" id="hero-enter">
          <span>Explore Demos</span>
          <div class="hero-scroll-arrow"></div>
        </div>
      `;
      this.uiRoot.appendChild(heroContent);

      document.getElementById('hero-enter')?.addEventListener('click', () => {
        window.location.hash = '#/gallery';
      });

      this.heroCleanup = () => {
        heroContent.remove();
      };
    });
  }

  private showGallery(): void {
    this.cleanupCurrentState();
    this.state = 'gallery';

    // Hide the canvas when showing gallery (pure DOM gallery)
    const canvas = this.renderer.domElement;
    canvas.style.display = 'none';

    this.gallery = new Gallery(this.uiRoot, (demoId) => {
      window.location.hash = `#/demo/${demoId}`;
    });
  }

  private async showDemo(id: string): Promise<void> {
    this.cleanupCurrentState();
    this.state = 'demo';
    this.currentDemoId = id;

    // Show canvas
    const canvas = this.renderer.domElement;
    canvas.style.display = '';

    const meta = DEMOS.find((d) => d.id === id);
    if (!meta) {
      window.location.hash = '#/gallery';
      return;
    }

    this.loading.show();
    this.loading.setText(`Loading ${meta.title}...`);

    try {
      const demoModule = await this.loadDemoModule(meta);
      const demo: DemoBase = new demoModule.default(this.renderer);
      await this.sceneManager.loadDemo(demo);

      // Create overlay
      const demoIndex = DEMOS.findIndex((d) => d.id === id);
      this.overlay = new DemoOverlay(this.uiRoot, meta, {
        onBack: () => {
          window.location.hash = '#/gallery';
        },
        onPrev: () => {
          const prevIdx = (demoIndex - 1 + DEMOS.length) % DEMOS.length;
          window.location.hash = `#/demo/${DEMOS[prevIdx].id}`;
        },
        onNext: () => {
          const nextIdx = (demoIndex + 1) % DEMOS.length;
          window.location.hash = `#/demo/${DEMOS[nextIdx].id}`;
        },
      });

      // FPS update
      const fpsUpdate = () => {
        this.overlay?.updateFps(this.sceneManager.fps);
      };
      const fpsInterval = setInterval(fpsUpdate, 500);
      const origDispose = this.overlay.dispose.bind(this.overlay);
      this.overlay.dispose = () => {
        clearInterval(fpsInterval);
        origDispose();
      };

      this.loading.hide();
    } catch (err) {
      console.error(`Failed to load demo ${id}:`, err);
      this.loading.setText('Failed to load demo');
      setTimeout(() => {
        this.loading.hide();
        window.location.hash = '#/gallery';
      }, 1500);
    }
  }

  private async loadDemoModule(meta: DemoMeta): Promise<{ default: new (renderer: any) => DemoBase }> {
    const modules: Record<string, () => Promise<any>> = {
      '01-particle-galaxy': () => import('./demos/01-particle-galaxy/index'),
      '02-tsl-shader-art': () => import('./demos/02-tsl-shader-art/index'),
      '03-physics-playground': () => import('./demos/03-physics-playground/index'),
      '04-post-processing': () => import('./demos/04-post-processing/index'),
      '05-ocean-simulation': () => import('./demos/05-ocean-simulation/index'),
      '06-morphing-geometry': () => import('./demos/06-morphing-geometry/index'),
      '07-volumetric-light': () => import('./demos/07-volumetric-light/index'),
      '08-instanced-city': () => import('./demos/08-instanced-city/index'),
      '09-text-dissolve': () => import('./demos/09-text-dissolve/index'),
      '10-audio-visualizer': () => import('./demos/10-audio-visualizer/index'),
    };

    const loader = modules[meta.id];
    if (!loader) throw new Error(`No loader for demo: ${meta.id}`);
    return loader();
  }

  private cleanupCurrentState(): void {
    if (this.heroCleanup) {
      this.heroCleanup();
      this.heroCleanup = null;
    }
    if (this.gallery) {
      this.gallery.dispose();
      this.gallery = null;
    }
    if (this.overlay) {
      this.overlay.dispose();
      this.overlay = null;
    }
    this.sceneManager.unloadDemo();
    this.currentDemoId = null;
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.resize(w, h);
    this.sceneManager.resize(w, h);
  }
}

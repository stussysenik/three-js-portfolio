import './style.css';
import { App } from './app';

const app = new App();
app.init().catch((err) => {
  console.error('Failed to initialize app:', err);
  const loading = document.getElementById('loading-screen');
  const text = loading?.querySelector('.loader-text');
  if (text) text.textContent = 'Failed to initialize. Please use a WebGPU-compatible browser.';
});

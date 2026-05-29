import * as THREE from 'three/webgpu';

const textureCache = new Map<string, THREE.Texture>();

export class AssetLoader {
  private textureLoader = new THREE.TextureLoader();

  async loadTexture(url: string): Promise<THREE.Texture> {
    if (textureCache.has(url)) return textureCache.get(url)!;

    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (texture) => {
          textureCache.set(url, texture);
          resolve(texture);
        },
        undefined,
        reject
      );
    });
  }
}

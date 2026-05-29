export interface DemoMeta {
  id: string;
  number: string;
  title: string;
  description: string;
  tags: string[];
  apis: string[];
  /** Dynamic import path — resolved by the gallery/router */
  importPath: string;
}

export const DEMOS: DemoMeta[] = [
  {
    id: '01-particle-galaxy',
    number: '01',
    title: 'Particle Galaxy',
    description: 'Millions of particles driven by WebGPU compute shaders form a spiral galaxy with bloom post-processing.',
    tags: ['compute', 'particles', 'WebGPU'],
    apis: ['instancedArray()', 'Fn()', 'renderer.compute()', 'bloom()'],
    importPath: './01-particle-galaxy/index.ts',
  },
  {
    id: '02-tsl-shader-art',
    number: '02',
    title: 'TSL Shader Art',
    description: 'Procedural fragment shaders built entirely with Three Shading Language — no raw GLSL/WGSL.',
    tags: ['TSL', 'fragment', 'procedural'],
    apis: ['MeshBasicNodeMaterial', 'colorNode', 'time', 'FBM noise'],
    importPath: './02-tsl-shader-art/index.ts',
  },
  {
    id: '03-physics-playground',
    number: '03',
    title: 'Physics Playground',
    description: 'Hundreds of rigid bodies simulated with Rapier WASM physics engine and instanced rendering.',
    tags: ['WASM', 'Rapier', 'collision'],
    apis: ['rapier3d-compat', 'MeshPhysicalNodeMaterial', 'InstancedMesh'],
    importPath: './03-physics-playground/index.ts',
  },
  {
    id: '04-post-processing',
    number: '04',
    title: 'Post-Processing',
    description: 'Node-based post-processing pipeline with bloom, depth of field, and chromatic aberration.',
    tags: ['post-processing', 'bloom', 'DOF'],
    apis: ['pass()', 'bloom()', 'dof()', 'chromaticAberration()', 'fxaa()'],
    importPath: './04-post-processing/index.ts',
  },
  {
    id: '05-ocean-simulation',
    number: '05',
    title: 'Ocean Simulation',
    description: 'Realistic ocean with Gerstner wave vertex displacement and environment reflections via TSL.',
    tags: ['TSL', 'vertex', 'environment'],
    apis: ['positionNode', 'Gerstner waves', 'pmremTexture()'],
    importPath: './05-ocean-simulation/index.ts',
  },
  {
    id: '06-morphing-geometry',
    number: '06',
    title: 'Morphing Geometry',
    description: 'Procedural shapes morph between SDF primitives with iridescent materials.',
    tags: ['procedural', 'SDF', 'morphing'],
    apis: ['SDF Fn()', 'mix()', 'iridescent colorNode'],
    importPath: './06-morphing-geometry/index.ts',
  },
  {
    id: '07-volumetric-light',
    number: '07',
    title: 'Volumetric Light',
    description: 'God rays streaming through geometry using volumetric light post-processing.',
    tags: ['volumetric', 'post-processing'],
    apis: ['godrays()', 'depthPass()', 'SpotLight', 'shadow maps'],
    importPath: './07-volumetric-light/index.ts',
  },
  {
    id: '08-instanced-city',
    number: '08',
    title: 'Instanced City',
    description: 'Thousands of procedurally generated buildings with density fog and instanced rendering.',
    tags: ['instancing', 'procedural'],
    apis: ['InstancedMesh', 'instancedBufferAttribute()', 'densityFogFactor()'],
    importPath: './08-instanced-city/index.ts',
  },
  {
    id: '09-text-dissolve',
    number: '09',
    title: 'Text Dissolve',
    description: 'MSDF-rendered 3D text dissolves into compute-shader-driven particle vortex.',
    tags: ['compute', 'MSDF', 'particles'],
    apis: ['MSDF font', 'instancedArray()', 'compute vortex'],
    importPath: './09-text-dissolve/index.ts',
  },
  {
    id: '10-audio-visualizer',
    number: '10',
    title: 'Audio Visualizer',
    description: 'Web Audio API frequency data drives TSL vertex displacement and colors in real-time.',
    tags: ['audio-reactive', 'TSL'],
    apis: ['AnalyserNode', 'DataTexture', 'positionNode'],
    importPath: './10-audio-visualizer/index.ts',
  },
];

/** Collect all unique tags across all demos */
export function getAllTags(): string[] {
  const tagSet = new Set<string>();
  for (const demo of DEMOS) {
    for (const tag of demo.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet);
}

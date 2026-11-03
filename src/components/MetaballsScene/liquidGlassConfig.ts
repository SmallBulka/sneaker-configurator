import * as THREE from 'three';

/** Камера полноэкранного raymarch. Должна совпадать с шейдером и симуляцией. */
export const CAM_Z = 3.25;
export const FOCAL = 1.65;
export const BLOB_COUNT = 6;
export const LAYOUT_BREAKPOINT = 800;

export type BlobSeed = {
  x: number;
  y: number;
  z: number;
  r: number;
  phase: number;
};

/** Колонна справа: капли пересекаются по вертикали и сливаются, как воск в лампе. */
export const DESKTOP_BLOBS: BlobSeed[] = [
  { x: 1.22, y: 0.02, z: 0.0, r: 0.64, phase: 0.2 },
  { x: 1.58, y: 0.78, z: 0.16, r: 0.36, phase: 2.15 },
  { x: 0.92, y: -0.82, z: -0.08, r: 0.32, phase: 3.55 },
  { x: 1.82, y: -0.18, z: 0.28, r: 0.2, phase: 1.15 },
  { x: 0.78, y: 0.38, z: -0.22, r: 0.17, phase: 4.4 },
  { x: 1.42, y: -0.46, z: 0.12, r: 0.15, phase: 5.25 },
];

/** На мобильных лампа живёт в нижней половине, заголовок остаётся сверху. */
export const MOBILE_BLOBS: BlobSeed[] = [
  { x: 0.12, y: -0.72, z: 0.02, r: 0.58, phase: 0.25 },
  { x: -0.42, y: -0.28, z: 0.2, r: 0.3, phase: 1.9 },
  { x: 0.58, y: -1.15, z: -0.08, r: 0.28, phase: 3.2 },
  { x: 0.48, y: -0.42, z: 0.28, r: 0.16, phase: 0.85 },
  { x: -0.22, y: -1.28, z: 0.12, r: 0.14, phase: 4.1 },
  { x: 0.05, y: -0.95, z: -0.26, r: 0.13, phase: 5.05 },
];

/** Совпадает с подобранными в панели значениями MeshPhysicalMaterial-модели. */
export const GLASS_DEFAULTS = {
  ior: 2.4,
  roughness: 0.45,
  absorption: 4,
  refractionStrength: 0.5,
  fresnelStrength: 2,
  highlightIntensity: 2.5,
  exposure: 1.23,
  smooth: 0.62,
  deform: 0.05,
  tint: '#A66CFF',
};

export const QUALITY_TIERS = [
  { steps: 22, thickStep: 0.16, dprCap: 1.1 },
  { steps: 36, thickStep: 0.1, dprCap: 1.25 },
  { steps: 48, thickStep: 0.08, dprCap: 1.5 },
] as const;

export type QualityTier = (typeof QUALITY_TIERS)[number];

export function initialQualityTierIndex(): number {
  if (typeof window === 'undefined') return 1;
  const narrow = window.matchMedia(`(max-width: ${LAYOUT_BREAKPOINT}px)`).matches;
  const cores = navigator.hardwareConcurrency || 4;
  if (narrow || cores <= 4) return 0;
  return 1;
}

export function isWebGL2Available(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!canvas.getContext('webgl2');
  } catch {
    return false;
  }
}

export type GlassUniforms = {
  uTime: { value: number };
  uResolution: { value: THREE.Vector2 };
  uMouse: { value: THREE.Vector3 };
  uClick: { value: THREE.Vector3 };
  uBlobs: { value: THREE.Vector4[] };
  uBound: { value: THREE.Vector4 };
  uReduced: { value: number };
  uMaxSteps: { value: number };
  uThickStep: { value: number };
  uIor: { value: number };
  uRoughness: { value: number };
  uAbsorption: { value: number };
  uRefractionStrength: { value: number };
  uFresnelStrength: { value: number };
  uHighlightIntensity: { value: number };
  uExposure: { value: number };
  uSmooth: { value: number };
  uDeform: { value: number };
  uTint: { value: THREE.Vector3 };
};

export function createGlassUniforms(): GlassUniforms {
  const tier = QUALITY_TIERS[initialQualityTierIndex()];
  const tint = new THREE.Color(GLASS_DEFAULTS.tint);
  const seeds = typeof window !== 'undefined' && window.matchMedia(`(max-width: ${LAYOUT_BREAKPOINT}px)`).matches
    ? MOBILE_BLOBS
    : DESKTOP_BLOBS;

  return {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector3(0, 0, 0) },
    uClick: { value: new THREE.Vector3(0, 0, 0) },
    uBlobs: {
      value: seeds.map((blob) => new THREE.Vector4(blob.x, blob.y, blob.z, blob.r)),
    },
    uBound: { value: new THREE.Vector4(1, 0, 0, 2.6) },
    uReduced: { value: 0 },
    uMaxSteps: { value: tier.steps },
    uThickStep: { value: tier.thickStep },
    uIor: { value: GLASS_DEFAULTS.ior },
    uRoughness: { value: GLASS_DEFAULTS.roughness },
    uAbsorption: { value: GLASS_DEFAULTS.absorption },
    uRefractionStrength: { value: GLASS_DEFAULTS.refractionStrength },
    uFresnelStrength: { value: GLASS_DEFAULTS.fresnelStrength },
    uHighlightIntensity: { value: GLASS_DEFAULTS.highlightIntensity },
    uExposure: { value: GLASS_DEFAULTS.exposure },
    uSmooth: { value: GLASS_DEFAULTS.smooth },
    uDeform: { value: GLASS_DEFAULTS.deform },
    uTint: { value: new THREE.Vector3(tint.r, tint.g, tint.b) },
  };
}

export function uvToWorld(uvX: number, uvY: number): { x: number; y: number } {
  const scale = CAM_Z / FOCAL;
  return { x: uvX * scale, y: uvY * scale };
}

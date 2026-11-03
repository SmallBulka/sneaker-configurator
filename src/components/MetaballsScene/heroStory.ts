import type { Object3D } from 'three';

export const STORY = {
  heroEnd: 0.036,
  focusEnd: 0.09,
  explodeEnd: 0.145,
  exploreEnd: 0.2,
  assembleEnd: 0.27,
  canvasEnd: 0.46,
  storiesEnd: 0.56,
  featureEnd: 1,
};

export type StoryPhase = 'hero' | 'focus' | 'explode' | 'explore' | 'assemble' | 'stories' | 'feature' | 'canvas';

export type StudioColors = {
  upper: string;
  sole: string;
  laces: string;
  insole: string;
  accent: string;
};

export type FeaturedLook = {
  id: string;
  name: string;
  author: string;
  glow: string;
  upper: string;
  sole: string;
  laces: string;
  insole: string;
  accent: string;
};

export const FEATURED: FeaturedLook[] = [
  {
    id: 'neon',
    name: 'NEON DREAMS',
    author: 'Mira Sol',
    glow: '#ff6a1a',
    upper: '#161616',
    sole: '#1a1a1a',
    laces: '#ff6a1a',
    insole: '#ff6a1a',
    accent: '#ff6a1a',
  },
  {
    id: 'tide',
    name: 'STILL WATER',
    author: 'Jonas Abe',
    glow: '#7eb6c9',
    upper: '#d5e3ea',
    sole: '#1c3d4e',
    laces: '#7eb6c9',
    insole: '#f3f7f8',
    accent: '#7eb6c9',
  },
  {
    id: 'noir',
    name: 'QUIET NOIR',
    author: 'Elena Voss',
    glow: '#9a948c',
    upper: '#101010',
    sole: '#101010',
    laces: '#d4cfc6',
    insole: '#2a2a2a',
    accent: '#d4cfc6',
  },
  {
    id: 'clay',
    name: 'CLAY COURT',
    author: 'Ari Chen',
    glow: '#c45a32',
    upper: '#f4f0e8',
    sole: '#c45a32',
    laces: '#f4f0e8',
    insole: '#ead8c8',
    accent: '#c45a32',
  },
];

const ACCENT_PARTS = new Set(['side', 'overlay', 'toe', 'buckle']);

export type PartMotion = {
  id: string;
  mesh: string;
  offset: [number, number, number];
  from: number;
  to: number;
};

export type GizmoFrame = {
  visible: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  transform: string;
  rightX: number;
  rightY: number;
  downX: number;
  downY: number;
};

export type HeroStory = {
  progress: number;
  clientX: number;
  clientY: number;
  inside: boolean;
  pick: boolean;
  selectedId: string | null;
  panelAnchor: number | null;
  featureHold: number | null;
  featureFrom: number;
  featureBlend: number;
  featureHoldScroll: number;
  galleryHover: boolean;
  hoveredId: string | null;
  editor: number;
  yaw: number;
  pitch: number;
  zoom: number;
  viewer: number;
  colors: StudioColors;
  partColors: Record<string, string>;
  prints: import('./editorDesign').PrintPlacement[];
  selectedPrintId: string | null;
  hitPrintId: string | null;
  aiming: boolean;
  orbiting: boolean;
  fitView: boolean;
  faceSide: 'outer' | 'inner';
  aim: import('./editorDesign').Aim;
  gizmo: GizmoFrame;
  decals: Object3D[];
  capture: (() => string) | null;
  capturePortrait: (() => string) | null;
  onPick: (id: string | null) => void;
  editorPick: (id: string | null) => void;
  paint: (x: number, y: number, id: string | null) => void;
};

export function createStory(): HeroStory {
  return {
    progress: 0,
    clientX: 0,
    clientY: 0,
    inside: false,
    pick: false,
    selectedId: null,
    panelAnchor: null,
    featureHold: null,
    featureFrom: 0,
    featureBlend: 1,
    featureHoldScroll: 0,
    galleryHover: false,
    hoveredId: null,
    editor: 0,
    yaw: 0,
    pitch: 0,
    zoom: 1,
    viewer: 0,
    colors: { upper: 'original', sole: 'original', laces: 'original', insole: 'original', accent: 'original' },
    partColors: {},
    prints: [],
    selectedPrintId: null,
    hitPrintId: null,
    aiming: false,
    orbiting: false,
    fitView: false,
    faceSide: 'outer',
    aim: { yaw: 0, pitch: 0, zoom: 1 },
    gizmo: { visible: false, x: 0, y: 0, width: 0, height: 0, rotation: 0, transform: 'none', rightX: 1, rightY: 0, downX: 0, downY: 1 },
    decals: [],
    capture: null,
    capturePortrait: null,
    onPick: () => {},
    editorPick: () => {},
    paint: () => {},
  };
}

export function colorGroup(id: string): keyof StudioColors {
  if (id === 'sole' || id === 'cushion') return 'sole';
  if (id === 'laces' || id === 'buckle') return 'laces';
  if (id === 'insole') return 'insole';
  return 'upper';
}

/** World-space offsets. Toe is -X, up is +Y, the camera side is -Z. */
export const PART_MOTIONS: PartMotion[] = [
  { id: 'sole', mesh: 'Sole_low', offset: [0, -0.105, 0], from: 0, to: 0.62 },
  { id: 'cushion', mesh: 'Cushion_low', offset: [0, -0.048, 0], from: 0.08, to: 0.7 },
  { id: 'insole', mesh: 'Insole_low', offset: [0, 0.042, 0.012], from: 0.18, to: 0.84 },
  { id: 'laces', mesh: 'Shoelace_low', offset: [0, 0.078, -0.012], from: 0.28, to: 0.92 },
  { id: 'tongue', mesh: 'Tongue_low', offset: [0.012, 0.128, 0], from: 0.22, to: 0.88 },
  { id: 'toe', mesh: 'Toe_low', offset: [-0.082, 0.012, 0], from: 0.12, to: 0.78 },
  { id: 'buckle', mesh: 'Buckle_low', offset: [-0.028, 0.052, -0.036], from: 0.3, to: 0.94 },
  { id: 'upper', mesh: 'Wamp_low', offset: [-0.016, 0.02, -0.088], from: 0.1, to: 0.8 },
  { id: 'side', mesh: 'Zig_low', offset: [0.028, 0.018, 0.088], from: 0.1, to: 0.8 },
  { id: 'eyestay', mesh: 'Tibiae_s_low', offset: [0, 0.058, -0.042], from: 0.18, to: 0.86 },
  { id: 'heel', mesh: 'Backside_low', offset: [0.078, 0.02, 0], from: 0.14, to: 0.8 },
  { id: 'collar', mesh: 'Backdrop_top_low', offset: [0.028, 0.098, 0], from: 0.2, to: 0.88 },
  { id: 'counter', mesh: 'Backdrop_02_low', offset: [0.056, 0.032, 0.03], from: 0.16, to: 0.82 },
  { id: 'overlay', mesh: 'Superblok_low', offset: [0, 0.046, -0.056], from: 0.26, to: 0.9 },
];

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

export function phaseOf(progress: number): StoryPhase {
  if (progress >= STORY.storiesEnd) return 'feature';
  if (progress >= STORY.canvasEnd) return 'stories';
  if (progress >= STORY.assembleEnd) return 'canvas';
  if (progress >= STORY.exploreEnd) return 'assemble';
  if (progress >= STORY.explodeEnd) return 'explore';
  if (progress >= STORY.focusEnd) return 'explode';
  if (progress >= STORY.heroEnd) return 'focus';
  return 'hero';
}

export function copyOpacity(progress: number) {
  return 1 - smoothstep((progress - 0.012) / 0.05);
}

export function detailOpacity(progress: number) {
  const fadeIn = smoothstep((progress - (STORY.focusEnd - 0.02)) / 0.035);
  const fadeOut = smoothstep((progress - (STORY.explodeEnd - 0.015)) / 0.03);
  return fadeIn * (1 - fadeOut);
}

export function focusBlend(progress: number) {
  return smoothstep((progress - STORY.heroEnd) / Math.max(STORY.focusEnd - STORY.heroEnd, 0.001));
}

export function assembleBlend(progress: number) {
  if (progress <= STORY.exploreEnd) return 0;
  if (progress >= STORY.assembleEnd) return 1;
  return smoothstep((progress - STORY.exploreEnd) / (STORY.assembleEnd - STORY.exploreEnd));
}

export function openAmount(progress: number) {
  const rising = progress >= STORY.explodeEnd
    ? 1
    : smoothstep((progress - STORY.focusEnd) / (STORY.explodeEnd - STORY.focusEnd));
  return rising * (1 - assembleBlend(progress));
}

export function inviteOpacity(progress: number) {
  const enter = smoothstep((progress - STORY.assembleEnd) / 0.035);
  const leave = smoothstep((progress - (STORY.canvasEnd - 0.045)) / 0.05);
  return clamp01(enter * (1 - leave));
}

/** White shoe held to the right while the canvas invitation is on screen. */
export function canvasAmount(progress: number) {
  const enter = smoothstep((progress - (STORY.assembleEnd - 0.03)) / 0.04);
  if (progress <= STORY.canvasEnd) return enter;
  if (progress >= STORY.storiesEnd) return 0;
  return enter * (1 - smoothstep((progress - STORY.canvasEnd) / (STORY.storiesEnd - STORY.canvasEnd)));
}

export function galleryAmount(progress: number) {
  if (progress <= STORY.canvasEnd) return 0;
  if (progress < STORY.storiesEnd) {
    return smoothstep((progress - STORY.canvasEnd) / (STORY.storiesEnd - STORY.canvasEnd));
  }
  return 1;
}

export type FeatureMix = { from: number; to: number; t: number };

export function visibleFeature(mix: FeatureMix | null) {
  if (!mix) return -1;
  return mix.t > 0.5 ? mix.to : (mix.from >= 0 ? mix.from : mix.to);
}

export function featureMix(
  progress: number,
  hold?: Pick<HeroStory, 'featureHold' | 'featureFrom' | 'featureBlend'> | null,
): FeatureMix | null {
  if (progress < STORY.storiesEnd) return null;
  if (hold?.featureHold != null && hold.featureHold >= 0 && hold.featureHold < FEATURED.length) {
    return {
      from: hold.featureFrom,
      to: hold.featureHold,
      t: smoothstep(Math.min(1, Math.max(0, hold.featureBlend))),
    };
  }
  const span = Math.max(STORY.featureEnd - STORY.storiesEnd, 0.001);
  const scaled = (Math.min(progress, STORY.featureEnd - 0.0001) - STORY.storiesEnd) / span * FEATURED.length;
  const index = Math.min(FEATURED.length - 1, Math.floor(scaled));
  const frac = scaled - index;
  const t = smoothstep(Math.min(frac / 0.38, 1));
  return { from: index === 0 ? -1 : index - 1, to: index, t };
}

export function storiesLine(progress: number, index: 0 | 1) {
  const local = (progress - STORY.canvasEnd) / (STORY.storiesEnd - STORY.canvasEnd);
  const enter = smoothstep((local - index * 0.16) / 0.26);
  const leave = smoothstep((progress - (STORY.storiesEnd - 0.03)) / 0.04);
  return clamp01(enter * (1 - leave));
}

export function lookColor(index: number, partId: string) {
  if (index < 0) return '';
  const look = FEATURED[index];
  if (partId === 'sole' || partId === 'cushion') return look.sole;
  if (partId === 'laces') return look.laces;
  if (partId === 'insole') return look.insole;
  if (ACCENT_PARTS.has(partId)) return look.accent;
  return look.upper;
}

export function partBlend(progress: number, from: number, to: number) {
  const span = Math.max(to - from, 0.001);
  if (progress < STORY.focusEnd) return 0;
  if (progress < STORY.explodeEnd) {
    const local = (progress - STORY.focusEnd) / (STORY.explodeEnd - STORY.focusEnd);
    return smoothstep((local - from) / span);
  }
  if (progress < STORY.exploreEnd) return 1;
  if (progress >= STORY.assembleEnd) return 0;
  const local = (progress - STORY.exploreEnd) / (STORY.assembleEnd - STORY.exploreEnd);
  return 1 - smoothstep((local - (1 - to)) / span);
}

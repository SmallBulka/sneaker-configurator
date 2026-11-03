import type { DesignConfig } from '../../types/design';
import type { FeaturedLook } from './heroStory';

export type EditorMode = 'materials' | 'graphics' | 'details';
export type PrintSide = 'outer' | 'inner';

export type PrintPlacement = {
  id: string;
  partId: string;
  side: PrintSide;
  image: string;
  name: string;
  offsetU: number;
  offsetV: number;
  scale: number;
  scaleX?: number;
  scaleY?: number;
  rotation: number;
};

export type EditorSnapshot = {
  modelId: 'seen';
  partColors: Record<string, string>;
  prints: PrintPlacement[];
};

export type Aim = { yaw: number; pitch: number; zoom: number };

export const EDITOR_MODES: EditorMode[] = ['materials', 'graphics', 'details'];

export const MODE_PARTS: Record<EditorMode, string[]> = {
  materials: ['upper', 'side', 'toe', 'heel', 'sole', 'cushion', 'tongue', 'collar', 'laces', 'insole'],
  graphics: ['side'],
  details: ['laces', 'buckle', 'overlay'],
};

export const PRINTABLE = new Set(['side']);

export const SWATCHES = ['original', '#f4f1ea', '#161616', '#c4473a', '#1f4f86', '#2d6a4f', '#8d5a34'];

const FOCUS: Record<string, Aim> = {
  side: { yaw: 0.22, pitch: 0.04, zoom: 1.38 },
  upper: { yaw: -0.15, pitch: 0.06, zoom: 1.22 },
  toe: { yaw: 0.62, pitch: 0.02, zoom: 1.32 },
  heel: { yaw: -0.78, pitch: 0.02, zoom: 1.28 },
  sole: { yaw: 0.15, pitch: -0.32, zoom: 1.18 },
  cushion: { yaw: 0.2, pitch: -0.22, zoom: 1.16 },
  tongue: { yaw: 0.35, pitch: 0.16, zoom: 1.36 },
  collar: { yaw: -0.45, pitch: 0.14, zoom: 1.24 },
  laces: { yaw: 0.28, pitch: 0.14, zoom: 1.42 },
  insole: { yaw: 0.4, pitch: 0.34, zoom: 1.3 },
  buckle: { yaw: 0.48, pitch: 0.1, zoom: 1.46 },
  overlay: { yaw: 0.18, pitch: 0.08, zoom: 1.34 },
};

export function emptySnapshot(): EditorSnapshot {
  return { modelId: 'seen', partColors: {}, prints: [] };
}

export function partFocus(partId: string, side: PrintSide): Aim {
  const base = FOCUS[partId] ?? { yaw: 0, pitch: 0, zoom: 1.16 };
  if (side === 'inner') return { ...base, yaw: base.yaw + 2.55 };
  return base;
}

export function colorsFromLook(look: FeaturedLook): Record<string, string> {
  const colors: Record<string, string> = {};
  ['upper', 'tongue', 'collar', 'heel', 'counter', 'eyestay'].forEach((id) => {
    colors[id] = look.upper;
  });
  ['side', 'overlay', 'toe', 'buckle'].forEach((id) => {
    colors[id] = look.accent;
  });
  colors.sole = look.sole;
  colors.cushion = look.sole;
  colors.laces = look.laces;
  colors.insole = look.insole;
  return colors;
}

export function printScales(print: PrintPlacement) {
  return {
    x: print.scaleX ?? print.scale ?? 1,
    y: print.scaleY ?? print.scale ?? print.scaleX ?? 1,
  };
}

export function cloneSnapshot(snapshot: EditorSnapshot): EditorSnapshot {
  return {
    modelId: 'seen',
    partColors: { ...snapshot.partColors },
    prints: snapshot.prints.map((print) => ({ ...print })),
  };
}

export function snapshotFromDesign(design: DesignConfig): EditorSnapshot | null {
  if (design.editor?.modelId === 'seen') {
    return {
      modelId: 'seen',
      partColors: { ...design.editor.partColors },
      prints: design.editor.prints.map((print) => ({ ...print })),
    };
  }
  return null;
}

export function designPatch(snapshot: EditorSnapshot, name: string, thumbnail: string): Partial<DesignConfig> {
  return {
    name,
    thumbnail,
    colors: { ...snapshot.partColors },
    decals: snapshot.prints.map((print) => ({
      id: print.id,
      position: [print.offsetU, print.offsetV, print.side === 'outer' ? 0 : 1] as [number, number, number],
      scale: print.scale,
      rotation: print.rotation,
      image: print.image,
    })),
    editor: cloneSnapshot(snapshot),
  };
}

export function toDesignConfig(snapshot: EditorSnapshot, name: string, thumbnail: string): DesignConfig {
  const now = new Date();
  return {
    id: `${now.getTime()}`,
    designer: 'You',
    description: '',
    isPublic: false,
    showInGallery: false,
    materials: {},
    textures: {},
    cameraPosition: [0, 0, 0],
    likes: 0,
    views: 0,
    tags: ['model:seen'],
    style: 'street',
    createdAt: now,
    updatedAt: now,
    ...designPatch(snapshot, name, thumbnail),
  } as DesignConfig;
}

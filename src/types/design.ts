// src/types/design.ts
export interface DesignConfig {
  id: string;
  name: string;
  designer: string;
  description?: string;
  isPublic: boolean;
  showInGallery: boolean;
  colors: {
    [part: string]: string; // "sole": "#FF0000", "body": "#00FF00"
  };
  materials: {
    [part: string]: string;
  };
  textures: {
    [part: string]: string;
  };
  decals: Array<{
    id: string;
    position: [number, number, number];
    scale: number;
    rotation: number;
    image: string;
  }>;
  cameraPosition: [number, number, number];
  thumbnail: string;
  likes: number;
  views: number;
  tags: string[];
  style: 'street' | 'sport' | 'luxury' | 'art';
  createdAt: Date;
  updatedAt: Date;
  editor?: {
    modelId: string;
    partColors: Record<string, string>;
    prints: Array<{
      id: string;
      partId: string;
      side: 'outer' | 'inner';
      image: string;
      name: string;
      offsetU: number;
      offsetV: number;
      scale: number;
      scaleX?: number;
      scaleY?: number;
      rotation: number;
    }>;
  };
}

export interface GalleryDesign extends DesignConfig {
  title: string;
  designer: string;
  avatar: string;
  
}
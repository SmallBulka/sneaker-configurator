import { createContext } from "react";
import type { Texture } from "three";

export interface TextureSettings {
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  repeatX: number;
  repeatY: number;
}

export interface SavedDesign {
  id: string;
  name: string;
  model: string;
  timestamp: Date;
  customization: {
    shoeColor: string;
    shoeColor_R: string;
    laceColor: string;
    laceColor_R: string;
    soleColor: string;
    soleColor_R: string;
    backdropColor: string;
    CushionColor: string;
    InsoleColor: string;
  };
}

export interface CustomizationContextType {
  currentModel: string;
  setCurrentModel: (model: string) => void;
  availableModels: string[];

  isCustomized: boolean;

  shoeColor: string;
  setShoeColor: (color: string) => void;

  shoeColor_R: string;
  setShoeColor_R: (color: string) => void;

  laceColor: string;
  setLaceColor: (color: string) => void;

  laceColor_R: string;
  setLaceColor_R: (color: string) => void;

  soleColor: string;
  setSoleColor: (color: string) => void;

  soleColor_R: string;
  setSoleColor_R: (color: string) => void;

  backdropColor: string;
  setBackdropColor: (color: string) => void;

  CushionColor: string;
  setCushionColor: (color: string) => void;

  InsoleColor: string;
  setInsoleColor: (color: string) => void;

  materialType: "leather" | "fabric" | "suede" | "original";
  setMaterialType: (type: "leather" | "fabric" | "suede" | "original") => void;

  customTexture: Texture | null;
  setCustomTexture: (texture: Texture | null) => void;

  customTexture_R: Texture | null;
  setCustomTexture_R: (texture: Texture | null) => void;

  textureFile: File | null;
  setTextureFile: (file: File | null) => void;

  textureFile_R: File | null;
  setTextureFile_R: (file: File | null) => void;

  textureSettings: TextureSettings;
  setTextureSettings: (settings: TextureSettings) => void;
  updateTextureSetting: (key: keyof TextureSettings, value: number) => void;

  textureSettings_R: TextureSettings;
  setTextureSettings_R: (settings: TextureSettings) => void;
  updateTextureSetting_R: (key: keyof TextureSettings, value: number) => void;

  resetAll: () => void;

  savedDesigns: SavedDesign[];
  saveCurrentDesign: (name: string) => SavedDesign;
  loadDesign: (design: SavedDesign) => void;
  deleteDesign: (designId: string) => void;
  updateDesignName: (designId: string, newName: string) => void;
  getDesignsByModel: (model: string) => SavedDesign[];
  getAllDesigns: () => SavedDesign[];
}

export const CustomizationContext = createContext<CustomizationContextType | undefined>(undefined);

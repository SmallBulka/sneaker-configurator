// import { createContext, useState } from "react";

import { createContext } from "react";
import type { Texture } from "three";





// interface ColorOption {
//   color: string;
//   name: string;
// }

// interface CustomizationContextType {
//   material: string;
//   setMaterial: (material: string) => void;
//   legs: number;
//   setLegs: (legs: number) => void;
//   chairColors: ColorOption[];
//   chairColor: ColorOption;
//   setChairColor: (color: ColorOption) => void;
//   cushionColors: ColorOption[];
//   cushionColor: ColorOption;
//   setCushionColor: (color: ColorOption) => void;
// }

// // const chairColors: ColorOption[] = [
// //   { color: '#8B4513', name: 'Brown Leather' },
// //   { color: '#2F4F4F', name: 'Dark Slate' },
// //   { color: '#800000', name: 'Maroon' },
// //   { color: '#000000', name: 'Black' }
// // ];

// // const cushionColors: ColorOption[] = [
// //   { color: '#FF69B4', name: 'Hot Pink' },
// //   { color: '#1E90FF', name: 'Dodger Blue' },
// //   { color: '#32CD32', name: 'Lime Green' },
// //   { color: '#FFFF00', name: 'Yellow' }
// // ];

// const CustomizationContext = createContext<CustomizationContextType | undefined>(undefined);
// interface CustomizationProviderProps  {
//   children: React.ReactNode;
// }
// export const CustomizationProvider: React.FC<CustomizationProviderProps> = ({ children })  => {
//   const [material, setMaterial] = useState("leather");
//   const [legs, setLegs] = useState(1);
//   const [chairColor, setChairColor] = useState(chairColors[0]);
//   const [cushionColor, setCushionColor] = useState(cushionColors[0]);
//   const value: CustomizationContextType = {
//     material,
//     setMaterial,
//     legs,
//     setLegs,
//     chairColors,
//     chairColor,
//     setChairColor,
//     cushionColors,
//     cushionColor,
//     setCushionColor,
//   };
//   return (
//     <CustomizationContext.Provider
//       value={value}
//     >
//       {children}
//     </CustomizationContext.Provider>
//   );
// };


// export const useCustomization = () => {
//   const context = useContext(CustomizationContext);
//   return context;
// };


// types/customization.ts

// contexts/CustomizationContext.tsx


interface CustomizationContextType  {
  currentModel: string;
  setCurrentModel: (model: string) => void;
  availableModels: string[];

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

  // Текстуры
  customTexture: Texture | null;
  setCustomTexture: (texture: Texture | null) => void;

  textureFile: File | null;
  setTextureFile: (file: File | null) => void;

  // Настройки текстуры
  // textureSettings: TextureSettings;
  // setTextureSettings: (settings: TextureSettings) => void;
  // updateTextureSetting: (key: keyof TextureSettings, value: number) => void;

  resetAll: () => void;
}

// ✅ Убедитесь, что контекст ЭКСПОРТИРУЕТСЯ
export const CustomizationContext = createContext<CustomizationContextType  | undefined>(undefined);

// export const CustomizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const [shoeColor, setShoeColor] = useState('#8B4513');

//   const value = {
//     shoeColor,
//     setShoeColor,
//   };

//   return (
//     <CustomizationContext.Provider value={value}>
//       {children}
//     </CustomizationContext.Provider>
//   );
// };
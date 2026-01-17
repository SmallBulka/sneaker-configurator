

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Texture } from 'three';
import type { TextureSettings, CustomizationContextType } from "./CustomizationContext";
import { CustomizationContext } from './Customization';
interface SavedDesign {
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
interface CustomizationProviderProps {
  children: ReactNode;
  savedDesigns: SavedDesign[];
  saveCurrentDesign: (name: string) => void;
  loadDesign: (design: SavedDesign) => void;
  deleteDesign: (designId: string) => void;
  updateDesignName: (designId: string, newName: string) => void;
  getDesignsByModel: (model: string) => SavedDesign[];
  getAllDesigns: () => SavedDesign[];
}

const originalShoeColor = 'original';
const originalShoeColor_R = 'original';
const originalLaceColor = 'original';
const originalLaceColor_R = 'original';
const originalSoleColor = 'original';
const originalSoleColor_R = 'original';
const originalMaterialType = 'original' as const;
const originalBackdropColor = 'original';
const originalCushionColor = 'original';
const originalInsoleColor = 'original';


const defaultTextureSettings: TextureSettings = {
  scale: 1.0,
  offsetX: 0.0,
  offsetY: 0.0,
  rotation: 0.0,
  repeatX: 1.0,
  repeatY: 1.0
};
const availableModels = ['seen', 'SHOES', 'sneaker'];
export const CustomizationProvider: React.FC<CustomizationProviderProps> = ({ children }) => {
  
  const [currentModel, setCurrentModel] = useState<string>('SHOES');
  const [isCustomized, setIsCustomized] = useState(false);
  const [shoeColor, setShoeColor] = useState(originalShoeColor);
  const [shoeColor_R, setShoeColor_R] = useState(originalShoeColor_R);
  const [laceColor, setLaceColor] = useState(originalLaceColor);
  const [laceColor_R, setLaceColor_R] = useState(originalLaceColor_R);
  const [soleColor, setSoleColor] = useState(originalSoleColor);
  const [soleColor_R, setSoleColor_R] = useState(originalSoleColor);
  const [backdropColor, setBackdropColor] = useState(originalBackdropColor);
  const [CushionColor, setCushionColor] = useState(originalCushionColor);
  const [InsoleColor, setInsoleColor] = useState(originalInsoleColor);
  const [materialType, setMaterialType] = useState<'leather' | 'fabric' | 'suede' | 'original'>(originalMaterialType);
  const [customTexture, setCustomTexture] = useState<Texture | null>(null);
  const [textureFile, setTextureFile] = useState<File | null>(null);
  const [textureSettings, setTextureSettings] = useState<TextureSettings>(defaultTextureSettings);
  const [textureSettings_R, setTextureSettings_R] = useState<TextureSettings>(defaultTextureSettings);
const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  // Загрузка сохраненных дизайнов при инициализации
  useEffect(() => {
    const saved = localStorage.getItem('savedDesigns');
    if (saved) {
      try {
        const designs = JSON.parse(saved);
        const parsedDesigns = designs.map((design: any) => ({
          ...design,
          timestamp: new Date(design.timestamp)
        }));
        setSavedDesigns(parsedDesigns);
      } catch (error) {
        console.error('Error loading saved designs:', error);
      }
    }
  }, []);

  // Функции для работы с дизайнами (определяем ДО использования)
  const getDesignsByModel = useCallback((model: string) => {
    return savedDesigns.filter(design => design.model === model);
  }, [savedDesigns]);

  const getAllDesigns = useCallback(() => {
    return savedDesigns.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [savedDesigns]);

  const saveCurrentDesign = useCallback((name: string) => {
    const newDesign: SavedDesign = {
      id: Date.now().toString(),
      name: name || `Дизайн ${new Date().toLocaleDateString()}`,
      model: currentModel,
      timestamp: new Date(),
      customization: {
        shoeColor,
        shoeColor_R,
        laceColor,
        laceColor_R,
        soleColor,
        soleColor_R,
        backdropColor,
        CushionColor,
        InsoleColor,
      }
    };

    const updatedDesigns = [newDesign, ...savedDesigns];
    setSavedDesigns(updatedDesigns);
    localStorage.setItem('savedDesigns', JSON.stringify(updatedDesigns));
    
    return newDesign;
  }, [currentModel, shoeColor, shoeColor_R, laceColor, laceColor_R, soleColor, soleColor_R, backdropColor, CushionColor, InsoleColor, materialType, savedDesigns]);

  const loadDesign = useCallback((design: SavedDesign) => {
    setCurrentModel(design.model);
    
    setTimeout(() => {
      setShoeColor(design.customization.shoeColor);
      setShoeColor_R(design.customization.shoeColor_R);
      setLaceColor(design.customization.laceColor);
      setLaceColor_R(design.customization.laceColor_R);
      setSoleColor(design.customization.soleColor);
      setSoleColor_R(design.customization.soleColor_R);
      setBackdropColor(design.customization.backdropColor);
      setCushionColor(design.customization.CushionColor);
      setInsoleColor(design.customization.InsoleColor);
      
      setIsCustomized(true);
    }, 100);
  }, [setCurrentModel, setShoeColor, setShoeColor_R, setLaceColor, setLaceColor_R, setSoleColor, setSoleColor_R, setBackdropColor, setCushionColor, setInsoleColor]);

  const deleteDesign = useCallback((designId: string) => {
    const updatedDesigns = savedDesigns.filter(design => design.id !== designId);
    setSavedDesigns(updatedDesigns);
    localStorage.setItem('savedDesigns', JSON.stringify(updatedDesigns));
  }, [savedDesigns]);

  const updateDesignName = useCallback((designId: string, newName: string) => {
    const updatedDesigns = savedDesigns.map(design => 
      design.id === designId ? { ...design, name: newName } : design
    );
    setSavedDesigns(updatedDesigns);
    localStorage.setItem('savedDesigns', JSON.stringify(updatedDesigns));
  }, [savedDesigns]);

  // Функция для обновления отдельных настроек
  const updateTextureSetting = useCallback((key: keyof TextureSettings, value: number) => {
    setTextureSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setIsCustomized(true);
  }, []);



  const handleModelChange = useCallback((model: string) => {
    setCurrentModel(model);
    // Здесь можно добавить логику загрузки сохраненных настроек для каждой модели
  }, []);


  // Функции установки с отслеживанием кастомизации
  const setShoeColorCustom = useCallback((color: string) => {
    setShoeColor(color);
    setIsCustomized(true);
  }, []);
  const setShoeColor_R_Custom = useCallback((color: string) => {
    setShoeColor_R(color);
    setIsCustomized(true);
  }, []);
  const setLaceColorCustom = useCallback((color: string) => {
    setLaceColor(color);
    setIsCustomized(true);
  }, []);

  const setLaceColor_R_Custom = useCallback((color: string) => {
    setLaceColor_R(color);
    setIsCustomized(true);
  }, []);

  const setSoleColorCustom = useCallback((color: string) => {
    setSoleColor(color);
    setIsCustomized(true);
  }, []);

  const setSoleColor_R_Custom = useCallback((color: string) => {
    setSoleColor_R(color);
    setIsCustomized(true);
  }, []);

    const setBackdropColorCustom = useCallback((color: string) => {
    setBackdropColor(color);
    setIsCustomized(true);
  }, []);
  const setCushionColorCustom = useCallback((color: string) => {
    setCushionColor(color);
    setIsCustomized(true);
  }, []);
  const setInsoleColorCustom = useCallback((color: string) => {
    setInsoleColor(color);
    setIsCustomized(true);
  }, []);

  const setMaterialTypeCustom = useCallback((material: 'leather' | 'fabric' | 'suede' | 'original') => {
    setMaterialType(material);
    setIsCustomized(true);
  }, []);

  const setCustomTextureCustom = useCallback((texture: Texture | null) => {
    setCustomTexture(texture);
    setIsCustomized(true);
  }, []);



  const setTextureFileCustom = useCallback((file: File | null) => {
    setTextureFile(file);
    setIsCustomized(true);
  }, []);

  // Функция сброса ВСЕЙ кастомизации
  const resetAll = useCallback(() => {
    // Сбрасываем цвета к оригинальным
    setShoeColor(originalShoeColor);
    setShoeColor_R(originalShoeColor_R);
    setLaceColor(originalLaceColor);
    setLaceColor_R(originalLaceColor_R);
    setSoleColor(originalSoleColor);
    setSoleColor_R(originalSoleColor_R);
    setBackdropColor(originalBackdropColor);
    setCushionColor(originalCushionColor);
    setInsoleColor(originalInsoleColor);


    
    // Сбрасываем материал к оригинальному
    setMaterialType(originalMaterialType);
    
    // Удаляем кастомную текстуру
    if (customTexture) {
      customTexture.dispose();
    }
    setCustomTexture(null);
    setTextureFile(null);
    

    
    // Сбрасываем настройки текстуры

    
    // Сбрасываем флаг кастомизации
    setIsCustomized(false);
    
    console.log('🎯 Вся кастомизация сброшена! Возврат к оригинальной модели.');
  }, [customTexture]);
  

  const value: CustomizationContextType = {
    currentModel,
    setCurrentModel: handleModelChange,
    availableModels,
    isCustomized,
    shoeColor,
    setShoeColor: setShoeColorCustom,
    shoeColor_R,
    setShoeColor_R: setShoeColor_R_Custom,
    laceColor,
    setLaceColor: setLaceColorCustom,
    laceColor_R,
    setLaceColor_R: setLaceColor_R_Custom,
    materialType,
    setMaterialType: setMaterialTypeCustom,
    customTexture,
    setCustomTexture: setCustomTextureCustom,

    textureFile,
    setTextureFile: setTextureFileCustom,

    textureSettings_R,
    setTextureSettings_R,
    textureSettings,
    setTextureSettings,
    updateTextureSetting,
    resetAll,
    soleColor,
    setSoleColor: setSoleColorCustom,
    soleColor_R,
    setSoleColor_R: setSoleColor_R_Custom,
    backdropColor,
    setBackdropColor: setBackdropColorCustom,
    CushionColor,
    setCushionColor: setCushionColorCustom,
    InsoleColor,
    setInsoleColor: setInsoleColorCustom,
    savedDesigns,
    saveCurrentDesign,
    loadDesign,
    deleteDesign,
    updateDesignName,
    getDesignsByModel,
    getAllDesigns,

  };

  return (
    <CustomizationContext.Provider value={value}>
      {children}
    </CustomizationContext.Provider>
  );
};
// pages/CustomizerPage.tsx
import { Canvas } from '@react-three/fiber';

import { useEffect, useState } from 'react';
import { ModelPreloader } from './UI/ModelPreloader';
import Expereints from './Expereints';
import Configurator from './Configurator';
import { ColorPicker } from './Scene3D/ColorPicker';
import { useCustomization } from './contexts/Cust';
import TextureUploader from './PresetSelector/TextureUploader';
import TextureControls from './PresetSelector/TextureControls';


interface CustomizerPageProps {
  model: string;
  onBack: () => void;
}

export function CustomizerPage({ model, onBack }: CustomizerPageProps) {
  const [colorPicker, setColorPicker] = useState<{
    visible: boolean;
    position: { x: number; y: number };
    partType: string;
  } | null>(null);
  const { setCurrentModel, currentModel } = useCustomization();
    const {  customTexture} = useCustomization();

  // Устанавливаем выбранную модель в контекст при загрузке страницы
  useEffect(() => {
    console.log('🔄 Setting model in context:', model);
    setCurrentModel(model);
  }, [model, setCurrentModel]);
const MODELS_CONFIG = {
  'SEEN': { showTexture: true, showColors: true },
  'SHOES': { showTexture: true, showColors: true },
  'Model': { showTexture: false, showColors: true }, // скрыть текстуры
  'sneaker': { showTexture: false, showColors: true }, // скрыть текстуры
};

const modelConfig = MODELS_CONFIG[currentModel] || { 
    showTexture: true, 
    showColors: true 
  };
  return (
<div className='App-canvas'>
  <Canvas dpr={[1, 2]}>
    <color attach="background" args={['#f0f0f0']} />
    <ModelPreloader />
    <Expereints 
      currentModel={currentModel} 
      onPartClick={(data) => setColorPicker({
        visible: true,
        position: data.position,
        partType: data.partType
      })} 
    />

  </Canvas>
    {modelConfig.showTexture && (<div className="configurator-texture">
  {/* Загрузчик текстур */}
        <TextureUploader />
        {/* Загрузчик текстур */}
              {/* Управление текстурой (только если есть текстура) */}
              {customTexture && <TextureControls />}
              </div>
    )}
  {/* Плавающая панель */}
  <div className="floating-configurator">
    <Configurator />
  </div>
      {/* Color Picker */}
      {colorPicker && colorPicker.visible && (
        <ColorPicker
          partType={colorPicker.partType}
          position={colorPicker.position}
          onClose={() => setColorPicker(null)}
        />
      )}
    </div>
  );
}
// pages/CustomizerPage.tsx
import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useState } from 'react';
import { ModelPreloader } from './UI/ModelPreloader';
import Expereints from './Expereints';
import Configurator from './Configurator';
import { ColorPicker } from './Scene3D/ColorPicker';
import { useCustomization } from './contexts/Cust';
import TextureUploader from './PresetSelector/TextureUploader';
import TextureControls, { TexturePreviewHud } from './PresetSelector/TextureControls';

interface CustomizerPageProps {
  model: string;
  onBack: () => void;
}

const MODELS_CONFIG: Record<string, { showTexture: boolean; showColors: boolean }> = {
  seen: { showTexture: true, showColors: true },
  SHOES: { showTexture: true, showColors: true },
  shoes: { showTexture: true, showColors: true },
  sneaker: { showTexture: false, showColors: true },
};

function normalizeModelId(model: string) {
  if (model.toLowerCase() === 'shoes') return 'SHOES';
  return model;
}

export function CustomizerPage({ model, onBack }: CustomizerPageProps) {
  const [colorPicker, setColorPicker] = useState<{
    visible: boolean;
    position: { x: number; y: number };
    partType: string;
  } | null>(null);
  const { setCurrentModel, currentModel, customTexture, customTexture_R } = useCustomization();

  useEffect(() => {
    setCurrentModel(normalizeModelId(model));
  }, [model, setCurrentModel]);

  const handlePartClick = useCallback(
    (data: { position: { x: number; y: number }; partType: string }) => {
      setColorPicker({
        visible: true,
        position: data.position,
        partType: data.partType,
      });
    },
    []
  );

  const modelConfig = MODELS_CONFIG[currentModel] || {
    showTexture: true,
    showColors: true,
  };

  return (
    <div className="App-canvas">
      <button type="button" className="customizer-back-btn" onClick={onBack}>
        ← Назад
      </button>
      <Canvas dpr={[1, 2]}>
        <color attach="background" args={['#f0f0f0']} />
        <ModelPreloader />
        <Expereints currentModel={currentModel} onPartClick={handlePartClick} />
      </Canvas>
      {modelConfig.showTexture && (
        <div className="configurator-texture">
          <TextureUploader />
          {(customTexture || customTexture_R) && <TextureControls />}
        </div>
      )}
      <div className="floating-configurator">
        <Configurator />
      </div>
      {(customTexture || customTexture_R) && <TexturePreviewHud />}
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

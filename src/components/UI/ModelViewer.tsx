import { forwardRef } from "react";
import { useCustomization } from "../contexts/Cust";
import { Model } from "../Model";
import { Seen } from "../Seen";
import { SHOES } from "../SHOES";
// import { Sneakers } from "../Sneakers";


interface ModelProps {
  onPartClick: (data: { position: { x: number; y: number }; partType: string }) => void;
}

export function ModelViewer({ onPartClick }: ModelProps) {
  const { currentModel } = useCustomization();

  console.log('🎯 Model component - Rendering:', currentModel);

  // Выбираем компонент модели на основе currentModel
  switch (currentModel) {
    case 'seen':
      return <Seen onPartClick={onPartClick} />;
      // return <Tshirt onPartClick={onPartClick} />;
    case 'SHOES':
      return <SHOES onPartClick={onPartClick} />;
    case 'sneaker':
      // Если у вас есть компонент для sneaker
      
      return <Model onPartClick={onPartClick} />;

    default:
      return <SHOES onPartClick={onPartClick} />;
    
      
  }
}
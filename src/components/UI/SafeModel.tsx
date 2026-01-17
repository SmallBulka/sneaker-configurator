// components/SafeModel.tsx
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';

interface SafeModelProps {
  modelPath: string;
  onPartClick: (data: { position: { x: number; y: number }; partType: string }) => void;
}

export function SafeModel({ modelPath, onPartClick }: SafeModelProps) {
  const { scene } = useGLTF(modelPath) || {};
  const { camera } = useThree();

  useEffect(() => {
    if (!scene) return;

    console.log('Setting up model from:', modelPath);

    // Настройка модели
    scene.rotation.set(0, Math.PI, 0);
    scene.scale.set(1, 1, 1);
    scene.position.set(0, 0, 0);

    // Настройка камеры
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0, 0);

  }, [scene, camera, modelPath]);

  if (!scene) {
    console.log('Model not loaded yet:', modelPath);
    return null;
  }

  return <primitive object={scene} />;
}
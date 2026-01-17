import { useGLTF } from '@react-three/drei';
import { useEffect } from 'react';

export function ModelPreloader() {
  useEffect(() => {
    const models = [
      './models/Seen.glb',
      './models/SHOES.glb', 
      './models/model.glb'
    ];

    console.log('📥 Preloading all models...');
    
    models.forEach(modelPath => {
      try {
        useGLTF.preload(modelPath);
        console.log('✅ Preloaded:', modelPath);
      } catch (error) {
        console.warn('⚠️ Failed to preload:', modelPath, error);
      }
    });
  }, []);

  return null;
}
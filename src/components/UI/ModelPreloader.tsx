import { useGLTF } from '@react-three/drei';
import { useEffect } from 'react';

const MODEL_PATHS = [
  './models/Seen.glb',
  './models/SHOES.glb',
  './models/model.glb',
] as const;

// Preload once at module load
MODEL_PATHS.forEach((path) => {
  try {
    useGLTF.preload(path);
  } catch {
    // ignore preload failures in non-browser contexts
  }
});

export function ModelPreloader() {
  useEffect(() => {
    MODEL_PATHS.forEach((modelPath) => {
      useGLTF.preload(modelPath);
    });
  }, []);

  return null;
}

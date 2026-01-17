// components/SHOES.tsx
import { useGLTF } from '@react-three/drei';

import type { GLTF } from 'three/examples/jsm/Addons.js';
import * as THREE from 'three'
import { useCustomization } from './contexts/Cust';
import { useMemo, useState } from 'react';
type GLTFResult = GLTF & {
  nodes: {
    SHOE_FINAL001: THREE.Mesh
  }
  materials: {
    TEXTURE: THREE.MeshStandardMaterial
  }
}
interface ShoesProps {
  onPartClick: (data: { position: { x: number; y: number }; partType: string }) => void;
}
export function SHOES({ onPartClick }: ShoesProps) {
  const { nodes, materials } = useGLTF('./models/SHOES.glb') as unknown as GLTFResult;
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  
  const { 
    shoeColor, 
    textureSettings,
    customTexture,

  } = useCustomization();

  // Простой материал с динамическим цветом
  const getMaterial = (color: string, isHovered: boolean) => {
    const material = materials.TEXTURE.clone();
    
    if (color !== 'original') {
      material.color.set(color);
    }
    
    if (isHovered) {
      material.emissive.set(0x00ff00);
      material.emissiveIntensity = 0.3;
    } else {
      material.emissive.set(0x000000);
      material.emissiveIntensity = 0;
    }
    
    material.needsUpdate = true;
    return material;
  };

  const handleClick = (event: any, partType: string) => {
    event.stopPropagation();
    
    onPartClick({
      position: { x: event.clientX, y: event.clientY },
      partType: partType
    });
  };
  const shoeMaterial = useMemo(() => {
      const material = materials.TEXTURE.clone();
      
      if (customTexture) {
        // Используем кастомную текстуру
        material.map = customTexture;
        material.map.wrapS = THREE.RepeatWrapping;
        material.map.wrapT = THREE.RepeatWrapping;
        
        material.map.repeat.set(
          textureSettings.repeatX / textureSettings.scale,
          textureSettings.repeatY / textureSettings.scale
        );
        material.map.offset.set(textureSettings.offsetX, textureSettings.offsetY);
        material.map.rotation = THREE.MathUtils.degToRad(textureSettings.rotation);
        
        material.color.set(0xFFFFFF); // Белый цвет для текстуры
        
      } else if (shoeColor !== 'original') {
        // Используем кастомный цвет
        material.color.set(shoeColor);
      } else {
        // Возвращаем оригинальный материал
        return materials.TEXTURE;
      }
      
      // Подсветка при наведении
      if (hoveredPart === 'main') {
        material.emissive.set(0x00ff00);
        material.emissiveIntensity = 0.3;
      } else {
        material.emissive.set(0x000000);
        material.emissiveIntensity = 0;
      }
      
      material.needsUpdate = true;
      return material;
    }, [
      shoeColor, 
      materials.TEXTURE, 
      customTexture, 
      textureSettings, 
      hoveredPart
    ]);
  const handlePointerEnter = (partType: string) => {
    setHoveredPart(partType);
  };

  const handlePointerLeave = () => {
    setHoveredPart(null);
  };

  return (
    <group  dispose={null}>
      <mesh geometry={nodes.SHOE_FINAL001.geometry} material={shoeMaterial} position={[7.112, -0.088, -5.975]}        onClick={(e) => handleClick(e, 'main')}
        onPointerEnter={() => handlePointerEnter('main')}
        onPointerLeave={handlePointerLeave} />
      
    </group>
    
  );
}

useGLTF.preload('./models/SHOES.glb');
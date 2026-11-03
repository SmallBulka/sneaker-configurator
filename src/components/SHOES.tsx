// components/SHOES.tsx
import { useGLTF } from '@react-three/drei';
import type { GLTF } from 'three/examples/jsm/Addons.js';
import * as THREE from 'three';
import { useCustomization } from './contexts/Cust';
import { useEffect, useMemo, useState } from 'react';

type GLTFResult = GLTF & {
  nodes: {
    SHOE_FINAL001: THREE.Mesh;
  };
  materials: {
    TEXTURE: THREE.MeshStandardMaterial;
  };
};

interface ShoesProps {
  onPartClick: (data: { position: { x: number; y: number }; partType: string }) => void;
}

export function SHOES({ onPartClick }: ShoesProps) {
  const { nodes, materials } = useGLTF('./models/SHOES.glb') as unknown as GLTFResult;
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const { shoeColor, textureSettings, customTexture } = useCustomization();

  const shoeMaterial = useMemo(() => {
    if (!customTexture && shoeColor === 'original' && hoveredPart !== 'main') {
      return materials.TEXTURE;
    }

    const material = materials.TEXTURE.clone();

    if (customTexture) {
      material.map = customTexture;
      material.map.wrapS = THREE.RepeatWrapping;
      material.map.wrapT = THREE.RepeatWrapping;
      material.map.repeat.set(
        textureSettings.repeatX / textureSettings.scale,
        textureSettings.repeatY / textureSettings.scale
      );
      material.map.offset.set(textureSettings.offsetX, textureSettings.offsetY);
      material.map.rotation = THREE.MathUtils.degToRad(textureSettings.rotation);
      material.color.set(0xffffff);
    } else if (shoeColor !== 'original') {
      material.color.set(shoeColor);
    }

    if (hoveredPart === 'main') {
      material.emissive.set(0x00ff00);
      material.emissiveIntensity = 0.3;
    } else {
      material.emissive.set(0x000000);
      material.emissiveIntensity = 0;
    }

    material.needsUpdate = true;
    return material;
  }, [shoeColor, materials.TEXTURE, customTexture, textureSettings, hoveredPart]);

  useEffect(() => {
    return () => {
      if (shoeMaterial !== materials.TEXTURE) {
        shoeMaterial.dispose();
      }
    };
  }, [shoeMaterial, materials.TEXTURE]);

  const handleClick = (event: any, partType: string) => {
    event.stopPropagation();
    onPartClick({
      position: { x: event.clientX, y: event.clientY },
      partType,
    });
  };

  return (
    <group dispose={null}>
      <mesh
        geometry={nodes.SHOE_FINAL001.geometry}
        material={shoeMaterial}
        onClick={(e) => handleClick(e, 'main')}
        onPointerEnter={() => setHoveredPart('main')}
        onPointerLeave={() => setHoveredPart(null)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      />
    </group>
  );
}

useGLTF.preload('./models/SHOES.glb');

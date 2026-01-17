// src/components/DesignViewer3D.tsx
import React, { useRef, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import type { GLTF } from 'three/examples/jsm/Addons.js';
import { useCustomization } from './contexts/Cust';
import { useMemo, useState } from 'react';


interface DesignConfig {
  colors: {
    [part: string]: string;
  };
  materials: {
    [part: string]: string;
  };
  cameraPosition: [number, number, number];
}

interface DesignViewer3DProps {
  design: DesignConfig;
  className?: string;
}

// Типы для вашей модели
type GLTFResult = GLTF & {
  nodes: {
    Backdrop_02_low: THREE.Mesh
    Backdrop_top_low: THREE.Mesh
    Backside_low: THREE.Mesh
    Buckle_low: THREE.Mesh
    Cushion_low: THREE.Mesh
    Insole_low: THREE.Mesh
    Shoelace_low: THREE.Mesh
    Sole_low: THREE.Mesh
    Superblok_low: THREE.Mesh
    Tibiae_s_low: THREE.Mesh
    Toe_low: THREE.Mesh
    Tongue_low: THREE.Mesh
    Wamp_low: THREE.Mesh
    Zig_low: THREE.Mesh
    Backdrop_02_low_2: THREE.Mesh
    Backdrop_top_low_2: THREE.Mesh
    Backside_low_2: THREE.Mesh
    Buckle_low_2: THREE.Mesh
    Cushion_low_2: THREE.Mesh
    Insole_low_2: THREE.Mesh
    Shoelace_low_2: THREE.Mesh
    Sole_low_2: THREE.Mesh
    Superblok_low_2: THREE.Mesh
    Tibiae_s_low_2: THREE.Mesh
    Toe_low_2: THREE.Mesh
    Tongue_low_2: THREE.Mesh
    Wamp_low_2: THREE.Mesh
    Zig_low_2: THREE.Mesh
    SHOE_FINAL001: THREE.Mesh;
  };
  materials: {
    Seen_L: THREE.MeshStandardMaterial;
    TEXTURE: THREE.MeshStandardMaterial;
    Seen_R: THREE.MeshStandardMaterial;
  };
  animations: THREE.AnimationClip[];
};

// Компонент кроссовка с детализированной моделью
const DetailedSneakerModel: React.FC<{ design: DesignConfig }> = ({ design }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { nodes, materials } = useGLTF('./models/Seen.glb') as unknown as GLTFResult;

  useFrame((state) => {
    if (groupRef.current) {
      // Плавное вращение
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  // Создаем материалы для разных частей кроссовка
  const mainMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.body || '#3498db');
    material.roughness = 0.6;
    material.metalness = 0.3;
    material.needsUpdate = true;
    return material;
  }, [design.colors.body, materials.Seen_L]);

  const soleMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.sole || '#2c3e50');
    material.roughness = 0.8;
    material.metalness = 0.1;
    material.needsUpdate = true;
    return material;
  }, [design.colors.sole, materials.Seen_L]);

  const lacesMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.laces || '#ffffff');
    material.roughness = 0.3;
    material.metalness = 0.0;
    material.needsUpdate = true;
    return material;
  }, [design.colors.laces, materials.Seen_L]);

  const backdropMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.backdrop || '#9b59b6');
    material.roughness = 0.7;
    material.metalness = 0.2;
    material.needsUpdate = true;
    return material;
  }, [design.colors.backdrop, materials.Seen_L]);

  const cushionMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.cushion || '#e74c3c');
    material.roughness = 0.5;
    material.metalness = 0.1;
    material.needsUpdate = true;
    return material;
  }, [design.colors.cushion, materials.Seen_L]);

  const insoleMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.insole || '#f1c40f');
    material.roughness = 0.6;
    material.metalness = 0.0;
    material.needsUpdate = true;
    return material;
  }, [design.colors.insole, materials.Seen_L]);

  // Материалы для правого кроссовка
  const mainMaterial_R = useMemo(() => {
    const material = materials.Seen_R.clone();
    material.color.set(design.colors.body || '#3498db');
    material.roughness = 0.6;
    material.metalness = 0.3;
    material.needsUpdate = true;
    return material;
  }, [design.colors.body, materials.Seen_R]);

  const soleMaterial_R = useMemo(() => {
    const material = materials.Seen_R.clone();
    material.color.set(design.colors.sole || '#2c3e50');
    material.roughness = 0.8;
    material.metalness = 0.1;
    material.needsUpdate = true;
    return material;
  }, [design.colors.sole, materials.Seen_R]);

  const lacesMaterial_R = useMemo(() => {
    const material = materials.Seen_R.clone();
    material.color.set(design.colors.laces || '#ffffff');
    material.roughness = 0.3;
    material.metalness = 0.0;
    material.needsUpdate = true;
    return material;
  }, [design.colors.laces, materials.Seen_R]);

  return (
    <group ref={groupRef} scale={[0.01, 0.01, 0.01]} rotation={[Math.PI / 2, 0, 0]}>


      {/* Правый кроссовок */}
      <group>
        <mesh geometry={nodes.Backdrop_02_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Backdrop_top_low_2.geometry} material={backdropMaterial} />
        <mesh geometry={nodes.Backside_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Buckle_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Cushion_low_2.geometry} material={cushionMaterial} />
        <mesh geometry={nodes.Insole_low_2.geometry} material={insoleMaterial} />
        <mesh geometry={nodes.Shoelace_low_2.geometry} material={lacesMaterial_R} />
        <mesh geometry={nodes.Sole_low_2.geometry} material={soleMaterial_R} />
        <mesh geometry={nodes.Superblok_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Tibiae_s_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Toe_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Tongue_low_2.geometry} material={cushionMaterial} />
        <mesh geometry={nodes.Wamp_low_2.geometry} material={materials.Seen_R} />
        <mesh geometry={nodes.Zig_low_2.geometry} material={mainMaterial_R} />
      </group>
    </group>
  );
};

// Упрощенная версия (если нужна более простая настройка)
const SimpleSneakerModel: React.FC<{ design: DesignConfig }> = ({ design }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { nodes, materials } = useGLTF('./models/Seen.glb') as unknown as GLTFResult;

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  // Основной материал для всей обуви
  const primaryMaterial = useMemo(() => {
    const material = materials.Seen_L.clone();
    material.color.set(design.colors.body || '#3498db');
    material.roughness = 0.6;
    material.metalness = 0.3;
    material.needsUpdate = true;
    return material;
  }, [design.colors.body, materials.Seen_L]);

  const primaryMaterial_R = useMemo(() => {
    const material = materials.Seen_R.clone();
    material.color.set(design.colors.body || '#3498db');
    material.roughness = 0.6;
    material.metalness = 0.3;
    material.needsUpdate = true;
    return material;
  }, [design.colors.body, materials.Seen_R]);

  return (
    <group ref={groupRef} scale={[0.01, 0.01, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
      {/* Левый кроссовок - все одним материалом */}
      <group position={[0.004, 0, 0.171]}>
        <mesh geometry={nodes.Backdrop_02_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Backdrop_top_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Backside_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Buckle_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Cushion_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Insole_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Shoelace_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Sole_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Superblok_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Tibiae_s_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Toe_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Tongue_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Wamp_low.geometry} material={primaryMaterial} />
        <mesh geometry={nodes.Zig_low.geometry} material={primaryMaterial} />
      </group>

      {/* Правый кроссовок - все одним материалом */}
      <group>
        <mesh geometry={nodes.Backdrop_02_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Backdrop_top_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Backside_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Buckle_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Cushion_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Insole_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Shoelace_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Sole_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Superblok_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Tibiae_s_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Toe_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Tongue_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Wamp_low_2.geometry} material={primaryMaterial_R} />
        <mesh geometry={nodes.Zig_low_2.geometry} material={primaryMaterial_R} />
      </group>
    </group>
  );
};

export const DesignViewer3D: React.FC<DesignViewer3DProps> = ({ design, className }) => {
  return (
    <div className={`design-viewer-3d ${className}`}>
      <Canvas 
        camera={{ 
          position: design.cameraPosition || [2, 1.5, 3], 
          fov: 5
        }}
        shadows
      >
        {/* <color attach="background" args={['#f8f9fa']} /> */}
        
        {/* Освещение */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={1.2}
        />
        <pointLight position={[-3, 3, -3]} intensity={0.5} />
        <hemisphereLight intensity={0.3} />
        
        {/* Модель кроссовка - выбирайте DetailedSneakerModel или SimpleSneakerModel */}
        <DetailedSneakerModel design={design} />
        
        {/* Управление */}
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={0.5}
          maxDistance={10}
          autoRotate={true}
          autoRotateSpeed={0.8}
        />
        
        {/* Окружение */}
        <Environment preset="city" />
        
        {/* Пол для теней */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.2} />
        </mesh>
      </Canvas>
    </div>
  );
};

// Предзагрузка модели
useGLTF.preload('./models/Seen.glb');
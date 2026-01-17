// // src/components/DesignViewer3D.tsx
// import React, { useRef,  } from 'react';
// import { Canvas, useFrame } from '@react-three/fiber';
// import { OrbitControls, Environment } from '@react-three/drei';
// import * as THREE from 'three';
// import { useGLTF } from '@react-three/drei';
// import type { GLTF } from 'three/examples/jsm/Addons.js';
// import { useMemo } from 'react';


// interface DesignConfig {
//   colors: {
//     [part: string]: string;
//   };
//   materials: {
//     [part: string]: string;
//   };
//   cameraPosition: [number, number, number];
// }

// interface DesignViewer3D_copyProps {
//   design: DesignConfig;
//   className?: string;
// }

// // Типы для вашей модели
// type GLTFResult = GLTF & {
//   nodes: {
//     SHOE_FINAL001: THREE.Mesh;
//   };
//   materials: {
//     TEXTURE: THREE.MeshStandardMaterial;
//   };
// };

// // Компонент кроссовка с вашей реальной моделью
// const SneakerModel: React.FC<{ design: DesignConfig }> = ({ design }) => {
//   const groupRef = useRef<THREE.Group>(null);
//   const { nodes, materials } = useGLTF('./models/SHOES.glb') as unknown as GLTFResult;

//   useFrame((state) => {
//     if (groupRef.current) {
//       // Плавное вращение
//       groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
//     }
//   });

//   // Создаем кастомный материал на основе дизайна
//   const customMaterial = useMemo(() => {
//     const material = materials.TEXTURE.clone();
    
//     // Применяем цвета из дизайна к разным частям
//     // В реальном проекте вам нужно будет определить какие вершины к каким частям относятся
//     if (design.colors.body) {
//       material.color.set(design.colors.body);
//     }
    
//     // Настройки материала
//     material.roughness = 0.7;
//     material.metalness = 0.2;
//     material.needsUpdate = true;
    
//     return material;
//   }, [design.colors, materials.TEXTURE]);

//   return (
//     <group ref={groupRef} scale={[0.8, 0.8, 0.8]} position={[0, -1, 0]}>
//       <mesh 
//         geometry={nodes.SHOE_FINAL001.geometry} 
//         material={customMaterial}
//         rotation={[0, Math.PI, 0]} // Поворачиваем для лучшего обзора
//       />
//     </group>
//   );
// };

// // Альтернативная версия с разделением на части (если нужно раскрашивать разные части)
// const AdvancedSneakerModel: React.FC<{ design: DesignConfig }> = ({ design }) => {
//   const groupRef = useRef<THREE.Group>(null);
//   const { nodes, materials } = useGLTF('./models/SHOES.glb') as unknown as GLTFResult;

//   useFrame((state) => {
//     if (groupRef.current) {
//       groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
//     }
//   });

//   // Создаем материалы для разных частей
//   const soleMaterial = useMemo(() => {
//     const material = materials.TEXTURE.clone();
//     material.color.set(design.colors.sole || '#2c3e50');
//     material.roughness = 0.8;
//     material.metalness = 0.1;
//     material.needsUpdate = true;
//     return material;
//   }, [design.colors.sole, materials.TEXTURE]);

//   const bodyMaterial = useMemo(() => {
//     const material = materials.TEXTURE.clone();
//     material.color.set(design.colors.body || '#3498db');
//     material.roughness = 0.6;
//     material.metalness = 0.3;
//     material.needsUpdate = true;
//     return material;
//   }, [design.colors.body, materials.TEXTURE]);

//   const detailsMaterial = useMemo(() => {
//     const material = materials.TEXTURE.clone();
//     material.color.set(design.colors.details || '#e74c3c');
//     material.roughness = 0.5;
//     material.metalness = 0.4;
//     material.needsUpdate = true;
//     return material;
//   }, [design.colors.details, materials.TEXTURE]);

//   return (
//     <group ref={groupRef} scale={[0.8, 0.8, 0.8]} position={[0, -1, 0]}>
//       {/* Вся модель одним материалом (простая версия) */}
//       <mesh 
//         geometry={nodes.SHOE_FINAL001.geometry} 
//         material={bodyMaterial}
//         rotation={[0, Math.PI, 0]}
//       />
//     </group>
//   );
// };

// // Версия с мульти-материалами (если модель разделена на части)
// const MultiMaterialSneakerModel_copy: React.FC<{ design: DesignConfig }> = ({ design }) => {
//   const groupRef = useRef<THREE.Group>(null);
//   const { nodes, materials } = useGLTF('./models/SHOES.glb') as unknown as GLTFResult;

//   useFrame((state) => {
//     if (groupRef.current) {
//       groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
//     }
//   });

//   // Если ваша модель имеет несколько мешей, можно раскрашивать их отдельно
//   // Например:
//   const mainMaterial = useMemo(() => {
//     const material = materials.TEXTURE.clone();
//     material.color.set(design.colors.body || '#3498db');
//     material.needsUpdate = true;
//     return material;
//   }, [design.colors.body, materials.TEXTURE]);

//   return (
//     <group ref={groupRef} scale={[0.8, 0.8, 0.8]} position={[0, -1, 0]}>
//       {/* Основная часть */}
//       <mesh 
//         geometry={nodes.SHOE_FINAL001.geometry} 
//         material={mainMaterial}
//         rotation={[0, Math.PI, 0]}
//       />
      
//       {/* Если есть другие части модели, добавляйте их здесь */}
//       {/* <mesh geometry={nodes.sole.geometry} material={soleMaterial} />
//       <mesh geometry={nodes.laces.geometry} material={lacesMaterial} /> */}
//     </group>
//   );
// };

// export const DesignViewer3D_copyProps: React.FC<DesignViewer3DProps> = ({ design, className }) => {
//   return (
//     <div className={`design-viewer-3d ${className}`}>
//       <Canvas 
//         camera={{ 
//           position: design.cameraPosition || [3, 2, 5], 
//           fov: 45 
//         }}
//         shadows
//       >
//         <color attach="background" args={['#f0f0f0']} />
        
//         {/* Освещение */}
//         <ambientLight intensity={0.6} />
//         <directionalLight
//           position={[5, 5, 5]}
//           intensity={1}
//           castShadow
//           shadow-mapSize-width={2048}
//           shadow-mapSize-height={2048}
//         />
//         <pointLight position={[-5, 5, -5]} intensity={0.5} />
        
//         {/* Модель кроссовка */}
//         <SneakerModel design={design} />
        
//         {/* Управление */}
//         <OrbitControls 
//           enablePan={true}
//           enableZoom={true}
//           enableRotate={true}
//           minDistance={2}
//           maxDistance={10}
//           autoRotate={true}
//           autoRotateSpeed={0.5}
//         />
        
//         {/* Окружение */}
//         <Environment preset="city" />
        
//         {/* Пол для теней */}
//         <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
//           <planeGeometry args={[10, 10]} />
//           <shadowMaterial opacity={0.3} />
//         </mesh>
//       </Canvas>
//     </div>
//   );
// };

// // Предзагрузка модели
// useGLTF.preload('./models/SHOES.glb');
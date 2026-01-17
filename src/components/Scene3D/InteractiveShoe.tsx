// import React, { useState, useMemo } from 'react';
// import { useThree, useFrame } from '@react-three/fiber';

// import * as THREE from 'three';
// import { Seen } from '../Seen';

// interface InteractiveShoeProps {
//   onShowColorPicker: (position: { x: number; y: number }, onColorSelect: (color: string) => void) => void;
//   onShowHoverTooltip?: (text: string, position: { x: number; y: number }) => void;
//   onHideHoverTooltip?: () => void;
// }

// export function InteractiveShoe({ 
//   onShowColorPicker, 
//   onShowHoverTooltip, 
//   onHideHoverTooltip 
// }: InteractiveShoeProps) {
//   const { raycaster, camera, scene, } = useThree();
//   const [hoveredObject, setHoveredObject] = useState<THREE.Object3D | null>(null);
  
//   // Материал для подсветки
//   const highlightMaterial = useMemo(() => 
//     new THREE.MeshBasicMaterial({ 
//       color: 0x00ff00, 
//       transparent: true, 
//       opacity: 0.3 
//     }), []);

//   useFrame(() => {
//     raycaster.setFromCamera({ x: 0, y: 0, z: 0 }, camera);
//   });

//   const handleClick = (event: any) => {
//     event.stopPropagation();
//     const object = event.object;
//     const partName = object.name || object.parent?.name || 'unknown';
//     onPartSelect(partName, object);
//   };

//   const handlePointerMove = (event: any) => {
//     event.stopPropagation();
    
//     const intersects = raycaster.intersectObjects(scene.children, true);
    
//     if (intersects.length > 0) {
//       const object = intersects[0].object;
//       const partName = object.name || object.parent?.name || 'unknown';
      
//       setHoveredObject(object);
//       onPartHover(partName);
//     } else {
//       setHoveredObject(null);
//       onPartHover(null);
//     }
//   };

//   return (
//     <group>
//       <Seen 
//         position={[0, 0, 0]}
//         scale={1} 
//         rotation={[0, Math.PI / 4, 0]}
//         onClick={handleClick}
//         onPointerMove={handlePointerMove}
//       />
      
//       {/* Подсветка выбранного элемента */}
//       {hoveredObject && (
//         <mesh 
//           geometry={hoveredObject.geometry} 
//           material={highlightMaterial}
//           position={hoveredObject.position}
//           rotation={hoveredObject.rotation}
//           scale={hoveredObject.scale}
//         />
//       )}
//     </group>
//   );
// }
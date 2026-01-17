import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from 'three'

const AdaptiveFloor = ({ modelRef, offset = 0.1 }) => {
  const floorRef = useRef();
  const { scene } = useThree();

  useFrame(() => {
    if (!modelRef.current || !floorRef.current) return;

    const box = new THREE.Box3().setFromObject(modelRef.current);
    
    if (box.isEmpty()) return;

    // Вычисляем позицию пола
    const floorY = box.min.y - offset;
    floorRef.current.position.y = floorY;

    // Масштабируем пол в зависимости от размера модели
    const modelSize = new THREE.Vector3();
    box.getSize(modelSize);
    const floorSize = Math.max(modelSize.x, modelSize.z) * 2;
    
    floorRef.current.scale.set(floorSize, floorSize, 1);
  });

  return (
    <mesh ref={floorRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial 
        color="#f0f0f0" 
        roughness={0.8}
        metalness={0.2}
      />
    </mesh>
  );
};

export default AdaptiveFloor;
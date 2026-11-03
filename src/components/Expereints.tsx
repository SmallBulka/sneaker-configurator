import { MeshReflectorMaterial, OrbitControls, Stage } from "@react-three/drei"
import { Suspense } from "react"
import { ModelViewer } from "./UI/ModelViewer";

interface ExpereintsProps {
  currentModel: string;
  onPartClick: (data: { position: { x: number; y: number }; partType: string }) => void;
}

const FLOOR_POSITIONS: Record<string, number> = {
  seen: -0.11,
  SHOES: -2.2,
  shoes: -2.2,
  sneaker: -1.5,
};

const Expereints: React.FC<ExpereintsProps> = ({ currentModel, onPartClick }) => {
  const floorY = FLOOR_POSITIONS[currentModel] ?? -2;

  return (
    <>
      <Stage environment={"city"} intensity={0.6} shadows>
        <Suspense fallback={null}>
          <ModelViewer key={currentModel} onPartClick={onPartClick} />
        </Suspense>
      </Stage>

      <OrbitControls
        makeDefault
        enableZoom={true}
        enablePan={true}
        enableRotate={true}
        zoomSpeed={0.6}
        panSpeed={0.5}
        rotateSpeed={0.8}
        minDistance={0.5}
        maxDistance={12}
        maxPolarAngle={Math.PI / 2.2}
        minPolarAngle={0}
        target={[0, 1, 0]}
        autoRotate={false}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position-y={floorY}>
        <planeGeometry args={[170, 170]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={2048}
          mixBlur={1}
          mixStrength={40}
          roughness={1}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          metalness={0.5}
          color="#444444"
        />
      </mesh>
    </>
  );
};

export default Expereints;

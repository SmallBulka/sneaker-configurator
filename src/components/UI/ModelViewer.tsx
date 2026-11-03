import { useCustomization } from "../contexts/Cust";
import { Model } from "../Model";
import { Seen } from "../Seen";
import { SHOES } from "../SHOES";

interface ModelProps {
  onPartClick: (data: { position: { x: number; y: number }; partType: string }) => void;
}

function normalizeModelId(model: string) {
  if (model.toLowerCase() === "shoes") return "SHOES";
  return model;
}

export function ModelViewer({ onPartClick }: ModelProps) {
  const { currentModel } = useCustomization();
  const modelId = normalizeModelId(currentModel);

  switch (modelId) {
    case "seen":
      return <Seen onPartClick={onPartClick} />;
    case "SHOES":
      return <SHOES onPartClick={onPartClick} />;
    case "sneaker":
      return <Model onPartClick={onPartClick} />;
    default:
      console.warn(`Unknown model id: ${currentModel}`);
      return null;
  }
}

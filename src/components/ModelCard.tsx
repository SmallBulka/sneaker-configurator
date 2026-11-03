
interface Model {
  id: string;
  name: string;
  price?: string;
  image: string;
  description?: string;
}

interface ModelCardProps {
  model: Model;
  onClick: () => void;
}

export function ModelCard({ model, onClick }: ModelCardProps) {
  return (
    <div className="model-card" onClick={onClick}>
      <div className="model-card__image">
        <img src={model.image} alt={model.name} />
        <div className="model-card__overlay">
          <span className="customize-btn">Кастомизировать</span>
        </div>
      </div>
      
      {/* <div className="model-card__info"> */}
        {/* <h3>{model.name}</h3> */}
        {/* <p>{model.description}</p> */}
        {/* <span className="model-card__price">{model.price}</span> */}
      {/* </div> */}
    </div>
  );
}
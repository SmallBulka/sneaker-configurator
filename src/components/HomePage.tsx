
import { useEffect } from "react";
import { ModelCard } from "./ModelCard";


interface HomePageProps {
  onModelSelect: (model: string) => void;
}

const MODELS = [
  {
    id: 'seen',
    name: 'SEEN Model',
    // price: '$129',
    image: '/models/previews/seen-preview.png',
    // description: 'Стильные кроссовки для повседневной носки'
  },
  {
    id: 'shoes',
    name: 'Running Shoes',
    // price: '$149',
    image: '/models/previews/shoes-preview.png',
    // description: 'Профессиональные беговые кроссовки'
  },
  {
    id: 'sneaker',
    name: 'Red Fox',
    // price: '$139',
    image: '/models/previews/sneaker-preview.png',
    // description: 'Ультралегкие кроссовки премиум класса'
  }
];

export function HomePage({ onModelSelect }: HomePageProps) {
  // Добавьте этот код для анимации при появлении в viewport
useEffect(() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.1 });

  const grid = document.querySelector('.models-grid');
  if (grid) observer.observe(grid);

  return () => observer.disconnect();
}, []);
  return (
    <div className="home-page">
  <div className="models-grid">
    <div className="home-page__bottom-text home-page__text-1">
      <h3 className="home-page__title-card">Art Duo Custom: Два холста для вашего творчества</h3>
      <p className="home-page__text-card">Зачем выбирать один стиль, когда можно иметь два? 
        3D-конструктор с раздельной настройкой левого и правого кроссовка. 
        Создайте уникальную пару, отражающую ваш стиль. 
        Меняйте цвета 8 элементов, наносите собственные изображения.
         </p>
    </div>
    <ModelCard
      key={MODELS[0].id}
      model={MODELS[0]}
      onClick={() => onModelSelect(MODELS[0].id)}
    />
    {/* <ModelCard
      key={MODELS[1].id}
      model={MODELS[1]}
      onClick={() => onModelSelect(MODELS[1].id)}
    /> */}
    {/* <div className="home-page__bottom-text home-page__text-2">
      <h3 className="home-page__title-card">Total Look: ваш принт от шнурков до подошвы</h3>
      <p className="home-page__text-card">Превратите обувь в произведение искусства! 
        Наносите изображение на всю поверхность — от носка до пятки. 
        Фотографии, граффити, абстракции или цифровые узоры. 
        Экспериментируйте с масштабом, повторением и углом нанесения.
         </p>
    </div> */}
    <div className="home-page__bottom-text home-page__text-2">
      <h3 className="home-page__title-card">Performance Pro: Цвет вашей победы</h3>
      <p className="home-page__text-card">Создайте цветовую схему, которая заряжает на свершения!
        Профессиональные спортивные кроссовки с модульной системой окраски. 
        Выберите базовый цвет и акценты для оптимизации визуального восприятия.
         </p>
    </div>
    <ModelCard
      key={MODELS[2].id}
      model={MODELS[2]}
      onClick={() => onModelSelect(MODELS[2].id)}
    />
  </div>
</div>
    
  );
}
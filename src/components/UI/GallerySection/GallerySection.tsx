import React, { useState, useEffect, useRef, useCallback } from 'react';
import './GallerySection.css';

import { useGallery } from '../../../hooks/useGallery';
import { useDesigns } from '../../../hooks/useDesigns';
import { designConfigToGalleryItem } from '../../../utils/designAdapter';
import { DesignViewer3D } from '../../DesignViewer3D';
// import { DesignViewer3D_copyProps } from '../../DesignViewer3D_copy';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useModal } from '../../../contexts/ModalContext';

interface GalleryItem {
  id: number;
  title: string;
  designer: string;
  avatar: string;
  image: string;
  likes: number;
  views: number;
  colors: string[];
  tags: string[];
  createdAt: string;
  style: 'street' | 'sport' | 'luxury' | 'art';
}

const GallerySection: React.FC = () => {
  // Redux состояния
  const { 
    designs: reduxDesigns, 
    filters, 
    designs: galleryDesigns,
    loadGalleryDesigns,
    updateFilters, 
    likeDesign,
    loadDemoGalleryData 
  } = useGallery();
  
  const { createDesign, currentDesign, toggleGalleryVisibility } = useDesigns();
  const { openModal, closeModal } = useModal();
  
  // Локальные состояния
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibleCards, setVisibleCards] = useState<number[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  // Преобразуем данные из Redux в формат GalleryItem
const galleryItems: GalleryItem[] = galleryDesigns.map(designConfigToGalleryItem);

  const categories = [
    { id: 'all', name: 'Все работы', count: galleryItems.length },
    { id: 'street', name: 'Уличный стиль', count: galleryItems.filter(item => item.style === 'street').length },
    { id: 'sport', name: 'Спорт', count: galleryItems.filter(item => item.style === 'sport').length },
    { id: 'luxury', name: 'Премиум', count: galleryItems.filter(item => item.style === 'luxury').length },
    { id: 'art', name: 'Арт-дизайн', count: galleryItems.filter(item => item.style === 'art').length }
  ];

  const filteredItems = selectedCategory === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.style === selectedCategory);

  // Загрузка демо данных при первом рендере
  useEffect(() => {
    if (galleryItems.length === 0) {
      loadDemoGalleryData();
    }
  }, []);

  // Синхронизация фильтров Redux с локальным состоянием
  useEffect(() => {
    if (filters.style !== 'all' && filters.style !== selectedCategory) {
      setSelectedCategory(filters.style);
    }
  }, [filters.style]);

  // Обработчик смены категории
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    updateFilters({ style: categoryId });
  };

  // Обработчик лайка
  const handleLike = (itemId: number) => {
    likeDesign(itemId.toString());
  };

  // Сохранение текущего дизайна из редактора
  const handleSaveCurrentDesign = () => {
    if (currentDesign) {
      createDesign({
        ...currentDesign,
        name: `Мой дизайн ${new Date().toLocaleDateString()}`,
        designer: "Вы",
        isPublic: true,
        likes: 0,
        views: 0,
      }, true);
    }
  };
const handleSavePrivate = useCallback(() => {
    if (currentDesign) {
      createDesign({
        ...currentDesign,
        name: `Мой приватный дизайн ${new Date().toLocaleDateString()}`,
        designer: "Вы", 
        isPublic: false,
        likes: 0,
        views: 0,
      }, false); // ← false = НЕ показывать в галерее
    }
  }, [currentDesign, createDesign]);
  // Анимация появления карточек
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisibleCards(filteredItems.map(item => item.id));
    }, 100);
    return () => clearTimeout(timer);
  }, [filteredItems]);

  // Intersection Observer для анимации при скролле
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('section-visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleSelectItem = (item: GalleryItem) => {
    openModal(
      <GalleryModalContent
        item={item}
        onClose={closeModal}
        onLike={handleLike}
      />
    );
  };

  return (
    <section className="gallery-section" ref={sectionRef}>
      {/* <div className="container"> */}
        {/* Заголовок */}
        <div className="gallery-header">
          <h2 className="gallery-title">Галерея готовых работ</h2>
          <p className="gallery-subtitle">
            Вдохновляйтесь работами наших дизайнеров и создавайте свои уникальные кроссовки
          </p>
          
          {/* Кнопка сохранения текущего дизайна */}
          {/* <button 
            onClick={handleSaveCurrentDesign} 
            className="save-current-design-btn"
            disabled={!currentDesign}
          >
            💾 Сохранить мой текущий дизайн
          </button> */}
        </div>

        {/* Фильтры */}
        <div className="gallery-filters">
          {categories.map(category => (
            <button
              key={category.id}
              className={`filter-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category.id)}
            >
              <span className="filter-name">{category.name}</span>
              <span className="filter-count">{category.count}</span>
            </button>
          ))}
        </div>

        {/* Сетка работ */}
        <div className="gallery-grid">
          {filteredItems.map((item, index) => (
            <GalleryCard
              key={item.id}
              item={item}
              index={index}
              isVisible={visibleCards.includes(item.id)}
              onSelect={handleSelectItem}
              onLike={handleLike}
            />
          ))}
        </div>

        {/* Кнопка "Показать еще" */}
        {/* <div className="gallery-actions">
          <button className="load-more-btn">
            <span>Показать больше работ</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M12 19L5 12M12 19L19 12" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </button>
        </div> */}
      {/* </div> */}
    </section>
  );
};

// Обновленный компонент карточки с лайками
const GalleryCard: React.FC<{ 
  item: GalleryItem; 
  index: number;
  isVisible: boolean;
  onSelect: (item: GalleryItem) => void;
  onLike: (itemId: number) => void;
}> = ({ item, index, isVisible, onSelect, onLike }) => {

const exampleImages = [
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=300&fit=crop", 
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=400&h=300&fit=crop"
  ];
  const imageUrl = exampleImages[index % exampleImages.length];
  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLike(item.id);
  };
  const handleSelect = useCallback(() => {
    onSelect(item);
  }, [onSelect, item]);

  return (
    <div 
      className={`gallery-card ${isVisible ? 'card-visible' : ''}`}
      style={{ animationDelay: `${index * 0.1}s` }}
      onClick={() => onSelect(item)}
    >
      <div className="card-image">
<img 
          src={imageUrl} 
          alt={item.title}
          className="card-real-image"
          loading="lazy"
        />
        <div className="image-placeholder">
          <span>{item.title}</span>
        </div>
        <div className="card-overlay">
          <button className="view-details-btn">Посмотреть детали</button>
        </div>
        
        {/* Кнопка лайка */}
        <button className="like-button" onClick={handleLikeClick}>
          ♥ {item.likes}
        </button>
        
        {/* Цветовая палитра */}
        <div className="color-palette">
          {item.colors.map((color, colorIndex) => (
            <div 
              key={colorIndex}
              className="color-dot"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="card-content">
        <h3 className="card-title">{item.title}</h3>
        
        <div className="card-meta">
          <div className="designer-info">
            <div className="designer-avatar">
              {item.designer.charAt(0)}
            </div>
            <span className="designer-name">{item.designer}</span>
          </div>
          
          {/* <div className="card-stats">
            <div className="stat">
              <span className="stat-icon">❤️</span>
              <span className="stat-value">{item.likes}</span>
            </div>
            <div className="stat">
              <span className="stat-icon">👁️</span>
              <span className="stat-value">{item.views}</span>
            </div>
          </div> */}
        </div>

        <div className="card-tags">
          {item.tags.map(tag => (
            <span key={tag} className="tag">#{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

// Обновленное модальное окно с лайками
const GalleryModalContent: React.FC<{
  item: GalleryItem;
  onClose: () => void;
  
  onLike: (itemId: number) => void;
}> = ({ item, onClose, onLike }) => {
  const handleLike = useCallback(() => {
    onLike(item.id);
  }, [onLike, item.id]);

  // Преобразуем GalleryItem обратно в DesignConfig для 3D просмотра
  const designConfig = {
    colors: item.colors.reduce((acc, color, index) => {
      const parts = ['sole', 'body', 'laces', 'details'];
      acc[parts[index] || `part${index + 1}`] = color;
      return acc;
    }, {} as Record<string, string>),
    materials: {
      sole: "rubber",
      body: "synthetic"
    },
    cameraPosition: [5, 3, 5] as [number, number, number],
  };
// const render3DViewer = () => {
//     switch (item.style) {
//       case 'art':
//         return (
//           <Canvas>
//             {/* Ваш компонент для уличных кроссовок */}
//             <DesignViewer3D_copyProps colors={designConfig.colors} />
//             <OrbitControls />
//           </Canvas>
//         );
//       case 'sport':
//         return (
//           <Canvas>
//             {/* Ваш компонент для спортивных */}
//             <DesignViewer3D design={designConfig} />
//             <OrbitControls />
//           </Canvas>
//         );
//       default:
//         return <DesignViewer3D design={designConfig} />;
//     }
//   };

  return (
    <>
      <button className="close-btn" onClick={onClose}>×</button>
      
      <div className="modal-grid-with-3d">
        {/* 3D просмотр */}
        <div className="modal-3d-section">
          {/* <h3>3D Просмотр</h3> */}
          <div className="viewer-container">
            <DesignViewer3D design={designConfig} />
            {/* <DesignViewer3D_copyProps design={designConfig} /> */}
            <div className="viewer-instructions">
              <span>🖱️ Перетаскивайте для вращения</span>
              <span>🔍 Колесико для zoom</span>
            </div>
          </div>
        </div>
        
        {/* Детали дизайна */}
        <div className="modal-details">
          <div className="modal-header">
            <h2>{item.title}</h2>
            
          </div>
            
            <div className="designer-section">
              <div className="designer-avatar large">
                {item.designer.charAt(0)}
              </div>
              <div>
                <h4>Дизайнер</h4>
                <p className="designer-info">{item.designer}</p>
                
              </div>
              <button className="modal-like-btn" onClick={handleLike}>
                 {item.likes}
              </button>
            </div>
            
            {/* <div className="design-description">
              <p>{item.description || "Уникальный дизайн кроссовок созданный с любовью к деталям."}</p>
            </div> */}
            
            <div className="colors-section">
              <h4>Цветовая схема</h4>
              <div className="color-scheme">
                {Object.entries(designConfig.colors).map(([part, color]) => (
                  <div key={part} className="color-item">
                    <div 
                      className="color-preview" 
                      style={{ backgroundColor: color }}
                    />

                    <span className="color-value">{color}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="materials-section">
              <h4>Материалы</h4>
              <div className="materials-list">
                {Object.entries(designConfig.materials).map(([part, material]) => (
                  <div key={part} className="material-item">
                    <span className="material-part">{getPartName(part)}</span>
                    <span className="material-type">{material}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="tags-section">
              <h4>Теги стиля</h4>
              <div className="modal-tags">
                {item.tags.map(tag => (
                  <span key={tag} className="modal-tag">#{tag}</span>
                ))}
              </div>
            </div>
            
            <div className="action-buttons">
              <button className="btn-primary">
                ✨ Вдохновиться этим дизайном
              </button>
              <button className="btn-secondary">
                📝 Создать похожий
              </button>
            </div>
          </div>
        </div>
    </>
  );
};

// Вспомогательная функция для названий частей
const getPartName = (part: string): string => {
  const partNames: { [key: string]: string } = {
    sole: 'Подошва',
    body: 'Основная часть',
    laces: 'Шнурки',
    details: 'Детали',
    tongue: 'Язычок'
  };
  return partNames[part] || part;
};

export default GallerySection;
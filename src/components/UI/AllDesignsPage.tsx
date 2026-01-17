
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // если используете React Router
import { useCustomization } from '../contexts/Cust';
import DesignBanner from './DesignBanner/DesignBanner';



interface AllDesignsPageProps {
  onBack: () => void;
  onLoadDesign: (design: any) => void;
}

export function AllDesignsPage({ onBack, onLoadDesign }: AllDesignsPageProps) {
  // Добавляем loadDesign в деструктуризацию
  const { savedDesigns, deleteDesign, updateDesignName, loadDesign } = useCustomization();
  const [filterModel, setFilterModel] = useState<'all' | 'seen' | 'SHOES' | 'Running Shoes'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date');

 // Отладочная информация
  useEffect(() => {
    console.log('=== DEBUG SAVED DESIGNS ===');
    savedDesigns.forEach(design => {
      console.log(`Design: "${design.name}", Model: "${design.model}", Type: ${typeof design.model}`);
    });
    console.log('Current filter:', filterModel);
    console.log('======================');
  }, [savedDesigns, filterModel]);

  // Улучшенная фильтрация и сортировка
  const filteredDesigns = savedDesigns
    .filter(design => {
      if (filterModel === 'all') return true;
      
      // Регистронезависимое сравнение
      const designModelNormalized = design.model.toString().toLowerCase().trim();
      const filterModelNormalized = filterModel.toLowerCase().trim();
      
      const matches = designModelNormalized === filterModelNormalized;
      console.log(`Filter check: "${design.model}" vs "${filterModel}" -> ${matches}`);
      
      return matches;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      } else {
        return a.name.localeCompare(b.name);
      }
    });

  console.log('Filtered results:', filteredDesigns.length);

const getModelDisplayName = (model: string) => {
    const modelStr = model.toString().toLowerCase();
    switch (modelStr) {
      case 'seen':
        return 'SEEN Model';
      case 'shoes':
        return 'Running Shoes';
      case 'sneaker': 
        return 'Red Fox Sneaker';
      default:
        return model;
    }
  };

const getModelColor = (model: string) => {
    const modelStr = model.toString().toLowerCase();
    switch (modelStr) {
      case 'seen':
        return '#667eea';
      case 'shoes':
        return '#f5576c';
      case 'sneaker': // ← добавляем цвет для новой модели
        return '#48bb78';
      default:
        return '#a0aec0';
    }
  };


  const handleEditSave = (designId: string) => {
    if (editName.trim()) {
      updateDesignName(designId, editName.trim());
    }
    setEditingId(null);
    setEditName('');
  };

  const handleEditStart = (design: any) => {
    setEditingId(design.id);
    setEditName(design.name);
  };

  const handleLoadDesign = (design: any) => {
    console.log('🚀 Loading design:', design);
    loadDesign(design);
    onLoadDesign(design);
  };


  if (savedDesigns.length === 0) {
    return (
      <div className="all-designs-page empty">
        <div className="container">
          <div className="page-header">
            <button className="back-button" onClick={onBack}>
              ← Назад
            </button>
            <h1>Мои дизайны</h1>
          </div>
          
          <div className="empty-state">
            <div className="empty-icon">🎨</div>
            <h2>Пока нет сохраненных дизайнов</h2>
            <p>Создайте свой первый дизайн в кастомизаторе</p>
            <button className="primary-button" onClick={onBack}>
              Создать дизайн
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="all-designs-page">
      <div className="container">
        {/* Заголовок */}
        <div className="page-header">
          <button className="back-button" onClick={onBack}>
            <span className="arrow">←</span>
            Назад
          </button>
          <div className="header-content">
            <h1>Мои дизайны</h1>
            <p className="page-subtitle">
              {filteredDesigns.length} дизайн{filteredDesigns.length % 10 === 1 ? '' : 'а'}
            </p>
          </div>
        </div>

        {/* Фильтры и сортировка */}
        <div className="controls-panel">
          <div className="filters">
            <span className="filter-label">Модель:</span>
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${filterModel === 'all' ? 'active' : ''}`}
                onClick={() => setFilterModel('all')}
              >
                Все
              </button>
              <button 
                className={`filter-btn ${filterModel === 'seen' ? 'active' : ''}`}
                onClick={() => setFilterModel('seen')}
              >
                SEEN Model ({savedDesigns.filter(d => d.model.toString().toLowerCase() === 'seen').length})
              </button>
              <button 
                className={`filter-btn ${filterModel === 'SHOES' ? 'active' : ''}`}
                onClick={() => setFilterModel('SHOES')}
              >
                Running Shoes ({savedDesigns.filter(d => d.model.toString().toLowerCase() === 'shoes').length})
              </button>
              {/* Добавляем кнопку для новой модели */}
              <button 
                className={`filter-btn ${filterModel === 'sneaker' ? 'active' : ''}`}
                onClick={() => setFilterModel('sneaker')}
              >
                Red Fox ({savedDesigns.filter(d => d.model.toString().toLowerCase() === 'sneaker').length})
              </button>
            </div>
          </div>

          <div className="sorting">
            <span className="sort-label">Сортировка:</span>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value as 'date' | 'name')}
              className="sort-select"
            >
              <option value="date">По дате</option>
              <option value="name">По названию</option>
            </select>
          </div>
        </div>

        {/* Сетка дизайнов */}
        <div className="designs-grid">
          {filteredDesigns.map(design => (
            <div key={design.id} className="design-card">
              {/* Верхняя часть с превью */}
              <div 
                className="design-preview"
                style={{ 
                  background: `linear-gradient(135deg, ${getModelColor(design.model)} 0%, ${getModelColor(design.model)}80 100%)` 
                }}
              >
                {/* <div className="design-model-badge">
                  {getModelDisplayName(design.model)}
                </div> */}
                
                {/* Цветовая палитра дизайна */}
                <div className="color-palette">
                  <div 
                    className="color-chip" 
                    style={{ backgroundColor: design.customization.shoeColor }}
                    title="Основной цвет"
                  />
                  <div 
                    className="color-chip" 
                    style={{ backgroundColor: design.customization.laceColor }}
                    title="Цвет шнурков"
                  />
                  <div 
                    className="color-chip" 
                    style={{ backgroundColor: design.customization.soleColor }}
                    title="Цвет подошвы"
                  />
                  {design.customization.backdropColor !== 'original' && (
                    <div 
                      className="color-chip" 
                      style={{ backgroundColor: design.customization.backdropColor }}
                      title="Цвет бэкдропа"
                    />
                  )}
                </div>
              </div>

              {/* Информация о дизайне */}
              <div className="design-content">
                {editingId === design.id ? (
                  <div className="edit-form">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleEditSave(design.id)}
                      className="edit-input"
                      placeholder="Название дизайна"
                      autoFocus
                    />
                    <div className="edit-actions">
                      <button 
                        onClick={() => handleEditSave(design.id)}
                        className="save-edit-btn"
                      >
                        ✓
                      </button>
                      <button 
                        onClick={() => setEditingId(null)}
                        className="cancel-edit-btn"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="design-header">
                      <h3 className="design-title">{design.name}</h3>
                      <button 
                        className="edit-icon"
                        onClick={() => handleEditStart(design)}
                        title="Редактировать название"
                      >
                        ✎
                      </button>
                    </div>
                    
                    <div className="design-meta">
                      <span className="design-date">
                        {new Date(design.timestamp).toLocaleDateString('ru-RU', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </span>
                      <span className="design-time">
                        {new Date(design.timestamp).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <div className="design-stats">
                      <div className="stat">
                        <span className="stat-label">Цветов:</span>
                        <span className="stat-value">
                          {[
                            design.customization.shoeColor,
                            design.customization.laceColor, 
                            design.customization.soleColor,
                            design.customization.backdropColor,
                            design.customization.CushionColor,
                            design.customization.InsoleColor
                          ].filter(color => color !== 'original').length}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* Кнопки действий */}
                <div className="design-actions">
                  <button 
                    className="load-design-btn"
                    onClick={() => handleLoadDesign(design)} // ✅ ИСПОЛЬЗУЕМ НОВУЮ ФУНКЦИЮ
                  >
                    <span className="btn-icon">👁️</span>
                    Загрузить
                  </button>
                  <button 
                    className="delete-design-btn"
                    onClick={() => {
                      if (window.confirm(`Удалить дизайн "${design.name}"?`)) {
                        deleteDesign(design.id);
                      }
                    }}
                    title="Удалить дизайн"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
          
        </div>
      </div>
      <DesignBanner />
    </div>
    
  );
  
}
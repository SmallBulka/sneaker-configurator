
import { useState } from 'react';
import { useCustomization } from '../contexts/Cust';

export function CurrentModelDesigns() {
  const { savedDesigns, loadDesign, deleteDesign, currentModel } = useCustomization();
  const [expanded, setExpanded] = useState(false);

  // Фильтруем дизайны ТОЛЬКО текущей модели
  const currentModelDesigns = savedDesigns
    .filter(design => design.model === currentModel)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getModelDisplayName = () => {
    return currentModel === 'seen' ? 'SEEN Model' : 'Running Shoes';
  };

  if (currentModelDesigns.length === 0) {
    return null; // Не показываем если нет дизайнов для этой модели
  }

  return (
    <div className="current-model-designs">
      <div className="designs-header" onClick={() => setExpanded(!expanded)}>
        <h4>📁 Мои дизайны {getModelDisplayName()} ({currentModelDesigns.length})</h4>
        <span className="expand-icon">{expanded ? '▼' : '►'}</span>
      </div>
      
      {expanded && (
        <div className="designs-list">
          {currentModelDesigns.map(design => (
            <div key={design.id} className="design-quick-item">
              <div className="design-quick-info">
                <span className="design-name">{design.name}</span>
                {/* <span className="design-date">
                  {new Date(design.timestamp).toLocaleDateString('ru-RU')}
                </span> */}
              </div>
              <div className="design-quick-actions">
                <button 
                  className="load-quick-btn"
                  onClick={() => loadDesign(design)}
                >
                  Загрузить
                </button>
                <button 
                  className="delete-quick-btn"
                  onClick={() => {
                    if (window.confirm('Удалить этот дизайн?')) {
                      deleteDesign(design.id);
                    }
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
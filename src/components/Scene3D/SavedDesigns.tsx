
import { useState } from 'react';
import { useCustomization } from '../contexts/Cust';


interface SavedDesignsProps {
  currentModel?: string; // Добавляем пропс для фильтрации
}

export function SavedDesigns({ currentModel }: SavedDesignsProps) {
  const { savedDesigns, loadDesign, deleteDesign, updateDesignName } = useCustomization();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  // Фильтруем дизайны по текущей модели, если передана
  const filteredDesigns = currentModel 
    ? savedDesigns.filter(design => design.model === currentModel)
    : savedDesigns;

  // Сортируем по дате (новые сверху)
  const sortedDesigns = filteredDesigns.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const handleEditStart = (design: any) => {
    setEditingId(design.id);
    setEditName(design.name);
  };

  const handleEditSave = (designId: string) => {
    if (editName.trim()) {
      updateDesignName(designId, editName.trim());
    }
    setEditingId(null);
    setEditName('');
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditName('');
  };

  const getModelDisplayName = (model: string) => {
    return model === 'seen' ? 'SEEN Model' : 'Running Shoes';
  };

  if (sortedDesigns.length === 0) {
    return (
      <div className="saved-designs-empty">
        <h3>
          {currentModel 
            ? `Мои дизайны (${getModelDisplayName(currentModel)})`
            : 'Мои дизайны'
          }
        </h3>
        <p>
          {currentModel 
            ? `У вас пока нет сохраненных дизайнов для ${getModelDisplayName(currentModel)}`
            : 'У вас пока нет сохраненных дизайнов'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="saved-designs">
      <h3>
        {currentModel 
          ? `Мои дизайны ${getModelDisplayName(currentModel)} (${sortedDesigns.length})`
          : `Мои дизайны (${sortedDesigns.length})`
        }
      </h3>
      <div className="designs-grid">
        {sortedDesigns.map(design => (
          <div key={design.id} className="design-card">
            <div className={`design-preview ${design.model}`}>
              {!currentModel && (
                <div className="design-model-badge">
                  {getModelDisplayName(design.model)}
                </div>
              )}
              <div className="design-colors-preview">
                <div className="color-strip" style={{ backgroundColor: design.customization.shoeColor }} />
                <div className="color-strip" style={{ backgroundColor: design.customization.laceColor }} />
                <div className="color-strip" style={{ backgroundColor: design.customization.soleColor }} />
              </div>
            </div>
            
            <div className="design-info">
              {editingId === design.id ? (
                <div className="design-edit">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleEditSave(design.id)}
                    autoFocus
                  />
                  <button onClick={() => handleEditSave(design.id)}>✓</button>
                  <button onClick={handleEditCancel}>✕</button>
                </div>
              ) : (
                <div className="design-header">
                  <h4>{design.name}</h4>
                  <button 
                    className="edit-btn"
                    onClick={() => handleEditStart(design)}
                  >
                    ✎
                  </button>
                </div>
              )}
              
              <div className="design-meta">
                <span>{new Date(design.timestamp).toLocaleDateString('ru-RU')}</span>
                {!currentModel && (
                  <span className="model-indicator">
                    {getModelDisplayName(design.model)}
                  </span>
                )}
              </div>
              
              <div className="design-actions">
                <button 
                  className="load-btn"
                  onClick={() => loadDesign(design)}
                >
                  Загрузить
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => {
                    if (window.confirm('Удалить этот дизайн?')) {
                      deleteDesign(design.id);
                    }
                  }}
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
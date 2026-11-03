
import { useState } from 'react';
import { useCustomization } from '../contexts/Cust';


export function SaveDesign() {
  const { saveCurrentDesign, isCustomized, currentModel } = useCustomization();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [designName, setDesignName] = useState('');

  const getModelDisplayName = () => {
    if (currentModel === 'seen') return 'SEEN Model';
    if (currentModel === 'sneaker') return 'Red Fox';
    if (currentModel === 'SHOES' || currentModel === 'shoes') return 'Running Shoes';
    return currentModel;
  };

  const handleSave = () => {
    if (designName.trim()) {
      saveCurrentDesign(designName.trim());
      setDesignName('');
      setShowSaveDialog(false);
      alert(`Дизайн для ${getModelDisplayName()} успешно сохранен!`);
    }
  };

  if (!isCustomized) {
    return (
      <div className="save-design-disabled">
        <p>Настройте кроссовки, чтобы сохранить дизайн</p>
      </div>
    );
  }

  return (
    <div className="save-design">
      <button 
        className="save-design-btn"
        onClick={() => setShowSaveDialog(true)}
      >
        💾 Сохранить дизайн {getModelDisplayName()}
      </button>

      {showSaveDialog && (
        <div className="save-dialog-overlay">
          <div className="save-dialog">
            <h3>Сохранить дизайн {getModelDisplayName()}</h3>
            <input
              type="text"
              placeholder="Название дизайна"
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSave()}
            />
            <div className="dialog-actions">
              <button onClick={handleSave} disabled={!designName.trim()}>
                Сохранить
              </button>
              <button onClick={() => setShowSaveDialog(false)}>
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
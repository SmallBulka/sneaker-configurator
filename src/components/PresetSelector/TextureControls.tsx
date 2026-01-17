import React from 'react';
import { useCustomization } from '../contexts/Cust';


const TextureControls = () => {
  const { textureSettings, updateTextureSetting, customTexture } = useCustomization();

  if (!customTexture) {
    return null;
  }

  const controls = [
    {
      label: 'Масштаб',
      key: 'scale' as const,
      min: 0.1,
      max: 5.0,
      step: 0.1,
      value: textureSettings.scale
    },
    {
      label: 'Сдвиг по X',
      key: 'offsetX' as const,
      min: -1.0,
      max: 1.0,
      step: 0.01,
      value: textureSettings.offsetX
    },
    {
      label: 'Сдвиг по Y',
      key: 'offsetY' as const,
      min: -1.0,
      max: 1.0,
      step: 0.01,
      value: textureSettings.offsetY
    },
    {
      label: 'Поворот (°)',
      key: 'rotation' as const,
      min: 0,
      max: 180,
      step: 1,
      value: textureSettings.rotation 
    },
    {
      label: 'Повтор по X',
      key: 'repeatX' as const,
      min: 1,
      max: 10,
      step: 1,
      value: textureSettings.repeatX
    },
    {
      label: 'Повтор по Y',
      key: 'repeatY' as const,
      min: 1,
      max: 10,
      step: 1,
      value: textureSettings.repeatY
    }
  ];

  const handleReset = () => {
    updateTextureSetting('scale', 1.0);
    updateTextureSetting('offsetX', 0.0);
    updateTextureSetting('offsetY', 0.0);
    updateTextureSetting('rotation', 0.0);
    updateTextureSetting('repeatX', 1.0);
    updateTextureSetting('repeatY', 1.0);
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      background: '#f8f9fa', 
      border: '1px solid #dee2e6',
      borderRadius: '8px',


    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h4 style={{ margin: 0 }}>⚙️ Настройки текстуры</h4>
        <button
          onClick={handleReset}
          style={{
            padding: '5px 10px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          Сбросить
        </button>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        {controls.map((control) => (
          <div key={control.key}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '5px',
              fontSize: '14px'
            }}>
              <span>{control.label}</span>
              <span style={{ fontWeight: 'bold', color: '#292e33ff' }}>
                {control.value.toFixed(control.key === 'rotation' ? 0 : 2)}
              </span>
            </div>
            <input
              type="range"
              min={control.min}
              max={control.max}
              step={control.step}
              value={control.value}
              onChange={(e) => updateTextureSetting(control.key, parseFloat(e.target.value))}
              style={{
                width: '100%',
                height: '6px',
                borderRadius: '3px',
                background: '#ddd',
                outline: 'none'
              }}
            />
          </div>
        ))}
      </div>

      {/* Быстрые пресеты */}
      <div style={{ marginTop: '15px' }}>
        <div style={{ fontSize: '14px', marginBottom: '8px', color: '#666' }}>Быстрые настройки:</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => updateTextureSetting('scale', 0.5)}
            style={{ padding: '4px 8px', fontSize: '12px', background: '#e9ecef', border: '1px solid #ced4da', borderRadius: '4px', cursor: 'pointer' }}
          >
            Мелко
          </button>
          <button
            onClick={() => updateTextureSetting('scale', 1.0)}
            style={{ padding: '4px 8px', fontSize: '12px', background: '#e9ecef', border: '1px solid #ced4da', borderRadius: '4px', cursor: 'pointer' }}
          >
            Нормально
          </button>
          <button
            onClick={() => updateTextureSetting('scale', 2.0)}
            style={{ padding: '4px 8px', fontSize: '12px', background: '#e9ecef', border: '1px solid #ced4da', borderRadius: '4px', cursor: 'pointer' }}
          >
            Крупно
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextureControls;
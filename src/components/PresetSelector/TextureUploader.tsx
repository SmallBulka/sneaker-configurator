import React, { useRef, useState } from 'react';
import { useCustomization } from '../contexts/Cust';
import { createFittedTexture } from '../../utils/createFittedTexture';
import { DEFAULT_TEXTURE_SETTINGS } from './TextureControls';

type ZigSide = 'L' | 'R';

const TextureUploader = () => {
  const {
    customTexture,
    customTexture_R,
    setCustomTexture,
    setCustomTexture_R,
    setTextureFile,
    setTextureFile_R,
    setTextureSettings,
    setTextureSettings_R,
  } = useCustomization();

  const [activeSide, setActiveSide] = useState<ZigSide>('L');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTexture = activeSide === 'L' ? customTexture : customTexture_R;

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      if (!file.type.startsWith('image/')) {
        alert('Пожалуйста, выберите файл изображения (JPG, PNG, WEBP)');
        return;
      }

      const texture = await createFittedTexture(file);

      if (activeSide === 'L') {
        if (customTexture) customTexture.dispose();
        setTextureSettings({ ...DEFAULT_TEXTURE_SETTINGS });
        setCustomTexture(texture);
        setTextureFile(file);
      } else {
        if (customTexture_R) customTexture_R.dispose();
        setTextureSettings_R({ ...DEFAULT_TEXTURE_SETTINGS });
        setCustomTexture_R(texture);
        setTextureFile_R(file);
      }
    } catch (error) {
      console.error('Error loading texture:', error);
      alert('Ошибка загрузки изображения. Попробуйте другой файл.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveTexture = () => {
    if (activeSide === 'L') {
      if (customTexture) customTexture.dispose();
      setCustomTexture(null);
      setTextureFile(null);
      setTextureSettings({ ...DEFAULT_TEXTURE_SETTINGS });
    } else {
      if (customTexture_R) customTexture_R.dispose();
      setCustomTexture_R(null);
      setTextureFile_R(null);
      setTextureSettings_R({ ...DEFAULT_TEXTURE_SETTINGS });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ marginBottom: '5px' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
        <button
          type="button"
          onClick={() => setActiveSide('L')}
          style={{
            flex: 1,
            padding: '8px',
            border: activeSide === 'L' ? '2px solid #2b2b2b' : '1px solid #ced4da',
            borderRadius: '8px',
            background: activeSide === 'L' ? '#2b2b2b' : '#fff',
            color: activeSide === 'L' ? '#fff' : '#111',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '12px',
          }}
        >
          Zig левый {customTexture ? '✓' : ''}
        </button>
        <button
          type="button"
          onClick={() => setActiveSide('R')}
          style={{
            flex: 1,
            padding: '8px',
            border: activeSide === 'R' ? '2px solid #2b2b2b' : '1px solid #ced4da',
            borderRadius: '8px',
            background: activeSide === 'R' ? '#2b2b2b' : '#fff',
            color: activeSide === 'R' ? '#fff' : '#111',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '12px',
          }}
        >
          Zig правый {customTexture_R ? '✓' : ''}
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        style={{ display: 'none' }}
      />

      <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: '10px 16px',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Загрузить на {activeSide === 'L' ? 'левый' : 'правый'}
        </button>

        {activeTexture && (
          <button
            type="button"
            onClick={handleRemoveTexture}
            style={{
              padding: '10px 12px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Удалить
          </button>
        )}
      </div>

      <div style={{ fontSize: '10px', color: '#666' }}>
        Картинка сразу маленькая и по центру. JPG, PNG, WEBP.
      </div>
    </div>
  );
};

export default TextureUploader;

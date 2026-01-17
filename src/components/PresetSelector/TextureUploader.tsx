import React, { useRef } from 'react';
import { TextureLoader } from 'three';
import { useCustomization } from '../contexts/Cust';
import * as THREE from 'three'

const TextureUploader = () => {
  const { customTexture, 
    setCustomTexture, 
    setTextureFile,
    setTextureSettings } = useCustomization();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // Проверяем что это изображение
      if (!file.type.startsWith('image/')) {
        alert('Пожалуйста, выберите файл изображения (JPG, PNG, GIF)');
        return;
      }
      setTextureSettings({
        scale: 1.0,
        offsetX: 0.0,
        offsetY: 0.0,
        rotation: 0.0,
        repeatX: 1.0,
        repeatY: 1.0
      });
      // Простой способ через создание временного URL
      const imageUrl = URL.createObjectURL(file);
      
      const textureLoader = new TextureLoader();
      const texture = await new Promise<THREE.Texture>((resolve, reject) => {
        textureLoader.load(imageUrl, resolve, undefined, reject);
      });

      // Настраиваем текстуру
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.needsUpdate = true;

      setCustomTexture(texture);
      setTextureFile(file);
      
      // Очищаем временный URL
      URL.revokeObjectURL(imageUrl);

    } catch (error) {
      console.error('Error loading texture:', error);
      alert('Ошибка загрузки изображения. Попробуйте другой файл.');
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveTexture = () => {
    if (customTexture) {
      customTexture.dispose(); 
    }
    setCustomTexture(null);
    setTextureFile(null);
    setTextureSettings({
      scale: 1.0,
      offsetX: 0.0,
      offsetY: 0.0,
      rotation: 0.0,
      repeatX: 1.0,
      repeatY: 1.0
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  return (
    <div style={{ marginBottom: '5px' }}>
      {/* <h3>Загрузить текстуру</h3> */}
      
      {/* Скрытый input для выбора файла */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        style={{ display: 'none' }}
      />
      
      {/* Кнопки управления */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
        <button
          onClick={handleButtonClick}
          style={{
            padding: '10px 20px',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          📁 Выбрать изображение
        </button>
        
        {customTexture && (
          <button
            onClick={handleRemoveTexture}
            style={{
              padding: '10px 15px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            ❌ Удалить текстуру
          </button>
        )}
      </div>

      {/* Информация о загруженной текстуре */}

      {/* Подсказка */}
      <div style={{ fontSize: '10px', color: '#666'}}>
        Поддерживаемые форматы: JPG, PNG, WEBP
      </div>
    </div>
  );
};

export default TextureUploader;
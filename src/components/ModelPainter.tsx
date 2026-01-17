import React, { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Sky, Stats } from '@react-three/drei';


import { AdvancedModelPainter } from './AdvancedModelPainter';

function ModelPainter() {


  // Состояния для кисти
  const [brushColor, setBrushColor] = useState('#ff0000');
  const [brushSize, setBrushSize] = useState(10);
  const [isDrawingEnabled, setIsDrawingEnabled] = useState(true);
  
  // Ссылка на компонент рисования для методов
  const painterRef = useRef<any>(null);

  // Пример цветов
  const colors = [
    '#ff0000', '#00ff00', '#0000ff', '#ffff00',
    '#ff00ff', '#00ffff', '#000000', '#ffffff'
  ];

  // Очистка canvas
  const clearCanvas = () => {
    if (painterRef.current && painterRef.current.clearCanvas) {
      painterRef.current.clearCanvas();
    }
  };

  // Отмена действия
  const undo = () => {
    if (painterRef.current && painterRef.current.undo) {
      painterRef.current.undo();
    }
  };

  // Повтор действия
  const redo = () => {
    if (painterRef.current && painterRef.current.redo) {
      painterRef.current.redo();
    }
  };

  // Экспорт рисунка
  const exportDrawing = () => {
    if (painterRef.current && painterRef.current.exportImage) {
      const imageData = painterRef.current.exportImage();
      const link = document.createElement('a');
      link.download = 'drawing.png';
      link.href = imageData;
      link.click();
    }
  };

  // Коллбеки для событий рисования
  const handleDrawingStart = () => {
    console.log('Рисование началось');
  };

  const handleDrawingEnd = () => {
    console.log('Рисование закончилось');
  };

  return (
    <div className="app">
      {/* UI панель */}
      <div className="controls-panel">
        <div className="control-group">
          <h3>🎨 Инструменты рисования</h3>
          
          <div className="color-picker">
            <label>Цвет кисти:</label>
            <div className="color-grid">
              {colors.map((color) => (
                <button
                  key={color}
                  className={`color-btn ${brushColor === color ? 'active' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setBrushColor(color)}
                  title={color}
                />
              ))}
            </div>
            
            {/* Пользовательский выбор цвета */}
            <div className="custom-color">
              <label>Свой цвет:</label>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
              />
              <span>{brushColor}</span>
            </div>
          </div>
          
          <div className="brush-settings">
            <div className="brush-size">
              <label>Размер кисти: {brushSize}px</label>
              <input
                type="range"
                min="1"
                max="50"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
              />
            </div>
            
            <div className="brush-toggle">
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={isDrawingEnabled}
                  onChange={(e) => setIsDrawingEnabled(e.target.checked)}
                />
                <span className="slider"></span>
                <span className="toggle-label">
                  {isDrawingEnabled ? 'Рисование ВКЛ' : 'Рисование ВЫКЛ'}
                </span>
              </label>
            </div>
          </div>
        </div>
        
        <div className="actions-group">
          <h4>Действия</h4>
          <div className="action-buttons">
            <button onClick={undo} className="btn btn-secondary" title="Отмена (Ctrl+Z)">
              ↶ Отмена
            </button>
            <button onClick={redo} className="btn btn-secondary" title="Повтор (Ctrl+Y)">
              ↷ Повтор
            </button>
            <button onClick={clearCanvas} className="btn btn-warning" title="Очистить">
              🗑️ Очистить
            </button>
            <button onClick={exportDrawing} className="btn btn-success" title="Сохранить">
              💾 Сохранить
            </button>
          </div>
        </div>
        
        <div className="status-info">
          <p>Статус: {isDrawingEnabled ? 'Готов к рисованию' : 'Рисование отключено'}</p>
          <p>Цвет: <span style={{color: brushColor}}>■</span> {brushColor}</p>
          <p>Размер кисти: {brushSize}px</p>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="canvas-container">
        <Canvas
          camera={{ position: [0, 2, 5], fov: 50 }}
          shadows
        >
          {/* Освещение */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          
          {/* Окружение */}
          <Environment preset="studio" />
          <Sky sunPosition={[100, 20, 100]} />
          
          {/* Контролы */}
          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxPolarAngle={Math.PI / 2}
          />
          
          {/* Модель с рисованием */}
          <AdvancedModelPainter
            ref={painterRef}
            modelPath="./models/tshirt11.glb"
            brushColor={brushColor}
            brushSize={brushSize}
            isDrawingEnabled={isDrawingEnabled}
            textureSize={2048}
            onDrawingStart={handleDrawingStart}
            onDrawingEnd={handleDrawingEnd}
          />
          
          {/* Сетка для ориентации */}
          <gridHelper args={[10, 10]} />
          
          {/* Статистика производительности (опционально) */}
          <Stats />
        </Canvas>
      </div>
    </div>
  );
}


export default ModelPainter;
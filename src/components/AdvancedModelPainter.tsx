import React, { useRef, useState, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber'; 

interface AdvancedModelPainterProps {
  // Существующие пропсы
  modelPath?: string; // Сделайте необязательным
  brushColor?: string;
  brushSize?: number;
  isDrawingEnabled?: boolean;
  textureSize?: number;
  onDrawingStart?: () => void;
  onDrawingEnd?: () => void;
  
  // Новые пропсы для контекста приложения
  currentPage?: 'home' | 'customizer' | 'designs';
  selectedModel?: string | null;
  showAdvancedPainter?: boolean;
}

interface DrawingHistory {
  canvas: HTMLCanvasElement;
  timestamp: number;
}

export const AdvancedModelPainter: React.FC<AdvancedModelPainterProps> = ({
  brushColor = '#ff0000',
  brushSize = 10,
  textureSize = 1024,
  enabled = true
}) => {
  const { scene, camera, gl } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<DrawingHistory[]>([]);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(-1);

  // Инициализация текстуры
  const initTexture = useCallback(() => {
    if (!canvasRef.current) return null;

    const canvas = canvasRef.current;
    canvas.width = textureSize;
    canvas.height = textureSize;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return null;
    
    // Белый фон
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    return new THREE.CanvasTexture(canvas);
  }, [textureSize]);

  // Сохранение в историю
  const saveToHistory = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = canvasRef.current.width;
    canvas.height = canvasRef.current.height;
    const ctx = canvas.getContext('2d');
    
    if (ctx && canvasRef.current) {
      ctx.drawImage(canvasRef.current, 0, 0);
      
      setHistory(prev => {
        const newHistory = prev.slice(0, currentHistoryIndex + 1);
        newHistory.push({ canvas, timestamp: Date.now() });
        return newHistory;
      });
      
      setCurrentHistoryIndex(prev => prev + 1);
    }
  }, [currentHistoryIndex]);

  // Очистка canvas
  const clearCanvas = useCallback(() => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
    if (textureRef.current) {
      textureRef.current.needsUpdate = true;
    }
    
    saveToHistory();
  }, [saveToHistory]);

  // Отмена последнего действия
  const undo = useCallback(() => {
    if (currentHistoryIndex <= 0) return;

    const newIndex = currentHistoryIndex - 1;
    const historyItem = history[newIndex];
    
    if (!canvasRef.current || !historyItem) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(historyItem.canvas, 0, 0);
    
    if (textureRef.current) {
      textureRef.current.needsUpdate = true;
    }
    
    setCurrentHistoryIndex(newIndex);
  }, [history, currentHistoryIndex]);

  // Повтор последнего действия
  const redo = useCallback(() => {
    if (currentHistoryIndex >= history.length - 1) return;

    const newIndex = currentHistoryIndex + 1;
    const historyItem = history[newIndex];
    
    if (!canvasRef.current || !historyItem) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(historyItem.canvas, 0, 0);
    
    if (textureRef.current) {
      textureRef.current.needsUpdate = true;
    }
    
    setCurrentHistoryIndex(newIndex);
  }, [history, currentHistoryIndex]);

  const paint = useCallback((event: MouseEvent) => {
    if (!isDrawing || !enabled || !meshRef.current || !canvasRef.current || !textureRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    
    const intersects = raycaster.intersectObject(meshRef.current, true);
    
    if (intersects.length > 0) {
      const intersect = intersects[0];
      const uv = (intersect as any).uv;
      
      if (uv) {
        const x = uv.x * canvas.width;
        const y = (1 - uv.y) * canvas.height;
        
        // Рисуем с сглаживанием
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = brushColor;
        ctx.fill();
        
        textureRef.current.needsUpdate = true;
      }
    }
  }, [isDrawing, enabled, brushColor, brushSize, camera, gl]);

  useEffect(() => {
    // Инициализация
    const texture = initTexture();
    textureRef.current = texture;

    if (texture && meshRef.current) {
      if (meshRef.current instanceof THREE.Mesh) {
        const newMaterial = new THREE.MeshStandardMaterial({
          map: texture,
          color: 0xffffff,
          roughness: 0.8,
          metalness: 0.2
        });
        meshRef.current.material = newMaterial;
      }

      // Сохраняем начальное состояние в историю
      saveToHistory();
    }

    // Обработчики событий
    const handleMouseDown = (e: MouseEvent) => {
      if (!enabled) return;
      setIsDrawing(true);
      saveToHistory(); // Сохраняем состояние перед рисованием
    };

    const handleMouseUp = () => setIsDrawing(false);
    
    const handleMouseMove = (e: MouseEvent) => {
      if (isDrawing && enabled) {
        paint(e);
      }
    };

    const element = gl.domElement;
    element.addEventListener('mousedown', handleMouseDown);
    element.addEventListener('mouseup', handleMouseUp);
    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseUp);

    // Экспорт функций
    (window as any).clearCanvas = clearCanvas;
    (window as any).undoPainting = undo;
    (window as any).redoPainting = redo;

    return () => {
      element.removeEventListener('mousedown', handleMouseDown);
      element.removeEventListener('mouseup', handleMouseUp);
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseUp);
    };
  }, [enabled, paint, clearCanvas, undo, redo, initTexture, saveToHistory, gl]);

  // Обновление при изменении свойств кисти
  useEffect(() => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, [brushSize]);

  return (
    <>
      {/* Скрытый canvas для рисования */}
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />
      
      {/* 3D модель */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <torusGeometry args={[2, 0.8, 64, 100]} />
        <meshStandardMaterial color={0xffffff} roughness={0.8} metalness={0.2} />
      </mesh>
    </>
  );
};
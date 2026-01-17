import React from 'react';
import { useCustomization } from '../contexts/Cust';

interface ColorPickerProps {
  partType: string;
  position: { x: number; y: number };
  onClose: () => void;
}

export function ColorPicker({ partType, position, onClose }: ColorPickerProps) {
  const { setShoeColor, setLaceColor, setLaceColor_R,  setSoleColor, setSoleColor_R, setBackdropColor, setCushionColor, setInsoleColor, setShoeColor_R } = useCustomization();

  const colorPalette = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
    '#008000', '#800000', '#008080', '#FFC0CB', '#A52A2A',
    '#404040', '#808080', '#C0C0C0', '#E0E0E0', '#FF6B6B'
  ];

  const handleColorClick = (color: string) => {
    console.log(`Setting color ${color} for part: ${partType}`);
    
    switch (partType) {
      case 'laces':
        setLaceColor(color);
        break;
      case 'sole':
        setSoleColor(color);
        break;
      case 'sole_r':
        setSoleColor_R(color);
        break;
      case 'main':
      default:
        setShoeColor(color);
        break;
      case 'main_r':
        setShoeColor_R(color);
        break;

        case 'backdrop': 
      setBackdropColor(color);

    

      break;
      case 'laces_r':
        setLaceColor_R(color);
        break;
      case 'Cushion':
        setCushionColor(color);
        break;
        case 'Insole':
        setInsoleColor(color);
        break;
      
      

        
    }
    
    onClose();
  };

  // const getPartName = () => {
  //   switch (partType) {
  //     case 'laces': return 'шнурков';
  //     case 'sole': return 'подошвы';
  //     case 'backdrop': return 'задняя часть';
  //     case 'Cushion': return 'комфорт';
  //     case 'Insole': return 'стелька';
  //     default: return 'основной части';
  //   }
  // };

  return (
    <div style={{
      position: 'fixed',
      left: Math.min(position.x, window.innerWidth - 300),
      top: Math.min(position.y, window.innerHeight - 300),
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
      zIndex: 10000,
      minWidth: '280px',
      // border: '2px solid #007bff'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '15px',
        paddingBottom: '10px',
        borderBottom: '1px solid #eee'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px', color: '#333' }}>
          Выберите цвет 
        </h3>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: '#666',
            padding: '5px'
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(5, 1fr)', 
        gap: '10px',
        marginBottom: '20px'
      }}>
        {colorPalette.map((color) => (
          <div
            key={color}
            onClick={() => handleColorClick(color)}
            style={{
              width: '40px',
              height: '40px',
              backgroundColor: color,
              borderRadius: '8px',
              cursor: 'pointer',
              border: '2px solid #ddd',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1)';
              e.currentTarget.style.borderColor = '#007bff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.borderColor = '#ddd';
            }}
            title={color}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          type="color"
          onChange={(e) => handleColorClick(e.target.value)}
          style={{ 
            flex: 1, 
            height: '40px', 
            border: '2px solid #ddd',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        />
        <button
          onClick={onClose}
          style={{
            padding: '10px 20px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          Отмена
        </button>
      </div>
    </div>
  );
}
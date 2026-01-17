import React from 'react';
import { useCustomization } from './contexts/Cust';

const ResetButton = () => {
  const { resetAll, isCustomized } = useCustomization();

  const handleReset = () => {
    if (window.confirm('Вы уверены, что хотите сбросить всю кастомизацию? Модель вернется к оригинальному виду.')) {
      resetAll();
    }
  };

  // // Показываем кнопку только если есть кастомизация
  // if (!isCustomized) {
  //   return (
  //     <div style={{ marginTop: '20px', textAlign: 'center', color: '#6c757d', fontSize: '14px' }}>
  //       🎨 Модель в оригинальном состоянии
  //     </div>
  //   );
  // }

  return (
    <div style={{ marginTop: '10px' }}>
      <button
        onClick={handleReset}
        style={{
          padding: '12px 20px',
          background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'all 0.3s ease',
          boxShadow: '0 4px 15px rgba(255, 107, 107, 0.4)'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.6)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.4)';
        }}
      >
        🗑️ Сбросить всю кастомизацию
      </button>
      
      <div style={{
        fontSize: '12px',
        color: '#666',
        textAlign: 'center',
        marginTop: '8px'
      }}>
        Вернет оригинальную модель без изменений
      </div>
    </div>
  );
};

export default ResetButton;
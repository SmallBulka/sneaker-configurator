// hooks/useCustomization.ts
import { useContext } from 'react';
import { CustomizationContext } from './Customization';
// ✅ Убедитесь, что импортируете ТОТ ЖЕ САМЫЙ контекст


export const useCustomization = () => {
  const context = useContext(CustomizationContext);
  
  if (!context) {
    console.error('useCustomization must be used within a CustomizationProvider');
    throw new Error('useCustomization must be used within a CustomizationProvider');
  }
  
  return context;
};
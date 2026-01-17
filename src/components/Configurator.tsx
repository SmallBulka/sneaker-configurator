// const Configurator = () => {
//   return (
//     <div className="configurator">
//       <div className="configurator__section">
//         <div className="configurator__section__title">Chair material</div>
//         <div className="configurator__section__values">
//           <div className="item item--active">
//             <div className="item__label">Leather</div>
//           </div>
//           <div className="item">
//             <div className="item__label">Fabric</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
// export default Configurator

// contexts/CustomizationContext.tsx (упрощенный)
// TempConfigurator.tsx
// components/Configurator.tsx
// components/Configurator.tsx
import React from 'react';
import { useCustomization } from './contexts/Cust';
import TextureUploader from './PresetSelector/TextureUploader';
import TextureControls from './PresetSelector/TextureControls';
import ResetButton from './ResetButton';
import { CurrentModelDesigns } from './Scene3D/CurrentModelDesigns';
import { SaveDesign } from './Scene3D/SaveDesign';
import { SavedDesigns } from './Scene3D/SavedDesigns';

const Configurator = () => {
  console.log('🟢 Configurator is rendering!');
  
  const { shoeColor, setShoeColor, laceColor, laceColor_R, setLaceColor_R, setLaceColor, customTexture, isCustomized, soleColor, setSoleColor, currentModel, shoeColor_R, setShoeColor_R, } = useCustomization();
console.log('Configurator - current model:', currentModel);
  // const mainColors = [
  //   { name: 'Коричневый', value: '#8B4513' },
  //   { name: 'Черный', value: '#000000' },
  //   { name: 'Белый', value: '#FFFFFF' },
  //   { name: 'Красный', value: '#FF0000' },
  //   { name: 'Синий', value: '#0000FF' },
  //   { name: 'Зеленый', value: '#008000' }
  // ];
  // const laceColors = [
  //   { name: 'Черный', value: '#000000' },
  //   { name: 'Белый', value: '#FFFFFF' },
  //   { name: 'Красный', value: '#FF0000' },
  //   { name: 'Синий', value: '#0000FF' },
  //   { name: 'Желтый', value: '#FFFF00' },
  //   { name: 'Розовый', value: '#FF69B4' }
  // ];
  // const soleColors = [
  //   { name: 'Черный', value: '#000000' },
  //   { name: 'Белый', value: '#FFFFFF' },
  //   { name: 'Коричневый', value: '#8B4513' },
  //   { name: 'Серый', value: '#808080' },
  //   { name: 'Красный', value: '#FF0000' },
  //   { name: 'Синий', value: '#0000FF' },
  // ];
const getModelDisplayName = () => {
    return currentModel === 'seen' ? 'SEEN Model' : 'Running Shoes';
  };

  return (
    <div className="configurator">
          {/* <h3>Кастомизация {getModelDisplayName()}</h3> */}
<div style={{
        fontSize: '12px',
        color: '#666',
        textAlign: 'center',
        marginBottom: '10px'
      }}>
        Выберете фрагмент и измените его цвет
      </div>
          <CurrentModelDesigns/>   
      {/* Загрузчик текстур */}
      


      {/* Управление текстурой (только если есть текстура) */}
      {/* {customTexture && <TextureControls />} */}
          
          {/* Ваши существующие элементы настройки */}
          
          

          {/* Добавьте другие настройки цвета */}

          <div className="configurator-actions">
            <SaveDesign />
<ResetButton />
          </div>
        </div>
      )}

        <div className="designs-panel">
          <SavedDesigns/>
        </div>

export default Configurator;
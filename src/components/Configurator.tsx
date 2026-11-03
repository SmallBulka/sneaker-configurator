import { useCustomization } from './contexts/Cust';
import ResetButton from './ResetButton';
import { CurrentModelDesigns } from './Scene3D/CurrentModelDesigns';
import { SaveDesign } from './Scene3D/SaveDesign';
import { SavedDesigns } from './Scene3D/SavedDesigns';

const Configurator = () => {
  const { currentModel } = useCustomization();

  return (
    <div className="configurator">
      <div
        style={{
          fontSize: '12px',
          color: '#666',
          textAlign: 'center',
          marginBottom: '10px',
        }}
      >
        Выберете фрагмент и измените его цвет
      </div>
      <CurrentModelDesigns />
      <div className="configurator-actions">
        <SaveDesign />
        <ResetButton />
      </div>
      <div className="designs-panel">
        <SavedDesigns currentModel={currentModel} />
      </div>
    </div>
  );
};

export default Configurator;

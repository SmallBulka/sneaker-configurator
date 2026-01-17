
import './App.css'
import { CustomizationProvider } from './components/contexts/CustomizationContext'
import { useEffect, useState } from 'react'
import { CustomizerPage } from './components/CustomizerPage'
import { HomePage } from './components/HomePage'
import Header from './components/Header/Header'
import { AllDesignsPage } from './components/UI/AllDesignsPage'
import DesignBanner from './components/UI/DesignBanner/DesignBanner'
import Footer from './components/Footer/Footer'
import { useCustomization } from './components/contexts/Cust'
import GallerySection from './components/UI/GallerySection/GallerySection'
import { useGallery } from './hooks/useGallery'
import Info from './components/Info/Info'
import { Meta } from 'react-router-dom'
import MetaballsScene from './components/MetaballsScene/MetaballsScene'
import { ModalProvider } from './contexts/ModalContext'
import ModalOverlay from './components/ModalOverlay'
import { AdvancedModelPainter } from './components/AdvancedModelPainter'







function AppContent() {
const [currentPage, setCurrentPage] = useState<'home' | 'customizer' | 'designs'>('home');
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [showAdvancedPainter, setShowAdvancedPainter] = useState(false);
    // const { savedDesigns, loadDesign, deleteDesign, currentModel } = useCustomization();
console.log('🔍 App state:', { currentPage, selectedModel });
  const { savedDesigns, loadDesign, deleteDesign, currentModel } = useCustomization();


  const handleLoadDesign = (design: any) => {
    setSelectedModel(design.model);
    
    setCurrentPage('customizer');
  };

const { loadDemoGalleryData } = useGallery()

  useEffect(() => {
    // Загружаем демо данные при запуске приложения
    loadDemoGalleryData()
  }, [loadDemoGalleryData])
return (
  <CustomizationProvider> 
    <section className="hero-section">
    <MetaballsScene />
    </section>
    <Header onViewAllDesigns={() => setCurrentPage('designs')}/>

    <div className="App">
      
      <main className="main-content">
{/* <MetaballsWrapper /> */}
                    {/* <MetaballsScene /> */}
        {/* Показываем баннер и галерею только на главной */}

            <section id="услуги-section" > 


              <GallerySection />

            </section>



        <section id="главная-section" >
          {currentPage === 'home' && (
            <HomePage 
              onModelSelect={(model) => {
                setSelectedModel(model);
                setCurrentPage('customizer');
              }} 
            />
          )}
        </section>
        
        {currentPage === 'designs' && (
          <AllDesignsPage 
            onBack={() => setCurrentPage('home')}
            onLoadDesign={handleLoadDesign}
          />
        )}
        
        {currentPage === 'customizer' && selectedModel && (
          <CustomizerPage 
            model={selectedModel}
            onBack={() => {
              setCurrentPage('home');
              setSelectedModel(null);
            }}
          />
        )}
      </main>
      
      <section id="контакты-section">
        <Info />
      </section>
      
      <Footer />
    </div>
  </CustomizationProvider>
);
}

export default function App() {
  return (
    <CustomizationProvider>
      <ModalProvider>
        <AppContent />
        <ModalOverlay />
      </ModalProvider>
    </CustomizationProvider>
  );
}


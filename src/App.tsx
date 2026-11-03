import './App.css'
import { CustomizationProvider } from './components/contexts/CustomizationContext'
import { useEffect, useState } from 'react'
import { CustomizerPage } from './components/CustomizerPage'
import { HomePage } from './components/HomePage'
import Header from './components/Header/Header'
import { AllDesignsPage } from './components/UI/AllDesignsPage'
import Footer from './components/Footer/Footer'
import ClosingCta from './components/ClosingCta/ClosingCta'
import GallerySection from './components/UI/GallerySection/GallerySection'
import { useGallery } from './hooks/useGallery'
import Info from './components/Info/Info'
import MetaballsScene from './components/MetaballsScene/MetaballsScene'
import { ModalProvider } from './contexts/ModalContext'
import ModalOverlay from './components/ModalOverlay'
import { LanguageProvider } from './contexts/LanguageContext'
import PageScroll from './components/PageScroll/PageScroll'

function AppContent() {
  const [currentPage, setCurrentPage] = useState<'home' | 'customizer' | 'designs'>('home');
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [studio, setStudio] = useState(false);

  const handleLoadDesign = (design: any) => {
    setSelectedModel(design.model);
    setCurrentPage('customizer');
  };

  const { loadDemoGalleryData } = useGallery();

  useEffect(() => {
    loadDemoGalleryData();
  }, [loadDemoGalleryData]);

  return (
    <>
      <MetaballsScene
        studio={studio}
        onStartCreating={() => setStudio(true)}
        onExploreDesigns={() => {
          setStudio(false);
          document.getElementById('услуги-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onExitStudio={() => setStudio(false)}
      />
      {!studio && <Header onViewAllDesigns={() => setCurrentPage('designs')} />}
      {!studio && <PageScroll />}

      <div className="App" hidden={studio}>
        {/* <main className="main-content"> */}
          {/* <section id="услуги-section">
            {currentPage === 'home' && <GallerySection />}
          </section> */}

          {/* <section id="главная-section">
            {currentPage === 'home' && (
              <HomePage
                onModelSelect={(model) => {
                  setSelectedModel(model);
                  setCurrentPage('customizer');
                }}
              />
            )}
          </section> */}

          {/* {currentPage === 'designs' && (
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
        </main> */}

        {/* <section id="контакты-section">
          <Info />
        </section> */}

        {currentPage === 'home' && (
          <ClosingCta
            onCreate={() => {
              document.getElementById('hero')?.scrollIntoView({ behavior: 'auto', block: 'start' });
              setStudio(true);
            }}
          />
        )}

        <Footer />
      </div>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <CustomizationProvider>
        <ModalProvider>
          <AppContent />
          <ModalOverlay />
        </ModalProvider>
      </CustomizationProvider>
    </LanguageProvider>
  );
}

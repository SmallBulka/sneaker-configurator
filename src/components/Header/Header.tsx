




import React, { useState } from 'react';
import './Header.css';
import { useCustomization } from '../contexts/Cust';
import { useLanguage, type Language } from '../../contexts/LanguageContext';

interface HeaderProps {
  logoText?: string;
  onViewAllDesigns?: () => void;
}

const NAV = [
  { id: 'home', section: 'hero' },
  { id: 'services', section: 'услуги-section' },
  { id: 'contacts', section: 'контакты-section' },
] as const;

const LABELS: Record<Language, { home: string; services: string; contacts: string; designs: string; menu: string; language: string }> = {
  en: { home: 'Home', services: 'Services', contacts: 'Contact', designs: 'My designs', menu: 'Open menu', language: 'Language' },
  ru: { home: 'Главная', services: 'Услуги', contacts: 'Контакты', designs: 'Мои дизайны', menu: 'Открыть меню', language: 'Язык' },
};

const Header: React.FC<HeaderProps> = ({
  logoText = 'sole craft',
  onViewAllDesigns
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { savedDesigns } = useCustomization();
  const { language, setLanguage } = useLanguage();
  const labels = LABELS[language];

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleDesignsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onViewAllDesigns) {
      onViewAllDesigns();
      setIsMenuOpen(false);
    }
  };

  const handleNavClick = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
    setIsMenuOpen(false);
  };

  const languageSwitch = (
    <div className="lang-switch" role="group" aria-label={labels.language}>
      <button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
      <button type="button" aria-pressed={language === 'ru'} onClick={() => setLanguage('ru')}>RU</button>
    </div>
  );

  return (
    <header className="header">
      <div className="header-container">
        {/* Логотип */}
        <div className="logo">
          <a href="/">{logoText}</a>
        </div>

        {/* Навигация для десктопа */}
        <nav className="desktop-nav">
          <ul className="nav-list">
            {NAV.map((item) => (
              <li key={item.id} className="nav-item">
                <button
                  type="button"
                  onClick={() => handleNavClick(item.section)}
                  className="nav-button"
                >
                  {labels[item.id]}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {languageSwitch}

        <button className="nav-item-designs-button">
          <a 
            href="#"
            className={` ${savedDesigns.length > 0 ? 'has-designs-count' : ''}`}
            onClick={handleDesignsClick}
          >
            {labels.designs}
          </a>
        </button>

        {/* Кнопка меню для мобильных */}
        <button 
          className="menu-toggle"
          onClick={toggleMenu}
          aria-label={labels.menu}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Мобильное меню */}
        <nav className={`mobile-nav ${isMenuOpen ? 'mobile-nav-open' : ''}`}>
          <ul className="mobile-nav-list">
            {NAV.map((item) => (
              <li key={item.id} className="mobile-nav-item">
                <button
                  type="button"
                  onClick={() => handleNavClick(item.section)}
                  className="mobile-nav-button"
                >
                  {labels[item.id]}
                </button>
              </li>
            ))}
            <li className="mobile-nav-item">
              <button
                type="button"
                className="mobile-nav-button"
                onClick={handleDesignsClick}
              >
                {labels.designs}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
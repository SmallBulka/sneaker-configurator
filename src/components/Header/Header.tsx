




import React, { useState } from 'react';
import './Header.css';
import { useCustomization } from '../contexts/Cust';

interface HeaderProps {
  logoText?: string;
  menuItems?: string[];
  onViewAllDesigns?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  logoText = "sole craft", 
  menuItems = ["Главная", "Услуги", "Контакты"],
  onViewAllDesigns
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { savedDesigns } = useCustomization();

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

  // ФУНКЦИЯ СКРОЛЛА К УСЛУГАМ
  const handleServicesClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Находим раздел услуг на странице
    const servicesSection = document.getElementById('services-section');
    
    if (servicesSection) {
      // Плавный скролл
      servicesSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
    
    // Закрываем меню на мобильных
    setIsMenuOpen(false);
  };

  // Функция для других пунктов меню
  const handleNavClick = (e: React.MouseEvent, item: string) => {
    e.preventDefault();
    
    const sectionId = item.toLowerCase().replace(' ', '-') + '-section';
    const element = document.getElementById(sectionId);
    
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
    
    setIsMenuOpen(false);
  };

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
            {menuItems.map((item, index) => (
              <li key={index} className="nav-item">
                {item === "nav" ? (
                  // Кнопка для услуг
                  <button 
                    onClick={handleServicesClick}
                    className="nav-button"
                  >
                    {item}
                  </button>
                ) : (
                  // Кнопки для других пунктов
                  <button 
                    onClick={(e) => handleNavClick(e, item)}
                    className="nav-button"
                  >
                    {item}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <button className="nav-item-designs-button">
          <a 
            href="#"
            className={` ${savedDesigns.length > 0 ? 'has-designs-count' : ''}`}
            onClick={handleDesignsClick}
          >
            Мои дизайны
          </a>
        </button>

        {/* Кнопка меню для мобильных */}
        <button 
          className="menu-toggle"
          onClick={toggleMenu}
          aria-label="Открыть меню"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Мобильное меню */}
        <nav className={`mobile-nav ${isMenuOpen ? 'mobile-nav-open' : ''}`}>
          <ul className="mobile-nav-list">
            {menuItems.map((item, index) => (
              <li key={index} className="mobile-nav-item">
                {item === "Услуги" ? (
                  <button 
                    onClick={handleServicesClick}
                    className="mobile-nav-button"
                  >
                    {item}
                  </button>
                ) : (
                  <button 
                    onClick={(e) => handleNavClick(e, item)}
                    className="mobile-nav-button"
                  >
                    {item}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
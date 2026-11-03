import React, { useEffect, useRef } from 'react';
import './Footer.css';
import { useLanguage } from '../../contexts/LanguageContext';

interface FooterProps {
  companyName?: string;
  year?: number;
}

const LINKS = [
  { id: 'hero', en: 'Home', ru: 'Главная' },
  { id: 'услуги-section', en: 'Services', ru: 'Услуги' },
  { id: 'контакты-section', en: 'Contact', ru: 'Контакты' },
];

const Footer: React.FC<FooterProps> = ({
  companyName = 'Sole Craft',
  year = new Date().getFullYear(),
}) => {
  const markRef = useRef<HTMLParagraphElement>(null);
  const { language } = useLanguage();

  useEffect(() => {
    const mark = markRef.current;
    if (!mark) return;

    const fit = () => {
      const width = mark.parentElement?.clientWidth ?? window.innerWidth;
      mark.style.fontSize = '20px';
      const next = (width / mark.scrollWidth) * 20;
      mark.style.fontSize = `${next}px`;
    };

    fit();
    const observer = new ResizeObserver(fit);
    if (mark.parentElement) observer.observe(mark.parentElement);
    return () => observer.disconnect();
  }, [companyName]);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="footer">
      <div className="footer-bar">
        <nav className="footer-links" aria-label={language === 'ru' ? 'Навигация в подвале' : 'Footer'}>
          {LINKS.map((link) => (
            <button key={link.id} type="button" onClick={() => scrollToSection(link.id)}>
              {link[language]}
            </button>
          ))}
        </nav>
        <p className="footer-meta">© {year}</p>
      </div>
      <div className="footer-mark-wrap">
        <p ref={markRef} className="footer-mark">{companyName}</p>
      </div>
    </footer>
  );
};

export default Footer;

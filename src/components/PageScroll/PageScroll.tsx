import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import './PageScroll.css';

export default function PageScroll() {
  const { language } = useLanguage();
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const update = () => {
      const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      setAtEnd(remaining < 48);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const scroll = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = calm ? 'auto' : 'smooth';
    if (atEnd) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    window.scrollBy({ top: Math.round(window.innerHeight * 0.92), behavior });
  };

  const label = atEnd
    ? (language === 'ru' ? 'Наверх' : 'Back to top')
    : (language === 'ru' ? 'Листать вниз' : 'Scroll down');

  return (
    <button type="button" className={`page-scroll${atEnd ? ' is-up' : ''}`} aria-label={label} onClick={scroll}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

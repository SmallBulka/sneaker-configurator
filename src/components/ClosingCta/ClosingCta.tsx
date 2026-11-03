import { useEffect, useRef, useState } from 'react';
import './ClosingCta.css';
import { useLanguage } from '../../contexts/LanguageContext';

type ClosingCtaProps = {
  onCreate: () => void;
};

export default function ClosingCta({ onCreate }: ClosingCtaProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  const { language } = useLanguage();
  const copy = language === 'ru'
    ? {
        title: 'Твоя следующая пара',
        accent: 'начинается здесь.',
        lead: 'Один холст. Бесконечные возможности.',
        action: 'Создать дизайн',
      }
    : {
        title: 'Your next pair',
        accent: 'starts here.',
        lead: 'One canvas. Endless possibilities.',
        action: 'Create your design',
      };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    }, { threshold: 0.4 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="next-pair"
      className={`closing-cta${shown ? ' is-shown' : ''}`}
      aria-labelledby="next-pair-title"
    >
      <img className="closing-cta__mark" src="/image/pngegg.png" alt="" />
      <div className="closing-cta__copy">
        <h2 id="next-pair-title" className="closing-cta__title">
          {copy.title} <span>{copy.accent}</span>
        </h2>
        <p className="closing-cta__lead">{copy.lead}</p>
        <button type="button" className="closing-cta__action" onClick={onCreate}>
          {copy.action}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </section>
  );
}

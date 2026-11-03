export type PartCopy = {
  label: string;
  title: string;
  body: string;
};

export type HeroCopy = {
  title: string;
  kicker: string;
  description: string;
  detail: string;
  cta: string;
  scroll: string;
  fallback: string;
  close: string;
  canvasTitle: string;
  canvasBody: string;
  start: string;
  exploreDesigns: string;
  previousDesign: string;
  nextDesign: string;
  exit: string;
  dragHint: string;
  storiesA: string;
  storiesB: string;
  viewHint: string;
  editDesign: string;
  groups: { upper: string; sole: string; laces: string; insole: string };
  parts: Record<string, PartCopy>;
};

const PARTS_EN: Record<string, PartCopy> = {
  sole: { label: 'SOLE', title: 'SOLE', body: 'Set the foundation. Decide how it meets the ground.' },
  cushion: { label: 'MIDSOLE', title: 'MIDSOLE', body: 'Tune the cushion. Change the profile underfoot.' },
  insole: { label: 'INSOLE', title: 'INSOLE', body: 'The surface you feel. Choose the finish.' },
  laces: { label: 'LACES', title: 'LACES', body: 'Swap the finish. Change the rhythm.' },
  tongue: { label: 'TONGUE', title: 'TONGUE', body: 'Brand the contact point. Keep it soft.' },
  toe: { label: 'TOE CAP', title: 'TOE CAP', body: 'Shape the front line. Pick the surface.' },
  buckle: { label: 'LACE LOCK', title: 'LACE LOCK', body: 'A small piece of hardware. Make it yours.' },
  upper: { label: 'UPPER', title: 'UPPER MATERIAL', body: 'Choose your texture. Define your style.' },
  side: { label: 'SIDE PANEL', title: 'SIDE PANEL', body: 'Place the graphic. Keep the line clean.' },
  eyestay: { label: 'EYESTAY', title: 'EYESTAY', body: 'Frame the laces. Choose the edge.' },
  heel: { label: 'HEEL', title: 'HEEL', body: 'Hold the shape. Finish the back.' },
  collar: { label: 'COLLAR', title: 'COLLAR', body: 'Soften the opening. Set the height.' },
  counter: { label: 'HEEL COUNTER', title: 'HEEL COUNTER', body: 'Structure in the back. Pick the material.' },
  overlay: { label: 'OVERLAY', title: 'OVERLAY', body: 'Add a layer. Change how the shoe reads.' },
};

const PARTS_RU: Record<string, PartCopy> = {
  sole: { label: 'ПОДОШВА', title: 'ПОДОШВА', body: 'Основа пары. Решите, как она встречается с землёй.' },
  cushion: { label: 'ПРОМЕЖУТОЧНАЯ ПОДОШВА', title: 'ПРОМЕЖУТОЧНАЯ ПОДОШВА', body: 'Настройте амортизацию и профиль.' },
  insole: { label: 'СТЕЛЬКА', title: 'СТЕЛЬКА', body: 'Поверхность, которую вы чувствуете. Выберите отделку.' },
  laces: { label: 'ШНУРКИ', title: 'ШНУРКИ', body: 'Смените фактуру. Задайте ритм.' },
  tongue: { label: 'ЯЗЫЧОК', title: 'ЯЗЫЧОК', body: 'Мягкая точка контакта. Оставьте свой знак.' },
  toe: { label: 'МЫСОК', title: 'МЫСОК', body: 'Линия переда. Выберите поверхность.' },
  buckle: { label: 'ФИКСАТОР', title: 'ФИКСАТОР ШНУРКОВ', body: 'Небольшая фурнитура. Сделайте её своей.' },
  upper: { label: 'ВЕРХ', title: 'МАТЕРИАЛ ВЕРХА', body: 'Выберите фактуру. Задайте характер.' },
  side: { label: 'БОКОВАЯ ПАНЕЛЬ', title: 'БОКОВАЯ ПАНЕЛЬ', body: 'Разместите рисунок. Сохраните чистую линию.' },
  eyestay: { label: 'ЛЮВЕРСЫ', title: 'ЛЮВЕРСЫ', body: 'Рамка для шнуровки. Выберите край.' },
  heel: { label: 'ПЯТКА', title: 'ПЯТКА', body: 'Держит форму. Завершает задник.' },
  collar: { label: 'МАНЖЕТА', title: 'МАНЖЕТА', body: 'Мягкий вход. Задайте высоту.' },
  counter: { label: 'ЗАДНИК', title: 'ЗАДНИК', body: 'Каркас сзади. Выберите материал.' },
  overlay: { label: 'НАКЛАДКА', title: 'НАКЛАДКА', body: 'Дополнительный слой. Меняет характер пары.' },
};

const HERO_COPY: Record<'en' | 'ru', HeroCopy> = {
  en: {
    title: 'SOLE CRAFT',
    kicker: 'MAKE IT YOURS',
    description: 'Create something unmistakably yours.',
    detail: 'EVERY DETAIL MATTERS',
    cta: 'CREATE YOUR PAIR',
    scroll: 'SCROLL TO EXPLORE',
    fallback: 'The studio preview is unavailable. You can still create a pair.',
    close: 'Close',
    canvasTitle: 'YOUR CANVAS. YOUR RULES.',
    canvasBody: 'Every detail is yours to define.',
    start: 'START CREATING',
    exploreDesigns: 'EXPLORE DESIGNS',
    previousDesign: '← Previous',
    nextDesign: 'Next →',
    exit: 'Back',
    dragHint: 'Drag to turn the pair',
    storiesA: 'NOT JUST SNEAKERS.',
    storiesB: 'PERSONAL STORIES.',
    viewHint: 'Drag to turn. Scroll to look closer.',
    editDesign: 'Edit this design',
    groups: { upper: 'Upper', sole: 'Sole', laces: 'Laces', insole: 'Insole' },
    parts: PARTS_EN,
  },
  ru: {
    title: 'SOLE CRAFT',
    kicker: 'СДЕЛАЙ СВОИМ',
    description: 'Создай то, что будет только твоим.',
    detail: 'КАЖДАЯ ДЕТАЛЬ ВАЖНА',
    cta: 'СОЗДАТЬ ПАРУ',
    scroll: 'ЛИСТАЙ ДАЛЬШЕ',
    fallback: 'Трёхмерный просмотр недоступен. Создать пару всё равно можно.',
    close: 'Закрыть',
    canvasTitle: 'ТВОЙ ХОЛСТ. ТВОИ ПРАВИЛА.',
    canvasBody: 'Каждая деталь определяется тобой.',
    start: 'НАЧАТЬ',
    exploreDesigns: 'СМОТРЕТЬ РАБОТЫ',
    previousDesign: '← Назад',
    nextDesign: 'Дальше →',
    exit: 'Назад',
    dragHint: 'Потяните, чтобы повернуть пару',
    storiesA: 'НЕ ПРОСТО КРОССОВКИ.',
    storiesB: 'ЛИЧНЫЕ ИСТОРИИ.',
    viewHint: 'Крутите мышью. Колёсико приближает.',
    editDesign: 'Открыть в редакторе',
    groups: { upper: 'Верх', sole: 'Подошва', laces: 'Шнурки', insole: 'Стелька' },
    parts: PARTS_RU,
  },
};

export function getHeroCopy(language = 'en'): HeroCopy {
  return language.toLowerCase().startsWith('ru') ? HERO_COPY.ru : HERO_COPY.en;
}

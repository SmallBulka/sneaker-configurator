import { Component, Suspense, useCallback, useEffect, useRef, useState, type MouseEvent, type MutableRefObject, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import EditorChrome from './EditorChrome';
import { colorsFromLook, type EditorSnapshot } from './editorDesign';
import HeroSneaker from './HeroSneaker';
import { getHeroCopy } from './heroCopy';
import { useLanguage } from '../../contexts/LanguageContext';
import { clamp01, copyOpacity, createStory, detailOpacity, FEATURED, featureMix, inviteOpacity, phaseOf, storiesLine, STORY, visibleFeature, type HeroStory } from './heroStory';

type MetaballsSceneProps = {
  studio: boolean;
  onStartCreating: () => void;
  onExploreDesigns: () => void;
  onExitStudio: () => void;
};
import './MetaballsScene.css';

const YAW_LIMIT = THREE.MathUtils.degToRad(5);
const PITCH_LIMIT = THREE.MathUtils.degToRad(3);
const HERO_CAMERA = {
  fov: 30,
  position: [0, 0.25, 1.6] as [number, number, number],
  near: 0.05,
  far: 40,
};
const HERO_GL = {
  antialias: true,
  alpha: false,
  stencil: false,
  preserveDrawingBuffer: true,
  depth: true,
  powerPreference: 'high-performance' as const,
};

type Phase = 'loading' | 'ready' | 'error';
type PointerTarget = { yaw: number; pitch: number };

type BoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
  onError: () => void;
};

class HeroErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}

function HeroStage({
  reduced,
  parallaxEnabled,
  pointer,
  story,
  onReady,
  running,
  studio,
}: {
  reduced: MutableRefObject<boolean>;
  parallaxEnabled: MutableRefObject<boolean>;
  pointer: MutableRefObject<PointerTarget>;
  story: MutableRefObject<HeroStory>;
  onReady: () => void;
  running: boolean;
  studio: boolean;
}) {
  const dpr = useState(() => {
    const cap = window.innerWidth < 800 ? 1.25 : 1.5;
    return Math.min(window.devicePixelRatio || 1, cap);
  })[0];

  return (
    <Canvas
      className="hero-gl"
      dpr={dpr}
      frameloop={running || studio ? 'always' : 'never'}
      shadows="soft"
      camera={HERO_CAMERA}
      gl={HERO_GL}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.02;
        gl.setClearColor('#0B0B0D', 1);
      }}
    >
      <Suspense fallback={null}>
        <HeroSneaker
          reduced={reduced}
          parallaxEnabled={parallaxEnabled}
          pointer={pointer}
          story={story}
          onReady={onReady}
        />
      </Suspense>
    </Canvas>
  );
}

export default function MetaballsScene({ studio, onStartCreating, onExploreDesigns, onExitStudio }: MetaballsSceneProps) {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLParagraphElement>(null);
  const leaderRef = useRef<SVGLineElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const [webgl] = useState(hasWebGL);
  const [phase, setPhase] = useState<Phase>(webgl ? 'loading' : 'error');
  const [running, setRunning] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const [viewing, setViewing] = useState(false);
  const [viewIndex, setViewIndex] = useState(0);
  const [preset, setPreset] = useState<EditorSnapshot | null>(null);
  const { language } = useLanguage();
  const copy = getHeroCopy(language);
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const parallaxEnabled = useRef(false);
  const pointer = useRef<PointerTarget>({ yaw: 0, pitch: 0 });
  const story = useRef(createStory());
  const studioRef = useRef(studio);
  const viewerRef = useRef(false);
  const lineARef = useRef<HTMLSpanElement>(null);
  const lineBRef = useRef<HTMLSpanElement>(null);
  const nameOutRef = useRef<HTMLSpanElement>(null);
  const nameInRef = useRef<HTMLSpanElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const paintRef = useRef<(progress: number) => void>(() => {});
  const authorOutRef = useRef<HTMLSpanElement>(null);
  const authorInRef = useRef<HTMLSpanElement>(null);
  const drag = useRef({ active: false, x: 0, y: 0, moved: false });
  studioRef.current = studio;
  viewerRef.current = viewing;
  const selectedPart = selected ? copy.parts[selected] : null;

  const markReady = useCallback(() => {
    setPhase((current) => (current === 'error' ? current : 'ready'));
  }, []);

  const markError = useCallback(() => {
    setPhase('error');
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const narrow = window.matchMedia('(max-width: 800px)');

    const syncInput = () => {
      reduced.current = motion.matches;
      parallaxEnabled.current = !motion.matches && !coarse.matches && !narrow.matches;
      if (!parallaxEnabled.current) {
        pointer.current.yaw = 0;
        pointer.current.pitch = 0;
      }
    };
    syncInput();
    motion.addEventListener('change', syncInput);
    coarse.addEventListener('change', syncInput);
    narrow.addEventListener('change', syncInput);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setRunning(entry.isIntersecting && document.visibilityState === 'visible');
      },
      { threshold: 0.02 },
    );
    observer.observe(sticky);

    const onVisibility = () => {
      const rect = sticky.getBoundingClientRect();
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;
      setRunning(document.visibilityState === 'visible' && onScreen);
    };
    document.addEventListener('visibilitychange', onVisibility);

    const paintStories = (progress: number) => {
      if (lineARef.current) lineARef.current.style.transform = `translateY(${(1 - storiesLine(progress, 0)) * 110}%)`;
      if (lineBRef.current) lineBRef.current.style.transform = `translateY(${(1 - storiesLine(progress, 1)) * 110}%)`;
      const mix = featureMix(progress, story.current);
      const shift = (node: HTMLSpanElement | null, amount: number, text: string) => {
        if (!node) return;
        if (node.textContent !== text) node.textContent = text;
        node.style.transform = `translateY(${amount}%)`;
      };
      const indexNode = indexRef.current;
      const nav = navRef.current;
      if (!mix) {
        shift(nameOutRef.current, 110, '');
        shift(nameInRef.current, 110, '');
        shift(authorOutRef.current, 110, '');
        shift(authorInRef.current, 110, '');
        if (nav) {
          nav.style.opacity = '0';
          nav.style.pointerEvents = 'none';
        }
        return;
      }
      const visible = visibleFeature(mix);
      const current = String(visible + 1).padStart(2, '0');
      const total = String(FEATURED.length).padStart(2, '0');
      if (indexNode) {
        const label = `${current} / ${total}`;
        if (indexNode.textContent !== label) indexNode.textContent = label;
      }
      if (nav) {
        nav.style.opacity = '1';
        nav.style.pointerEvents = 'auto';
      }
      if (prevRef.current) prevRef.current.disabled = visible <= 0;
      if (nextRef.current) nextRef.current.disabled = visible >= FEATURED.length - 1;
      const authorT = Math.min(1, Math.max(0, (mix.t - 0.16) / 0.84));
      shift(nameOutRef.current, -mix.t * 110, mix.from >= 0 ? FEATURED[mix.from].name : '');
      shift(nameInRef.current, (1 - mix.t) * 110, mix.to >= 0 ? FEATURED[mix.to].name : '');
      shift(authorOutRef.current, -authorT * 110, mix.from >= 0 ? FEATURED[mix.from].author : '');
      shift(authorInRef.current, (1 - authorT) * 110, mix.to >= 0 ? FEATURED[mix.to].author : '');
    };
    paintRef.current = paintStories;

    const syncScroll = () => {
      if (studioRef.current || viewerRef.current) {
        sticky.style.position = 'fixed';
        sticky.style.top = '0px';
        sticky.style.bottom = 'auto';
        sticky.style.left = '0px';
        sticky.style.width = '100%';
        sticky.style.height = '100dvh';
        return;
      }
      sticky.style.height = '';
      const total = Math.max(track.offsetHeight - window.innerHeight, 1);
      const top = track.getBoundingClientRect().top;
      const progress = clamp01(-top / total);
      const pinned = top <= 0 && top + track.offsetHeight > window.innerHeight;
      sticky.style.position = pinned ? 'fixed' : 'absolute';
      sticky.style.top = pinned || top > 0 ? '0px' : 'auto';
      sticky.style.bottom = pinned || top > 0 ? 'auto' : '0px';
      sticky.style.left = '0px';
      sticky.style.width = '100%';
      const naturalIndex = visibleFeature(featureMix(progress));
      if (story.current.featureHold != null && naturalIndex >= 0 && naturalIndex !== story.current.featureHoldScroll) {
        story.current.featureHold = null;
      }
      story.current.progress = progress;
      sticky.style.setProperty('--copy-opacity', copyOpacity(progress).toFixed(3));
      const detail = detailOpacity(progress);
      sticky.style.setProperty('--detail-opacity', detail.toFixed(3));
      sticky.style.setProperty('--invite-opacity', (inviteOpacity(progress) * (1 - story.current.editor)).toFixed(3));
      sticky.dataset.phase = phaseOf(progress);
      paintStories(progress);
      detailRef.current?.setAttribute('aria-hidden', detail < 0.05 ? 'true' : 'false');
      const leaveExplore = progress < STORY.explodeEnd || progress >= STORY.exploreEnd;
      const anchor = story.current.panelAnchor;
      const scrolledAway = anchor != null && Math.abs(progress - anchor) > 0.0012;
      if (selectedRef.current && (leaveExplore || scrolledAway)) {
        story.current.selectedId = null;
        story.current.panelAnchor = null;
        setSelected(null);
      }
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', syncScroll);

    const onDown = (event: PointerEvent) => {
      if (!studioRef.current && !viewerRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('.editor-modal, .editor, .print-gizmo, .viewer, a, button')) return;
      story.current.orbiting = true;
      story.current.aiming = false;
      drag.current = { active: true, x: event.clientX, y: event.clientY, moved: false };
    };

    const onMove = (event: PointerEvent) => {
      if ((event.target as HTMLElement | null)?.closest('.editor-modal')) {
        drag.current.active = false;
        story.current.orbiting = false;
        story.current.inside = false;
        return;
      }
      if (drag.current.active) {
        const dx = event.clientX - drag.current.x;
        const dy = event.clientY - drag.current.y;
        if (Math.hypot(dx, dy) > 3) drag.current.moved = true;
        story.current.yaw += dx * 0.006;
        story.current.pitch = Math.max(-0.4, Math.min(0.45, story.current.pitch + dy * 0.0035));
        drag.current.x = event.clientX;
        drag.current.y = event.clientY;
      }
      story.current.clientX = event.clientX;
      story.current.clientY = event.clientY;
      const rect = sticky.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      story.current.inside = inside;

      if (!inside || reduced.current) {
        pointer.current.yaw = 0;
        pointer.current.pitch = 0;
        story.current.galleryHover = false;
        return;
      }

      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      const overShoe = nx > -0.15 && story.current.progress >= STORY.storiesEnd;
      story.current.galleryHover = overShoe;
      if (!parallaxEnabled.current && !overShoe) {
        pointer.current.yaw = 0;
        pointer.current.pitch = 0;
        return;
      }
      pointer.current.yaw = nx * YAW_LIMIT;
      pointer.current.pitch = ny * PITCH_LIMIT;
    };

    const onLeave = () => {
      story.current.inside = false;
      story.current.galleryHover = false;
      pointer.current.yaw = 0;
      pointer.current.pitch = 0;
    };

    const onUp = (event: PointerEvent) => {
      const dragged = drag.current.moved;
      drag.current.active = false;
      drag.current.moved = false;
      story.current.orbiting = false;
      if (dragged) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('.hero-panel, .hero-cta, .hero-scroll, .hero-invite, .editor, .print-gizmo, a, button')) return;
      story.current.clientX = event.clientX;
      story.current.clientY = event.clientY;
      story.current.pick = true;
    };

    story.current.onPick = (id) => {
      if (studioRef.current) {
        story.current.editorPick(id);
        return;
      }
      setSelected((current) => {
        const next = id && current === id ? null : id;
        story.current.selectedId = next;
        story.current.panelAnchor = next ? story.current.progress : null;
        return next;
      });
    };

    story.current.paint = (x, y, id) => {
      const line = leaderRef.current;
      const callout = calloutRef.current;
      if (!line || !callout) return;
      if (!id) {
        line.style.opacity = '0';
        callout.style.opacity = '0';
        return;
      }
      const width = sticky.clientWidth;
      const height = sticky.clientHeight;
      let labelX = x + 118;
      if (labelX > width - 150) labelX = x - 118;
      labelX = Math.min(width - 72, Math.max(72, labelX));
      const labelY = Math.min(height - 36, Math.max(92, y));
      line.setAttribute('x1', x.toFixed(1));
      line.setAttribute('y1', y.toFixed(1));
      line.setAttribute('x2', labelX.toFixed(1));
      line.setAttribute('y2', labelY.toFixed(1));
      line.style.opacity = '1';
      callout.style.opacity = '1';
      callout.style.transform = `translate(${labelX}px, ${labelY}px) translate(-50%, -50%)`;
      const label = copy.parts[id]?.label ?? '';
      if (callout.textContent !== label) callout.textContent = label;
    };

    let frame = 0;
    let last = performance.now();
    const tickStudio = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = studioRef.current ? 1 : 0;
      const current = story.current.editor;
      const step = reduced.current ? 1 : 1 - Math.exp(-4.5 * dt);
      const next = Math.abs(target - current) < 0.004 ? target : current + (target - current) * step;
      story.current.editor = next;
      const viewTarget = viewerRef.current ? 1 : 0;
      const viewCurrent = story.current.viewer;
      story.current.viewer = Math.abs(viewTarget - viewCurrent) < 0.004 ? viewTarget : viewCurrent + (viewTarget - viewCurrent) * step;
      sticky.style.setProperty('--editor', next.toFixed(3));
      sticky.style.setProperty('--viewer', story.current.viewer.toFixed(3));
      sticky.style.setProperty('--invite-opacity', (inviteOpacity(story.current.progress) * (1 - next)).toFixed(3));
      if (story.current.featureHold != null && story.current.featureBlend < 1) {
        story.current.featureBlend = reduced.current ? 1 : Math.min(1, story.current.featureBlend + dt * 2.6);
        paintRef.current(story.current.progress);
      }
      frame = window.requestAnimationFrame(tickStudio);
    };
    frame = window.requestAnimationFrame(tickStudio);

    const onWheel = (event: WheelEvent) => {
      if (!viewerRef.current && !studioRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('.editor-modal')) return;
      event.preventDefault();
      if (studioRef.current) story.current.aiming = false;
      const next = story.current.zoom * (event.deltaY > 0 ? 1.08 : 0.92);
      const cap = studioRef.current ? 1.22 : 1.7;
      const floor = studioRef.current ? 0.88 : 0.62;
      story.current.zoom = Math.min(cap, Math.max(floor, next));
    };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    sticky.addEventListener('pointerleave', onLeave);

    return () => {
      motion.removeEventListener('change', syncInput);
      coarse.removeEventListener('change', syncInput);
      narrow.removeEventListener('change', syncInput);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', syncScroll);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      sticky.removeEventListener('pointerleave', onLeave);
      window.cancelAnimationFrame(frame);
    };
  }, [copy]);

  useEffect(() => {
    const sticky = stickyRef.current;
    if (!studio && !viewing) {
      if (sticky) sticky.style.height = '';
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (sticky) {
      sticky.style.position = 'fixed';
      sticky.style.top = '0px';
      sticky.style.left = '0px';
      sticky.style.width = '100%';
      sticky.style.height = '100dvh';
    }
    return () => {
      document.body.style.overflow = previous;
      if (sticky) sticky.style.height = '';
    };
  }, [studio, viewing]);

  const revealed = phase === 'ready' || phase === 'error';
  const fallback = (
    <div className="hero-fallback">
      <p>{copy.fallback}</p>
    </div>
  );

  const stepIntoStory = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: window.innerHeight * 0.42, behavior: calm ? 'auto' : 'smooth' });
  };

  const stepFeature = (direction: number) => {
    const progress = story.current.progress;
    if (progress < STORY.storiesEnd) return;
    const visible = story.current.featureHold ?? visibleFeature(featureMix(progress, story.current));
    if (visible < 0) return;
    const next = Math.max(0, Math.min(FEATURED.length - 1, visible + direction));
    if (next === visible) return;
    story.current.featureFrom = visible;
    story.current.featureHold = next;
    story.current.featureBlend = 0;
    story.current.featureHoldScroll = visibleFeature(featureMix(progress));
    paintRef.current(progress);
  };

  return (
    <section id="hero" ref={trackRef} className="hero-track" aria-labelledby="hero-title">
      <div
        ref={stickyRef}
        className={`hero-sticky hero-section${revealed ? ' is-ready' : ''}`}
        data-state={phase}
        data-phase="hero"
        data-mode={studio ? 'editor' : 'story'}
        data-viewing={viewing ? 'on' : 'off'}
      >
        <div className="hero-stage" aria-hidden={phase !== 'error'}>
          <HeroErrorBoundary onError={markError} fallback={fallback}>
            {webgl ? (
              <HeroStage
                reduced={reduced}
                parallaxEnabled={parallaxEnabled}
                pointer={pointer}
                story={story}
                onReady={markReady}
                running={running}
                studio={studio}
              />
            ) : (
              fallback
            )}
          </HeroErrorBoundary>
        </div>

        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title reveal" style={{ animationDelay: '0.7s' }}>
            {copy.title}
          </h1>
          <p className="hero-kicker reveal" style={{ animationDelay: '1.02s' }}>
            {copy.kicker}
          </p>
          <p className="hero-desc reveal" style={{ animationDelay: '1.16s' }}>
            {copy.description}
          </p>
          <a
            className="hero-cta reveal"
            style={{ animationDelay: '1.42s' }}
            href="#главная-section"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection('главная-section');
            }}
          >
            {copy.cta}
          </a>
        </div>

        <p ref={detailRef} className="hero-detail" aria-hidden="true">
          {copy.detail}
        </p>

        <div className="stories-copy">
          <span className="story-mask">
            <span ref={lineARef} className="story-line">{copy.storiesA}</span>
          </span>
          <span className="story-mask">
            <span ref={lineBRef} className="story-line story-line--second">{copy.storiesB}</span>
          </span>
        </div>

        <div className="feature-copy">
          <div ref={navRef} className="feature-nav">
            <button ref={prevRef} type="button" className="feature-nav__step" onClick={() => stepFeature(-1)}>
              {copy.previousDesign}
            </button>
            <span ref={indexRef} className="feature-index" />
            <button ref={nextRef} type="button" className="feature-nav__step" onClick={() => stepFeature(1)}>
              {copy.nextDesign}
            </button>
          </div>
          <span className="story-mask feature-name-mask">
            <span ref={nameOutRef} className="feature-name" />
            <span ref={nameInRef} className="feature-name feature-name--in" />
          </span>
          <span className="story-mask feature-author-mask">
            <span ref={authorOutRef} className="feature-author" />
            <span ref={authorInRef} className="feature-author feature-author--in" />
          </span>
        </div>

        <button
          type="button"
          className="feature-hit"
          aria-label={copy.exploreDesigns}
          onClick={() => {
            const index = visibleFeature(featureMix(story.current.progress, story.current));
            setViewIndex(Math.max(0, index));
            setViewing(true);
          }}
        />

        <div className={`viewer${viewing ? ' is-open' : ''}`}>
          <button type="button" className="viewer__close" onClick={() => setViewing(false)}>
            {copy.close}
          </button>
          <p className="viewer__name">{FEATURED[viewIndex]?.name}</p>
          <p className="viewer__author">{FEATURED[viewIndex]?.author}</p>
          <p className="viewer__hint">{copy.viewHint}</p>
          <button
            type="button"
            className="viewer__edit"
            onClick={() => {
              const look = FEATURED[viewIndex] ?? FEATURED[0];
              setPreset({
                modelId: 'seen',
                partColors: colorsFromLook(look),
                prints: [],
              });
              setViewing(false);
              onStartCreating();
            }}
          >
            {copy.editDesign}
          </button>
        </div>

        <div className="hero-invite">
          <h2 className="hero-invite__title">{copy.canvasTitle}</h2>
          <p className="hero-invite__body">{copy.canvasBody}</p>
          <div className="hero-invite__actions">
            <button type="button" className="hero-invite__start" onClick={onStartCreating}>
              {copy.start}
              <span aria-hidden="true">↗</span>
            </button>
            <button type="button" className="hero-invite__explore" onClick={onExploreDesigns}>
              {copy.exploreDesigns}
            </button>
          </div>
        </div>

        <EditorChrome open={studio} copy={copy} story={story} preset={preset} onExit={onExitStudio} />

        <svg className="hero-leader" aria-hidden="true">
          <line ref={leaderRef} x1="0" y1="0" x2="0" y2="0" />
        </svg>
        <div ref={calloutRef} className="hero-callout" />

        {selectedPart ? (
          <aside className="hero-panel" role="dialog" aria-label={selectedPart.title}>
            <button
              type="button"
              className="hero-panel__close"
              aria-label={copy.close}
              onClick={() => {
                story.current.selectedId = null;
                setSelected(null);
              }}
            >
              {copy.close}
            </button>
            <p className="hero-panel__title">{selectedPart.title}</p>
            <p className="hero-panel__body">{selectedPart.body}</p>
          </aside>
        ) : null}

        <div className="hero-scroll-wrap">
          <a className="hero-scroll reveal" style={{ animationDelay: '1.72s' }} href="#hero" onClick={stepIntoStory}>
            <span className="hero-scroll__line" aria-hidden="true" />
            {copy.scroll}
          </a>
        </div>
      </div>
    </section>
  );
}

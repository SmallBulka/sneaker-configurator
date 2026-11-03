import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MutableRefObject } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { useLanguage } from '../../contexts/LanguageContext';
import { addDesign, deleteDesign, updateDesign } from '../../store/slices/designsSlice';
import { PRINT_SHIFT, PRINT_SIZE } from './printDecals';
import {
  EDITOR_MODES,
  MODE_PARTS,
  PRINTABLE,
  SWATCHES,
  cloneSnapshot,
  designPatch,
  emptySnapshot,
  partFocus,
  printScales,
  snapshotFromDesign,
  toDesignConfig,
  type EditorMode,
  type EditorSnapshot,
  type PrintPlacement,
  type PrintSide,
} from './editorDesign';
import type { HeroStory } from './heroStory';
import type { HeroCopy } from './heroCopy';
import './EditorChrome.css';

type DragMode = 'move' | 'rotate' | 'left' | 'right' | 'top' | 'bottom';

type EditorChromeProps = {
  open: boolean;
  copy: HeroCopy;
  story: MutableRefObject<HeroStory>;
  onExit: () => void;
  preset?: EditorSnapshot | null;
};

const PART_GROUPS: Record<EditorMode, { key: 'upper' | 'sole' | 'wear' | 'prints' | 'hardware'; ids: string[] }[]> = {
  materials: [
    { key: 'upper', ids: ['upper', 'side', 'toe', 'heel', 'tongue', 'collar'] },
    { key: 'sole', ids: ['sole', 'cushion'] },
    { key: 'wear', ids: ['laces', 'insole'] },
  ],
  graphics: [{ key: 'prints', ids: MODE_PARTS.graphics }],
  details: [{ key: 'hardware', ids: MODE_PARTS.details }],
};

const TEXT = {
  en: {
    materials: 'Materials',
    graphics: 'Graphics',
    details: 'Details',
    selectTitle: 'Select a part',
    selectBody: 'Click any part of the sneaker to start customizing.',
    changeColor: 'Change color',
    addImage: 'Add image',
    remove: 'Remove graphic',
    outer: 'Outer side',
    inner: 'Inner side',
    focus: 'Focus',
    scale: 'Scale',
    rotation: 'Rotation',
    undo: 'Undo',
    redo: 'Redo',
    resetPart: 'Reset part',
    resetAll: 'Reset design',
    save: 'Save',
    saveAs: 'Save as',
    export: 'Export image',
    designs: 'My designs',
    saveTitle: 'Save your design',
    nameLabel: 'Design name',
    saveDesign: 'Save design',
    saved: 'Design saved ✓',
    unsaved: 'Unsaved changes',
    saving: 'Saving...',
    savedState: 'All changes saved',
    untitled: 'New design',
    emptyDesigns: 'No saved projects yet.',
    openDesign: 'Open design ↗',
    more: 'Design actions',
    rename: 'Rename',
    duplicate: 'Duplicate',
    removeDesign: 'Delete',
    deleteTitle: 'Delete this design?',
    deleteBody: 'This cannot be undone.',
    cancel: 'Cancel',
    hide: 'Hide tools',
    show: 'Show tools',
    noPrint: 'Prints are not available on this part.',
    original: 'Original',
    fit: 'Fit to view',
    upper: 'Upper',
    sole: 'Sole',
    wear: 'Fit',
    prints: 'Prints',
    hardware: 'Hardware',
  },
  ru: {
    materials: 'Материалы',
    graphics: 'Графика',
    details: 'Детали',
    selectTitle: 'Выберите часть',
    selectBody: 'Нажмите на любую часть кроссовка, чтобы начать.',
    changeColor: 'Цвет',
    addImage: 'Добавить изображение',
    remove: 'Убрать принт',
    outer: 'Внешняя сторона',
    inner: 'Внутренняя сторона',
    focus: 'Фокус',
    scale: 'Масштаб',
    rotation: 'Поворот',
    undo: 'Назад',
    redo: 'Вперёд',
    resetPart: 'Сбросить часть',
    resetAll: 'Сбросить дизайн',
    save: 'Сохранить',
    saveAs: 'Сохранить как',
    export: 'Экспорт',
    designs: 'Мои дизайны',
    saveTitle: 'Сохраните дизайн',
    nameLabel: 'Название',
    saveDesign: 'Сохранить дизайн',
    saved: 'Дизайн сохранён ✓',
    unsaved: 'Несохранённые изменения',
    saving: 'Сохранение...',
    savedState: 'Все изменения сохранены',
    untitled: 'Новый дизайн',
    emptyDesigns: 'Сохранённых проектов пока нет.',
    openDesign: 'Открыть дизайн ↗',
    more: 'Действия с дизайном',
    rename: 'Переименовать',
    duplicate: 'Дублировать',
    removeDesign: 'Удалить',
    deleteTitle: 'Удалить этот дизайн?',
    deleteBody: 'Это действие нельзя отменить.',
    cancel: 'Отмена',
    hide: 'Скрыть',
    show: 'Инструменты',
    noPrint: 'На эту часть принт не наносится.',
    original: 'Исходный',
    fit: 'В кадр',
    upper: 'Верх',
    sole: 'Подошва',
    wear: 'Посадка',
    prints: 'Принты',
    hardware: 'Фурнитура',
  },
};

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function EditorChrome({ open, copy, story, onExit, preset = null }: EditorChromeProps) {
  const dispatch = useAppDispatch();
  const designs = useAppSelector((state) => state.designs.userDesigns);
  const { language } = useLanguage();
  const text = TEXT[language];
  const [mode, setMode] = useState<EditorMode>('materials');
  const [partId, setPartId] = useState<string | null>(null);
  const [side, setSide] = useState<PrintSide>('outer');
  const [printId, setPrintId] = useState<string | null>(null);
  const [present, setPresent] = useState<EditorSnapshot>(emptySnapshot);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [library, setLibrary] = useState(false);
  const [nameOpen, setNameOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [preview, setPreview] = useState('');
  const [notice, setNotice] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('');
  const [baseline, setBaseline] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving'>('idle');
  const [menu, setMenu] = useState<{ id: string; mode: 'menu' | 'rename' | 'delete'; top: number; left: number } | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const presentRef = useRef(present);
  const past = useRef<EditorSnapshot[]>([]);
  const future = useRef<EditorSnapshot[]>([]);
  const dragOrigin = useRef<EditorSnapshot | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const gizmoRef = useRef<HTMLDivElement>(null);
  const [, bump] = useState(0);
  presentRef.current = present;
  story.current.partColors = present.partColors;
  story.current.prints = present.prints;
  story.current.selectedPrintId = printId;
  story.current.selectedId = partId;

  const commit = (next: EditorSnapshot) => {
    past.current = [...past.current, cloneSnapshot(presentRef.current)].slice(-40);
    future.current = [];
    setPresent(next);
    bump((value) => value + 1);
  };

  const focus = (nextPart: string, nextSide: PrintSide) => {
    story.current.aim = partFocus(nextPart, nextSide);
    story.current.faceSide = nextSide;
    story.current.fitView = false;
    story.current.aiming = true;
    story.current.orbiting = false;
  };

  const selectPart = (id: string, nextSide = side) => {
    setPartId(id);
    setPrintId(null);
    story.current.selectedPrintId = null;
    focus(id, nextSide);
    if (window.innerWidth < 800) setSheetOpen(true);
  };

  useEffect(() => {
    if (!preset) return;
    setPresent(cloneSnapshot(preset));
    past.current = [];
    future.current = [];
    setPrintId(null);
    setActiveId(null);
    setProjectName('');
    setBaseline(null);
    setSaveState('idle');
  }, [preset]);

  useEffect(() => {
    story.current.editorPick = (id) => {
      if (!open) return;
      const hit = story.current.hitPrintId;
      const print = presentRef.current.prints.find((item) => item.id === hit);
      if (print) {
        setPartId(print.partId);
        setSide(print.side);
        setPrintId(print.id);
        focus(print.partId, print.side);
        if (window.innerWidth < 800) setSheetOpen(true);
        return;
      }
      if (!id) return;
      selectPart(id, side);
    };
  });

  useEffect(() => {
    if (!open) return;
    setPartId(null);
    setPrintId(null);
    story.current.zoom = 1;
    story.current.aiming = false;
    story.current.selectedId = null;
  }, [open, story]);

  useEffect(() => {
    if (!open) return;
    const node = gizmoRef.current;
    let frame = 0;
    const tick = () => {
      const gizmo = story.current.gizmo;
      if (node) {
        node.hidden = !gizmo.visible || !story.current.selectedPrintId;
        node.style.left = `${gizmo.x}px`;
        node.style.top = `${gizmo.y}px`;
        node.style.width = `${gizmo.width}px`;
        node.style.height = `${gizmo.height}px`;
        node.style.transformOrigin = 'center center';
        node.style.transform = gizmo.transform;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [open, story]);

  const undo = () => {
    const previous = past.current.pop();
    if (!previous) return;
    future.current.push(cloneSnapshot(presentRef.current));
    setPresent(previous);
    bump((value) => value + 1);
  };

  const redo = () => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(cloneSnapshot(presentRef.current));
    setPresent(next);
    bump((value) => value + 1);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!(event.metaKey || event.ctrlKey) || (key !== 'z' && key !== 'y')) return;
      event.preventDefault();
      if (key === 'y' || event.shiftKey) redo();
      else undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const updatePrint = (id: string, patch: Partial<PrintPlacement>, record: boolean) => {
    const next = {
      ...presentRef.current,
      prints: presentRef.current.prints.map((print) => (print.id === id ? { ...print, ...patch } : print)),
    };
    if (record) commit(next);
    else setPresent(next);
  };

  const startDrag = (kind: DragMode, event: ReactPointerEvent) => {
    event.stopPropagation();
    event.preventDefault();
    if (!printId) return;
    const print = presentRef.current.prints.find((item) => item.id === printId);
    if (!print) return;
    dragOrigin.current = cloneSnapshot(presentRef.current);
    const startX = event.clientX;
    const startY = event.clientY;
    const scales = printScales(print);
    const start = { ...print, scaleX: scales.x, scaleY: scales.y };
    const centerX = story.current.gizmo.x;
    const centerY = story.current.gizmo.y;
    const { rightX, rightY, downX, downY } = story.current.gizmo;
    const det = rightX * downY - rightY * downX || 1;
    const startAngle = Math.atan2(startY - centerY, startX - centerX);

    const move = (pointer: PointerEvent) => {
      const dx = pointer.clientX - startX;
      const dy = pointer.clientY - startY;
      const along = (dx * downY - dy * downX) / det;
      const across = (rightX * dy - rightY * dx) / det;
      if (kind === 'move') {
        updatePrint(print.id, {
          offsetU: Math.max(-1.2, Math.min(1.2, start.offsetU + along * (PRINT_SIZE * start.scaleX) / PRINT_SHIFT)),
          offsetV: Math.max(-1.2, Math.min(1.2, start.offsetV - across * (PRINT_SIZE * start.scaleY) / PRINT_SHIFT)),
        }, false);
        return;
      }
      if (kind === 'rotate') {
        const angle = Math.atan2(pointer.clientY - centerY, pointer.clientX - centerX);
        updatePrint(print.id, { rotation: start.rotation + (angle - startAngle) }, false);
        return;
      }
      const centerU = 0.5 + start.offsetU * PRINT_SHIFT;
      const centerV = 0.5 + start.offsetV * PRINT_SHIFT;
      const halfU = PRINT_SIZE * start.scaleX * 0.5;
      const halfV = PRINT_SIZE * start.scaleY * 0.5;
      const clampScale = (value: number) => Math.max(0.35, Math.min(3.2, value));
      if (kind === 'right' || kind === 'left') {
        const nextX = clampScale(start.scaleX * (1 + (kind === 'right' ? 1 : -1) * along));
        const nextHalf = PRINT_SIZE * nextX * 0.5;
        const fixed = kind === 'right' ? centerU - halfU : centerU + halfU;
        const nextCenter = kind === 'right' ? fixed + nextHalf : fixed - nextHalf;
        updatePrint(print.id, {
          scaleX: nextX,
          scale: nextX,
          offsetU: (nextCenter - 0.5) / PRINT_SHIFT,
        }, false);
        return;
      }
      const nextY = clampScale(start.scaleY * (1 + (kind === 'bottom' ? 1 : -1) * across));
      const nextHalf = PRINT_SIZE * nextY * 0.5;
      const fixed = kind === 'bottom' ? centerV + halfV : centerV - halfV;
      const nextCenter = kind === 'bottom' ? fixed - nextHalf : fixed + nextHalf;
      updatePrint(print.id, {
        scaleY: nextY,
        scale: nextY,
        offsetV: (nextCenter - 0.5) / PRINT_SHIFT,
      }, false);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (dragOrigin.current) {
        past.current = [...past.current, dragOrigin.current].slice(-40);
        future.current = [];
        dragOrigin.current = null;
        bump((value) => value + 1);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const addImage = async (file: File) => {
    if (!partId || !PRINTABLE.has(partId)) return;
    const image = await readFile(file);
    const print: PrintPlacement = {
      id: `${Date.now()}`,
      partId,
      side,
      image,
      name: file.name.replace(/\.[^.]+$/, ''),
      offsetU: 0,
      offsetV: 0,
      scale: 1,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
    };
    commit({ ...presentRef.current, prints: [...presentRef.current.prints, print] });
    setPrintId(print.id);
    focus(partId, side);
    if (window.innerWidth < 800) setSheetOpen(true);
  };

  const removeSelected = () => {
    if (!partId) return;
    const target = printId
      ?? [...present.prints].reverse().find((print) => print.partId === partId && print.side === side)?.id;
    if (!target) return;
    commit({ ...present, prints: present.prints.filter((print) => print.id !== target) });
    setPrintId(null);
  };

  const fallbackName = () => (language === 'ru' ? `Пара ${new Date().toLocaleDateString()}` : `Pair ${new Date().toLocaleDateString()}`);

  const shoot = () => {
    try {
      return story.current.capturePortrait?.() ?? story.current.capture?.() ?? '';
    } catch {
      return '';
    }
  };

  const finishSave = (id: string | null, name: string, thumbnail: string) => {
    setSaveState('saving');
    window.setTimeout(() => {
      try {
        const patch = designPatch(presentRef.current, name, thumbnail);
        let nextId = id;
        if (nextId) dispatch(updateDesign({ id: nextId, updates: patch }));
        else {
          const created = toDesignConfig(presentRef.current, name, thumbnail);
          dispatch(addDesign(created));
          nextId = created.id;
        }
        setActiveId(nextId);
        setProjectName(name);
        setBaseline(JSON.stringify(presentRef.current));
        setSaveState('idle');
        setNameOpen(false);
        setNotice(text.saved);
        window.setTimeout(() => setNotice(''), 1800);
      } catch {
        setSaveState('idle');
        setNotice('Save failed');
      }
    }, 180);
  };

  const openNaming = (suggested: string) => {
    setDraftName(suggested);
    setPreview(shoot());
    setNameOpen(true);
  };

  const save = () => {
    if (activeId) {
      finishSave(activeId, projectName || fallbackName(), shoot());
      return;
    }
    openNaming(projectName || fallbackName());
  };

  const saveAs = () => {
    const base = projectName || fallbackName();
    openNaming(activeId ? `${base} copy` : base);
  };

  const confirmSave = () => {
    const name = draftName.trim() || fallbackName();
    finishSave(null, name, preview || shoot());
  };

  const openDesign = (design: (typeof designs)[number]) => {
    const snapshot = snapshotFromDesign(design);
    if (!snapshot) return;
    setPresent(cloneSnapshot(snapshot));
    past.current = [];
    future.current = [];
    setPrintId(null);
    setActiveId(design.id);
    setProjectName(design.name);
    setBaseline(JSON.stringify(snapshot));
    setSaveState('idle');
    setLibrary(false);
    setMenu(null);
  };

  const renameDesign = (id: string) => {
    const name = renameValue.trim();
    if (!name) return;
    dispatch(updateDesign({ id, updates: { name } }));
    if (id === activeId) setProjectName(name);
    setMenu(null);
  };

  const duplicateDesign = (id: string) => {
    const design = designs.find((item) => item.id === id);
    const snapshot = design ? snapshotFromDesign(design) : null;
    if (!design || !snapshot) return;
    dispatch(addDesign(toDesignConfig(snapshot, `${design.name} copy`, design.thumbnail)));
    setMenu(null);
  };

  const removeDesign = (id: string) => {
    dispatch(deleteDesign(id));
    if (id === activeId) {
      setActiveId(null);
      setProjectName('');
      setBaseline(null);
    }
    setMenu(null);
  };

  const fitView = () => {
    story.current.fitView = true;
    story.current.aim = { yaw: 0.18, pitch: 0.05, zoom: 1 };
    story.current.aiming = true;
    story.current.orbiting = false;
  };

  const exportImage = () => {
    const url = story.current.capture?.();
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sole-craft.png';
    link.click();
  };

  const renderParts = () => (
    <div className="editor-parts">
      {PART_GROUPS[mode].map((group) => (
        <div key={group.key} className="editor-group">
          <p className="editor-group__label">{text[group.key]}</p>
          {group.ids.map((id) => (
            <button
              key={id}
              type="button"
              className={partId === id ? 'is-active' : ''}
              onClick={() => selectPart(id)}
            >
              {copy.parts[id]?.label ?? id}
            </button>
          ))}
        </div>
      ))}
    </div>
  );

  const partPrints = present.prints.filter((print) => print.partId === partId && print.side === side);
  const selectedPrint = present.prints.find((print) => print.id === printId) ?? null;
  const partLabel = partId ? copy.parts[partId]?.label ?? partId : '';
  const saved = designs.filter((design) => design.editor?.modelId === 'seen');
  const dirty = baseline === null || JSON.stringify(present) !== baseline;
  const status = saveState === 'saving' ? 'saving' : dirty ? 'unsaved' : 'saved';

  return (
    <div className={`editor${open ? ' is-open' : ''}${selectedPrint ? ' is-tuning' : ''}`} aria-hidden={!open}>
      <button type="button" className="editor-back" onClick={onExit}>{copy.exit}</button>
      <div className="editor-status">
        <strong>{projectName || text.untitled}</strong>
        <span className={`is-${status}`}>{status === 'saving' ? text.saving : status === 'unsaved' ? text.unsaved : text.savedState}</span>
      </div>

      <aside className="editor-left">
        <div className="editor-modes" role="tablist">
          {EDITOR_MODES.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              className={mode === item ? 'is-active' : ''}
              onClick={() => setMode(item)}
            >
              {text[item]}
            </button>
          ))}
        </div>
        {renderParts()}
      </aside>

      <aside className={`editor-right${sheetOpen ? ' is-open' : ''}`}>
        <button type="button" className="editor-sheet-toggle" onClick={() => setSheetOpen((value) => !value)}>
          {sheetOpen ? text.hide : text.show}
        </button>
        <div className="editor-mobile-nav">
          <div className="editor-modes" role="tablist">
            {EDITOR_MODES.map((item) => (
              <button key={item} type="button" className={mode === item ? 'is-active' : ''} onClick={() => setMode(item)}>
                {text[item]}
              </button>
            ))}
          </div>
          {renderParts()}
        </div>
        {!partId ? (
          <div className="editor-empty">
            <p>{text.selectTitle}</p>
            <span>{text.selectBody}</span>
          </div>
        ) : (
          <div className="editor-tools">
            <h2>{partLabel}</h2>
            <p className="editor-kicker">{text.changeColor}</p>
            <div className="editor-swatches">
              {SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  className={present.partColors[partId] === swatch || (!present.partColors[partId] && swatch === 'original') ? 'is-active' : ''}
                  style={{ background: swatch === 'original' ? 'linear-gradient(135deg, #f4f1ea 50%, #1a1a1c 50%)' : swatch }}
                  aria-label={swatch === 'original' ? text.original : swatch}
                  onClick={() => commit({
                    ...present,
                    partColors: { ...present.partColors, [partId]: swatch },
                  })}
                />
              ))}
            </div>
            {PRINTABLE.has(partId) ? (
              <>
                <div className="editor-sides">
                  {(['outer', 'inner'] as PrintSide[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={side === item ? 'is-active' : ''}
                      onClick={() => {
                        setSide(item);
                        setPrintId(null);
                        focus(partId, item);
                      }}
                    >
                      {item === 'outer' ? text.outer : text.inner}
                    </button>
                  ))}
                </div>
                <button type="button" className="editor-add" onClick={() => fileRef.current?.click()}>
                  + {text.addImage}
                </button>
                <ul className="editor-prints">
                  {partPrints.map((print) => (
                    <li key={print.id} className={print.id === printId ? 'is-active' : ''}>
                      <button type="button" onClick={() => { setPrintId(print.id); focus(print.partId, print.side); }}>
                        {print.name}
                      </button>
                      <button type="button" onClick={() => { setPrintId(print.id); focus(print.partId, print.side); }}>
                        {text.focus} ↗
                      </button>
                    </li>
                  ))}
                </ul>
                {selectedPrint ? (
                  <div className="editor-numbers">
                    <label>
                      {text.scale}
                      <input
                        type="range"
                        min="0.35"
                        max="3"
                        step="0.01"
                        value={printScales(selectedPrint).x}
                        onPointerDown={() => { dragOrigin.current = cloneSnapshot(presentRef.current); }}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          const current = printScales(selectedPrint);
                          const ratio = current.y / Math.max(current.x, 0.01);
                          updatePrint(selectedPrint.id, { scale: next, scaleX: next, scaleY: next * ratio }, false);
                        }}
                        onPointerUp={() => {
                          if (!dragOrigin.current) return;
                          past.current = [...past.current, dragOrigin.current].slice(-40);
                          future.current = [];
                          dragOrigin.current = null;
                          bump((value) => value + 1);
                        }}
                      />
                    </label>
                    <label>
                      {text.rotation}
                      <input
                        type="number"
                        value={Math.round((selectedPrint.rotation * 180) / Math.PI)}
                        onChange={(event) => updatePrint(selectedPrint.id, { rotation: (Number(event.target.value) * Math.PI) / 180 }, true)}
                      />
                    </label>
                  </div>
                ) : null}
                <button type="button" className="editor-remove" onClick={removeSelected} disabled={!partPrints.length}>
                  {text.remove}
                </button>
              </>
            ) : (
              <p className="editor-note">{text.noPrint}</p>
            )}
          </div>
        )}
      </aside>

      <div className={`print-gizmo${selectedPrint ? ' is-live' : ''}`} ref={gizmoRef} hidden>
        <button type="button" className="print-gizmo__move" aria-label="Move" onPointerDown={(event) => startDrag('move', event)} />
        <button type="button" className="print-gizmo__rotate" aria-label="Rotate" onPointerDown={(event) => startDrag('rotate', event)} />
        <button type="button" className="print-gizmo__edge print-gizmo__edge--left" aria-label="Stretch left" onPointerDown={(event) => startDrag('left', event)} />
        <button type="button" className="print-gizmo__edge print-gizmo__edge--right" aria-label="Stretch right" onPointerDown={(event) => startDrag('right', event)} />
        <button type="button" className="print-gizmo__edge print-gizmo__edge--top" aria-label="Stretch top" onPointerDown={(event) => startDrag('top', event)} />
        <button type="button" className="print-gizmo__edge print-gizmo__edge--bottom" aria-label="Stretch bottom" onPointerDown={(event) => startDrag('bottom', event)} />
        <span className="print-gizmo__center" />
      </div>

      <div className="editor-dock">
        <div className="editor-toolbar">
          <div className="editor-toolbar__group">
            <button type="button" onClick={undo} disabled={!past.current.length}>{text.undo}</button>
            <button type="button" onClick={redo} disabled={!future.current.length}>{text.redo}</button>
          </div>
          <div className="editor-toolbar__group">
            <button type="button" onClick={fitView}>{text.fit}</button>
            <button
              type="button"
              onClick={() => {
                if (!partId) return;
                commit({
                  ...present,
                  partColors: { ...present.partColors, [partId]: 'original' },
                  prints: present.prints.filter((print) => print.partId !== partId),
                });
                setPrintId(null);
              }}
              disabled={!partId}
            >
              {text.resetPart}
            </button>
            <button type="button" onClick={() => { commit(emptySnapshot()); setPrintId(null); }}>{text.resetAll}</button>
          </div>
          <div className="editor-toolbar__group">
            <button type="button" onClick={save} disabled={saveState === 'saving'}>{text.save}</button>
            <button type="button" onClick={saveAs} disabled={saveState === 'saving'}>{text.saveAs}</button>
            <button type="button" onClick={exportImage}>{text.export}</button>
            <button type="button" onClick={() => setLibrary(true)}>{text.designs}</button>
          </div>
        </div>
        {notice ? <span className="editor-notice">{notice}</span> : null}
      </div>

      {nameOpen ? (
        <div className="editor-modal" onClick={() => setNameOpen(false)}>
          <form
            className="editor-modal__card editor-save"
            role="dialog"
            aria-label={text.saveTitle}
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              confirmSave();
            }}
          >
            <div className="editor-modal__body">
              <div className="editor-modal__head">
                <h2>{text.saveTitle}</h2>
                <button type="button" className="editor-modal__close" aria-label={copy.close} onClick={() => setNameOpen(false)}>×</button>
              </div>
              <div className="editor-save__preview">
                {preview ? <img src={preview} alt="" /> : null}
              </div>
              <label className="editor-field">
                <span>{text.nameLabel}</span>
                <input
                  value={draftName}
                  autoFocus
                  maxLength={48}
                  onChange={(event) => setDraftName(event.target.value)}
                />
              </label>
            </div>
            <div className="editor-modal__bar">
              <button type="submit" className="editor-modal__save" disabled={saveState === 'saving'}>{text.saveDesign}</button>
            </div>
          </form>
        </div>
      ) : null}

      {library ? (
        <div className="editor-modal" onClick={() => { setLibrary(false); setMenu(null); }}>
          <div className="editor-modal__card editor-library" role="dialog" aria-label={text.designs} onClick={(event) => event.stopPropagation()}>
            <div className="editor-modal__body">
              <div className="editor-modal__head">
                <h2>{text.designs}</h2>
                <button type="button" className="editor-modal__close" aria-label={copy.close} onClick={() => { setLibrary(false); setMenu(null); }}>×</button>
              </div>
              {saved.length === 0 ? <p className="editor-note">{text.emptyDesigns}</p> : (
                <ul className="editor-designs">
                  {saved.map((design) => (
                    <li key={design.id} className={`editor-design${menu?.id === design.id ? ' is-open' : ''}`}>
                      <button type="button" className="editor-design__shot" onClick={() => openDesign(design)}>
                        {design.thumbnail ? <img src={design.thumbnail} alt="" /> : null}
                      </button>
                      <div className="editor-design__meta">
                        {menu?.id === design.id && menu.mode === 'rename' ? (
                          <input
                            className="editor-design__rename"
                            value={renameValue}
                            autoFocus
                            maxLength={48}
                            onChange={(event) => setRenameValue(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') renameDesign(design.id);
                              if (event.key === 'Escape') setMenu(null);
                            }}
                          />
                        ) : (
                          <button type="button" className="editor-design__name" onClick={() => openDesign(design)}>{design.name}</button>
                        )}
                        <button type="button" className="editor-design__cta" onClick={() => openDesign(design)}>{text.openDesign}</button>
                      </div>
                      <button
                        type="button"
                        className="editor-design__more"
                        aria-label={text.more}
                        onClick={(event) => {
                          if (menu?.id === design.id && menu.mode === 'menu') {
                            setMenu(null);
                            return;
                          }
                          const rect = event.currentTarget.getBoundingClientRect();
                          setMenu({ id: design.id, mode: 'menu', top: rect.bottom + 8, left: Math.max(16, rect.right - 188) });
                        }}
                      >
                        ···
                      </button>
                      {menu?.id === design.id && menu.mode !== 'rename' ? (
                        <div className="editor-menu" style={{ top: menu.top, left: menu.left }}>
                          {menu.mode === 'delete' ? (
                            <>
                              <p>{text.deleteTitle}</p>
                              <span>{text.deleteBody}</span>
                              <button type="button" className="is-danger" onClick={() => removeDesign(design.id)}>{text.removeDesign}</button>
                              <button type="button" onClick={() => setMenu(null)}>{text.cancel}</button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => { setRenameValue(design.name); setMenu({ id: design.id, mode: 'rename', top: menu.top, left: menu.left }); }}>{text.rename}</button>
                              <button type="button" onClick={() => duplicateDesign(design.id)}>{text.duplicate}</button>
                              <button type="button" className="is-danger" onClick={() => setMenu({ ...menu, mode: 'delete' })}>{text.removeDesign}</button>
                            </>
                          )}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <input
        ref={fileRef}
        className="editor-file"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void addImage(file);
        }}
      />
    </div>
  );
}

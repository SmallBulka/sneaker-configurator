import { useEffect, useMemo, useState } from 'react';
import { useCustomization } from '../contexts/Cust';
import type { TextureSettings } from '../contexts/Customization';
import './TextureControls.css';

type ZigSide = 'L' | 'R';

export const DEFAULT_TEXTURE_SETTINGS: TextureSettings = {
  scale: 0.42,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  repeatX: 1,
  repeatY: 1,
};

const SIZE_PRESETS = [
  { label: 'Мелко', scale: 0.28 },
  { label: 'Норма', scale: 0.42 },
  { label: 'Крупно', scale: 0.7 },
] as const;

function PlacementPreview({
  imageUrl,
  settings,
  mirrored,
}: {
  imageUrl: string | null;
  settings: TextureSettings;
  mirrored?: boolean;
}) {
  const sizePercent = Math.max(12, Math.min(95, settings.scale * 100));
  const xPercent = 50 + settings.offsetX * 100;
  const yPercent = 50 - settings.offsetY * 100;

  return (
    <div className="texture-preview" aria-label="Превью расположения на Zig">
      <div className="texture-preview__label">Zig · как на кроссовке</div>
      <div className="texture-preview__panel">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="texture-preview__image"
            style={{
              width: `${sizePercent}%`,
              height: `${sizePercent}%`,
              left: `${xPercent}%`,
              top: `${yPercent}%`,
              transform: `translate(-50%, -50%) rotate(${settings.rotation}deg) scaleX(${mirrored ? -1 : 1})`,
            }}
          />
        ) : (
          <span className="texture-preview__empty">Нет картинки</span>
        )}
      </div>
    </div>
  );
}

const TextureControls = () => {
  const {
    textureSettings,
    textureSettings_R,
    updateTextureSetting,
    updateTextureSetting_R,
    customTexture,
    customTexture_R,
    textureFile,
    textureFile_R,
  } = useCustomization();

  const hasAny = Boolean(customTexture || customTexture_R);
  const [activeSide, setActiveSide] = useState<ZigSide>('L');

  const effectiveSide: ZigSide =
    activeSide === 'L' && !customTexture && customTexture_R
      ? 'R'
      : activeSide === 'R' && !customTexture_R && customTexture
        ? 'L'
        : activeSide;

  const settings =
    effectiveSide === 'L' ? textureSettings : textureSettings_R;
  const update =
    effectiveSide === 'L' ? updateTextureSetting : updateTextureSetting_R;
  const file = effectiveSide === 'L' ? textureFile : textureFile_R;
  const hasActive =
    effectiveSide === 'L' ? Boolean(customTexture) : Boolean(customTexture_R);

  const imageUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  if (!hasAny) {
    return null;
  }

  const nudge = (key: 'offsetX' | 'offsetY', delta: number) => {
    const next = Math.max(-0.45, Math.min(0.45, settings[key] + delta));
    update(key, Number(next.toFixed(3)));
  };

  const handleReset = () => {
    update('scale', DEFAULT_TEXTURE_SETTINGS.scale);
    update('offsetX', 0);
    update('offsetY', 0);
    update('rotation', 0);
    update('repeatX', 1);
    update('repeatY', 1);
  };

  return (
    <div className="texture-controls">
      <div className="texture-controls__sides">
        <button
          type="button"
          disabled={!customTexture}
          className={`texture-controls__side ${effectiveSide === 'L' ? 'is-active' : ''}`}
          onClick={() => setActiveSide('L')}
        >
          Левый Zig
        </button>
        <button
          type="button"
          disabled={!customTexture_R}
          className={`texture-controls__side ${effectiveSide === 'R' ? 'is-active' : ''}`}
          onClick={() => setActiveSide('R')}
        >
          Правый Zig
        </button>
      </div>

      {!hasActive ? (
        <p className="texture-controls__hint">Загрузите картинку для этой стороны.</p>
      ) : (
        <>
          <PlacementPreview
            imageUrl={imageUrl}
            settings={settings}
            mirrored={effectiveSide === 'R'}
          />

          <div className="texture-controls__presets">
            <span className="texture-controls__presets-label">Размер</span>
            {SIZE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`texture-controls__preset ${
                  Math.abs(settings.scale - preset.scale) < 0.03 ? 'is-active' : ''
                }`}
                onClick={() => update('scale', preset.scale)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label className="texture-controls__slider">
            <span>
              Точный размер
              <strong>{Math.round(settings.scale * 100)}%</strong>
            </span>
            <input
              type="range"
              min={0.2}
              max={1.2}
              step={0.02}
              value={settings.scale}
              onChange={(e) => update('scale', parseFloat(e.target.value))}
            />
          </label>

          <div className="texture-controls__nudge">
            <span className="texture-controls__presets-label">Сдвиг</span>
            <div className="texture-controls__pad">
              <button type="button" onClick={() => nudge('offsetY', 0.04)} aria-label="Вверх">
                ↑
              </button>
              <div className="texture-controls__pad-mid">
                <button type="button" onClick={() => nudge('offsetX', -0.04)} aria-label="Влево">
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => {
                    update('offsetX', 0);
                    update('offsetY', 0);
                  }}
                >
                  ·
                </button>
                <button type="button" onClick={() => nudge('offsetX', 0.04)} aria-label="Вправо">
                  →
                </button>
              </div>
              <button type="button" onClick={() => nudge('offsetY', -0.04)} aria-label="Вниз">
                ↓
              </button>
            </div>
          </div>

          <label className="texture-controls__slider">
            <span>
              Поворот
              <strong>{Math.round(settings.rotation)}°</strong>
            </span>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={settings.rotation}
              onChange={(e) => update('rotation', parseFloat(e.target.value))}
            />
          </label>

          <button type="button" className="texture-controls__reset" onClick={handleReset}>
            Сбросить положение
          </button>
        </>
      )}
    </div>
  );
};

/** Компактное превью в углу экрана кастомизатора */
export function TexturePreviewHud() {
  const {
    customTexture,
    customTexture_R,
    textureSettings,
    textureSettings_R,
    textureFile,
    textureFile_R,
  } = useCustomization();

  const hasAny = Boolean(customTexture || customTexture_R);
  const [side, setSide] = useState<ZigSide>('L');

  const effectiveSide: ZigSide =
    side === 'L' && !customTexture && customTexture_R
      ? 'R'
      : side === 'R' && !customTexture_R && customTexture
        ? 'L'
        : side;

  const settings =
    effectiveSide === 'L' ? textureSettings : textureSettings_R;
  const file = effectiveSide === 'L' ? textureFile : textureFile_R;

  const imageUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  if (!hasAny) return null;

  return (
    <div className="texture-hud">
      <div className="texture-hud__tabs">
        {customTexture && (
          <button
            type="button"
            className={effectiveSide === 'L' ? 'is-active' : ''}
            onClick={() => setSide('L')}
          >
            L
          </button>
        )}
        {customTexture_R && (
          <button
            type="button"
            className={effectiveSide === 'R' ? 'is-active' : ''}
            onClick={() => setSide('R')}
          >
            R
          </button>
        )}
      </div>
      <PlacementPreview
        imageUrl={imageUrl}
        settings={settings}
        mirrored={effectiveSide === 'R'}
      />
    </div>
  );
}

export default TextureControls;

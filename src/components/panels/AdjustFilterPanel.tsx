import React, { useState } from 'react';
import { Palette, RotateCcw, Sliders, Sparkles, Wand2 } from 'lucide-react';
import {
  AdjustmentsState,
  createDefaultHsl,
  createDefaultSplitToning,
  HslColorKey,
} from '../../types/editor';
import {
  HSL_CHANNELS,
  isCurvesIdentity,
  isHslIdentity,
} from '../../utils/colorGrading';
import { FILTER_PRESETS, HistogramData } from '../../utils/imageEngine';
import { Md3Slider } from '../Md3Controls';
import { ToneCurveEditor } from '../ToneCurveEditor';

interface AdjustFilterPanelProps {
  adjustments: AdjustmentsState;
  histogram: HistogramData | null;
  previewThumbSrc: string | null;
  onUpdate: (patch: Partial<AdjustmentsState>, commit?: boolean) => void;
  onAutoEnhance: () => void;
  onReset: () => void;
}

type AdjustSubTab = 'filters' | 'light' | 'curves' | 'hsl' | 'effects';

const RAINBOW_TRACK =
  'linear-gradient(90deg, #ff3b30 0%, #ff9500 17%, #ffcc00 33%, #34c759 50%, #00c7be 67%, #007aff 83%, #af52de 92%, #ff3b30 100%)';
const TEMP_TRACK = 'linear-gradient(90deg, #3b82f6 0%, #9ca3af 50%, #f59e0b 100%)';
const TINT_TRACK = 'linear-gradient(90deg, #22c55e 0%, #9ca3af 50%, #ec4899 100%)';

const HistogramChart: React.FC<{ data: HistogramData | null }> = ({ data }) => {
  if (!data) return null;
  const toPath = (arr: number[]) => {
    const w = 280;
    const h = 52;
    const step = w / (arr.length - 1);
    let d = `M 0 ${h}`;
    arr.forEach((v, i) => {
      d += ` L ${(i * step).toFixed(1)} ${(h - v * (h - 6)).toFixed(1)}`;
    });
    d += ` L ${w} ${h} Z`;
    return d;
  };

  return (
    <div
      style={{
        background: 'var(--md-sys-color-surface-container-lowest)',
        borderRadius: 'var(--md-shape-md)',
        padding: '5px 8px',
        border: '1px solid var(--md-sys-color-outline-variant)',
      }}
    >
      <svg viewBox="0 0 280 52" style={{ width: '100%', height: 48, display: 'block' }}>
        <path d={toPath(data.r)} fill="rgba(255, 90, 95, 0.35)" />
        <path d={toPath(data.g)} fill="rgba(75, 210, 130, 0.35)" />
        <path d={toPath(data.b)} fill="rgba(85, 165, 255, 0.35)" />
        <path
          d={toPath(data.luma)}
          fill="rgba(255, 255, 255, 0.16)"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
};

export const AdjustFilterPanel: React.FC<AdjustFilterPanelProps> = ({
  adjustments,
  histogram,
  previewThumbSrc,
  onUpdate,
  onAutoEnhance,
  onReset,
}) => {
  const [subTab, setSubTab] = useState<AdjustSubTab>('filters');
  const [hslKey, setHslKey] = useState<HslColorKey>('red');

  const filtersModified = adjustments.filterPreset !== 'none';
  const lightModified =
    adjustments.exposure !== 0 ||
    adjustments.brightness !== 0 ||
    adjustments.contrast !== 0 ||
    adjustments.highlights !== 0 ||
    adjustments.shadows !== 0 ||
    adjustments.whites !== 0 ||
    adjustments.blacks !== 0 ||
    adjustments.warmth !== 0 ||
    adjustments.tint !== 0 ||
    adjustments.vibrance !== 0 ||
    adjustments.saturation !== 0 ||
    adjustments.hue !== 0;
  const curvesModified = !isCurvesIdentity(adjustments.curves);
  const hslModified = !isHslIdentity(adjustments.hsl);
  const effectsModified =
    adjustments.dehaze !== 0 ||
    adjustments.sharpen !== 0 ||
    adjustments.vignette !== 0 ||
    adjustments.fade !== 0 ||
    adjustments.grain !== 0 ||
    adjustments.blur !== 0 ||
    adjustments.splitToning.highlightSat > 0 ||
    adjustments.splitToning.shadowSat > 0;

  const subTabs: Array<{ id: AdjustSubTab; label: string; dot: boolean }> = [
    { id: 'filters', label: '滤镜', dot: filtersModified },
    { id: 'light', label: '光影', dot: lightModified },
    { id: 'curves', label: '曲线', dot: curvesModified },
    { id: 'hsl', label: 'HSL', dot: hslModified },
    { id: 'effects', label: '色调', dot: effectsModified },
  ];

  const activeHslMeta = HSL_CHANNELS.find((c) => c.key === hslKey)!;
  const activeHslVal = adjustments.hsl[hslKey];

  const updateHslChannel = (patch: Partial<{ h: number; s: number; l: number }>, commit = false) => {
    onUpdate(
      {
        hsl: {
          ...adjustments.hsl,
          [hslKey]: { ...activeHslVal, ...patch },
        },
      },
      commit
    );
  };

  const updateSplitToning = (
    patch: Partial<AdjustmentsState['splitToning']>,
    commit = false
  ) => {
    onUpdate(
      {
        splitToning: { ...adjustments.splitToning, ...patch },
      },
      commit
    );
  };

  return (
    <>
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Sliders size={14} /> 直方图与快捷调色
          </span>
        </div>

        <HistogramChart data={histogram} />

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="md3-btn md3-btn-tonal"
            style={{ flex: 1, height: 32, fontSize: 12 }}
            onClick={onAutoEnhance}
          >
            <Wand2 size={14} />
            <span>一键自动增强</span>
          </button>
          <button
            type="button"
            className="md3-btn md3-btn-outlined"
            style={{ height: 32, fontSize: 12 }}
            onClick={onReset}
            title="重置全部调色参数"
          >
            <RotateCcw size={13} />
            <span>全部重置</span>
          </button>
        </div>

        <div className="adjust-subtabs" role="tablist">
          {subTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={subTab === t.id}
              className={`adjust-subtab-btn ${subTab === t.id ? 'active' : ''}`}
              onClick={() => setSubTab(t.id)}
            >
              <span>{t.label}</span>
              {t.dot && <span className="adjust-subtab-dot" />}
            </button>
          ))}
        </div>
      </div>

      {/* 1. FILTERS */}
      {subTab === 'filters' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">
              <Sparkles size={14} /> 风格滤镜 ({FILTER_PRESETS.length}款)
            </span>
          </div>

          <div className="filter-grid">
            {FILTER_PRESETS.map((preset) => {
              const active = adjustments.filterPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`filter-card ${active ? 'active' : ''}`}
                  onClick={() => onUpdate({ filterPreset: preset.id }, true)}
                >
                  <div className="filter-swatch">
                    {previewThumbSrc ? (
                      <img
                        src={previewThumbSrc}
                        alt={preset.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          filter: preset.cssHint,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          background: 'linear-gradient(135deg, #6750A4, #EB7356)',
                          filter: preset.cssHint,
                        }}
                      />
                    )}
                  </div>
                  <span className="filter-name">{preset.name}</span>
                </button>
              );
            })}
          </div>

          {adjustments.filterPreset !== 'none' && (
            <Md3Slider
              label="滤镜强度"
              value={adjustments.filterIntensity}
              min={0}
              max={100}
              unit="%"
              defaultValue={100}
              onChange={(v) => onUpdate({ filterIntensity: v })}
              onCommit={() => onUpdate({}, true)}
            />
          )}
        </div>
      )}

      {/* 2. LIGHT & WHITE BALANCE */}
      {subTab === 'light' && (
        <>
          <div className="md3-section">
            <div className="md3-section-header">
              <span className="md3-section-title">光影层次</span>
              <button
                type="button"
                className="md3-btn md3-btn-text"
                style={{ height: 24, fontSize: 11, padding: '0 6px' }}
                onClick={() =>
                  onUpdate(
                    {
                      exposure: 0,
                      brightness: 0,
                      contrast: 0,
                      highlights: 0,
                      shadows: 0,
                      whites: 0,
                      blacks: 0,
                    },
                    true
                  )
                }
              >
                重置光影
              </button>
            </div>

            <Md3Slider
              label="曝光度"
              value={adjustments.exposure}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ exposure: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="对比度"
              value={adjustments.contrast}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ contrast: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="高光 (Highlights)"
              value={adjustments.highlights}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ highlights: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="阴影 (Shadows)"
              value={adjustments.shadows}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ shadows: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="白色色阶 (Whites)"
              value={adjustments.whites}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ whites: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="黑色色阶 (Blacks)"
              value={adjustments.blacks}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ blacks: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="亮度"
              value={adjustments.brightness}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ brightness: v })}
              onCommit={() => onUpdate({}, true)}
            />
          </div>

          <div className="md3-section">
            <div className="md3-section-header">
              <span className="md3-section-title">白平衡与色彩</span>
              <button
                type="button"
                className="md3-btn md3-btn-text"
                style={{ height: 24, fontSize: 11, padding: '0 6px' }}
                onClick={() =>
                  onUpdate(
                    { warmth: 0, tint: 0, vibrance: 0, saturation: 0, hue: 0 },
                    true
                  )
                }
              >
                重置色彩
              </button>
            </div>

            <Md3Slider
              label="色温 (冷 ↔ 暖)"
              value={adjustments.warmth}
              min={-100}
              max={100}
              defaultValue={0}
              trackBackground={TEMP_TRACK}
              onChange={(v) => onUpdate({ warmth: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="色调 (绿 ↔ 洋红)"
              value={adjustments.tint}
              min={-100}
              max={100}
              defaultValue={0}
              trackBackground={TINT_TRACK}
              onChange={(v) => onUpdate({ tint: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="自然饱和度 (Vibrance)"
              value={adjustments.vibrance}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ vibrance: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="饱和度"
              value={adjustments.saturation}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ saturation: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="全局色相偏移"
              value={adjustments.hue}
              min={-180}
              max={180}
              unit="°"
              defaultValue={0}
              trackBackground={RAINBOW_TRACK}
              onChange={(v) => onUpdate({ hue: v })}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        </>
      )}

      {/* 3. TONE CURVES */}
      {subTab === 'curves' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">RGB / 分通道影调曲线</span>
          </div>
          <ToneCurveEditor
            curves={adjustments.curves}
            histogram={histogram}
            onChange={(curves, commit) => onUpdate({ curves }, commit)}
          />
        </div>
      )}

      {/* 4. 8-CHANNEL HSL MIXER */}
      {subTab === 'hsl' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">
              <Palette size={14} /> HSL 分色混合器
            </span>
            <button
              type="button"
              className="md3-btn md3-btn-text"
              style={{ height: 24, fontSize: 11, padding: '0 6px' }}
              onClick={() => onUpdate({ hsl: createDefaultHsl() }, true)}
            >
              重置全部 HSL
            </button>
          </div>

          <div className="hsl-color-grid">
            {HSL_CHANNELS.map((ch) => {
              const v = adjustments.hsl[ch.key];
              const modified = v.h !== 0 || v.s !== 0 || v.l !== 0;
              return (
                <button
                  key={ch.key}
                  type="button"
                  className={`hsl-color-btn ${hslKey === ch.key ? 'active' : ''}`}
                  onClick={() => setHslKey(ch.key)}
                >
                  <span className="hsl-dot" style={{ background: ch.swatch }} />
                  <span>{ch.label}</span>
                  {modified && <span className="hsl-modified-pip" />}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              paddingTop: 2,
            }}
          >
            <span style={{ fontWeight: 700, color: activeHslMeta.swatch }}>
              当前通道：{activeHslMeta.label}色系
            </span>
            <button
              type="button"
              className="md3-btn md3-btn-text"
              style={{ height: 24, fontSize: 11, padding: '0 6px' }}
              onClick={() => updateHslChannel({ h: 0, s: 0, l: 0 }, true)}
            >
              重置该色
            </button>
          </div>

          <Md3Slider
            label="色相 (Hue)"
            value={activeHslVal.h}
            min={-100}
            max={100}
            defaultValue={0}
            onChange={(h) => updateHslChannel({ h })}
            onCommit={() => onUpdate({}, true)}
          />
          <Md3Slider
            label="饱和度 (Saturation)"
            value={activeHslVal.s}
            min={-100}
            max={100}
            defaultValue={0}
            onChange={(s) => updateHslChannel({ s })}
            onCommit={() => onUpdate({}, true)}
          />
          <Md3Slider
            label="明度 (Luminance)"
            value={activeHslVal.l}
            min={-100}
            max={100}
            defaultValue={0}
            onChange={(l) => updateHslChannel({ l })}
            onCommit={() => onUpdate({}, true)}
          />
        </div>
      )}

      {/* 5. SPLIT TONING & OPTICAL EFFECTS */}
      {subTab === 'effects' && (
        <>
          <div className="md3-section">
            <div className="md3-section-header">
              <span className="md3-section-title">分离色调 (Split Toning)</span>
              <button
                type="button"
                className="md3-btn md3-btn-text"
                style={{ height: 24, fontSize: 11, padding: '0 6px' }}
                onClick={() => onUpdate({ splitToning: createDefaultSplitToning() }, true)}
              >
                重置分离色调
              </button>
            </div>

            <Md3Slider
              label="高光色相"
              value={adjustments.splitToning.highlightHue}
              min={0}
              max={360}
              unit="°"
              defaultValue={40}
              trackBackground={RAINBOW_TRACK}
              onChange={(highlightHue) => updateSplitToning({ highlightHue })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="高光染色强度"
              value={adjustments.splitToning.highlightSat}
              min={0}
              max={100}
              unit="%"
              defaultValue={0}
              onChange={(highlightSat) => updateSplitToning({ highlightSat })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="阴影色相"
              value={adjustments.splitToning.shadowHue}
              min={0}
              max={360}
              unit="°"
              defaultValue={220}
              trackBackground={RAINBOW_TRACK}
              onChange={(shadowHue) => updateSplitToning({ shadowHue })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="阴影染色强度"
              value={adjustments.splitToning.shadowSat}
              min={0}
              max={100}
              unit="%"
              defaultValue={0}
              onChange={(shadowSat) => updateSplitToning({ shadowSat })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="高光 / 阴影平衡"
              value={adjustments.splitToning.balance}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(balance) => updateSplitToning({ balance })}
              onCommit={() => onUpdate({}, true)}
            />
          </div>

          <div className="md3-section">
            <div className="md3-section-header">
              <span className="md3-section-title">光学质感与特效</span>
            </div>
            <Md3Slider
              label="去雾 (Dehaze)"
              value={adjustments.dehaze}
              min={-100}
              max={100}
              defaultValue={0}
              onChange={(v) => onUpdate({ dehaze: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="锐化细节"
              value={adjustments.sharpen}
              min={0}
              max={100}
              unit="%"
              defaultValue={0}
              onChange={(v) => onUpdate({ sharpen: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="暗角 (Vignette)"
              value={adjustments.vignette}
              min={0}
              max={100}
              unit="%"
              defaultValue={0}
              onChange={(v) => onUpdate({ vignette: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="胶片褪色"
              value={adjustments.fade}
              min={0}
              max={100}
              unit="%"
              defaultValue={0}
              onChange={(v) => onUpdate({ fade: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="胶片颗粒"
              value={adjustments.grain}
              min={0}
              max={100}
              unit="%"
              defaultValue={0}
              onChange={(v) => onUpdate({ grain: v })}
              onCommit={() => onUpdate({}, true)}
            />
            <Md3Slider
              label="柔光模糊"
              value={adjustments.blur}
              min={0}
              max={20}
              step={0.5}
              unit="px"
              defaultValue={0}
              onChange={(v) => onUpdate({ blur: v })}
              onCommit={() => onUpdate({}, true)}
            />
          </div>
        </>
      )}
    </>
  );
};

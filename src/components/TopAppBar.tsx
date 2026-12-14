import React, { useState } from 'react';
import {
  Check,
  Download,
  Eye,
  FolderPlus,
  Moon,
  Palette,
  Redo2,
  Sparkles,
  Sun,
  Undo2,
  Wand2,
} from 'lucide-react';
import { ThemeMode, ThemeSeed, UiStyle, WorkspaceTab } from '../types/editor';
import { Md3SegmentedButtons } from './Md3Controls';

interface TopAppBarProps {
  activeTab: WorkspaceTab;
  hasSingleImage: boolean;
  canUndo: boolean;
  canRedo: boolean;
  isComparing: boolean;
  themeMode: ThemeMode;
  themeSeed: ThemeSeed;
  uiStyle: UiStyle;
  onUndo: () => void;
  onRedo: () => void;
  onCompareStart: () => void;
  onCompareEnd: () => void;
  onToggleThemeMode: () => void;
  onSelectSeed: (seed: ThemeSeed) => void;
  onSelectStyle: (style: UiStyle) => void;
  onImportClick: () => void;
  onLoadSamples: () => void;
  onOpenExport: () => void;
}

const SEEDS: Array<{ id: ThemeSeed; name: string; color: string }> = [
  { id: 'violet', name: '紫罗兰', color: '#6750A4' },
  { id: 'teal', name: '青碧蓝', color: '#006A6A' },
  { id: 'terracotta', name: '赤陶橙', color: '#9C4221' },
  { id: 'blue', name: '晴空蓝', color: '#1B60A5' },
  { id: 'rose', name: '玫瑰粉', color: '#984061' },
];

export const TopAppBar: React.FC<TopAppBarProps> = ({
  activeTab,
  hasSingleImage,
  canUndo,
  canRedo,
  isComparing,
  themeMode,
  themeSeed,
  uiStyle,
  onUndo,
  onRedo,
  onCompareStart,
  onCompareEnd,
  onToggleThemeMode,
  onSelectSeed,
  onSelectStyle,
  onImportClick,
  onLoadSamples,
  onOpenExport,
}) => {
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <header className="top-app-bar">
      <div className="top-brand">
        <div className="brand-badge">
          <Sparkles size={19} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="brand-title">流光工坊</div>
          <span className="brand-sub">
            {uiStyle === 'glass' ? 'Liquid Glass · 全能修图与拼图' : 'Material Design 3 · 全能修图与拼图'}
          </span>
        </div>
      </div>

      <div className="top-actions">
        {activeTab !== 'collage' && activeTab !== 'slicer' && (
          <>
            <button
              type="button"
              className="md3-icon-btn"
              onClick={onUndo}
              disabled={!canUndo}
              title="撤销 (Ctrl+Z)"
            >
              <Undo2 size={18} />
            </button>
            <button
              type="button"
              className="md3-icon-btn"
              onClick={onRedo}
              disabled={!canRedo}
              title="重做 (Ctrl+Y)"
            >
              <Redo2 size={18} />
            </button>
            {hasSingleImage && (
              <button
                type="button"
                className={`md3-icon-btn ${isComparing ? 'active' : ''}`}
                onPointerDown={onCompareStart}
                onPointerUp={onCompareEnd}
                onPointerLeave={onCompareEnd}
                onPointerCancel={onCompareEnd}
                onContextMenu={(e) => e.preventDefault()}
                title="按住对比原图"
              >
                <Eye size={18} />
              </button>
            )}
          </>
        )}

        <button
          type="button"
          className="md3-icon-btn hide-mobile"
          onClick={onLoadSamples}
          title="加载示例素材"
        >
          <Wand2 size={18} />
        </button>

        <button
          type="button"
          className="md3-icon-btn"
          onClick={() => setPaletteOpen((p) => !p)}
          title="MD3 主题色板"
        >
          <Palette size={18} />
        </button>

        <button
          type="button"
          className="md3-icon-btn"
          onClick={onToggleThemeMode}
          title={themeMode === 'dark' ? '切换浅色模式' : '切换深色模式'}
        >
          {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button type="button" className="md3-btn md3-btn-tonal" onClick={onImportClick}>
          <FolderPlus size={16} />
          <span className="hide-mobile">导入</span>
        </button>

        <button type="button" className="md3-btn md3-btn-filled" onClick={onOpenExport}>
          <Download size={16} />
          <span>导出</span>
        </button>

        {paletteOpen && (
          <>
            <div
              style={{ position: 'fixed', inset: 0, zIndex: 55 }}
              onClick={() => setPaletteOpen(false)}
            />
            <div className="theme-popover">
              <div style={{ fontSize: 13, fontWeight: 700 }}>界面视觉风格</div>
              <Md3SegmentedButtons<UiStyle>
                value={uiStyle}
                onChange={onSelectStyle}
                options={[
                  { value: 'glass', label: '液态玻璃' },
                  { value: 'md3', label: 'Material 3' },
                ]}
              />
              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>动态主题色</div>
              <div className="seed-dots">
                {SEEDS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`seed-dot ${themeSeed === s.id ? 'active' : ''}`}
                    style={{ background: s.color }}
                    title={s.name}
                    onClick={() => {
                      onSelectSeed(s.id);
                      setPaletteOpen(false);
                    }}
                  >
                    {themeSeed === s.id && <Check size={15} />}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 11, color: 'var(--md-sys-color-on-surface-variant)', lineHeight: 1.45 }}>
                {uiStyle === 'glass'
                  ? '液态玻璃实时叠加背景光晕与镜面高光，支持深浅模式与 5 套色阶。'
                  : '所有按钮、滑块、容器与导航指示器实时跟随 Material You 色阶变化。'}
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

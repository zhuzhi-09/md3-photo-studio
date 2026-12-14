import React from 'react';
import {
  ArrowLeftRight,
  FlipHorizontal2,
  Grid,
  ImagePlus,
  Layers,
  LayoutGrid,
  MoveVertical,
  RotateCw,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { CollageImageItem, CollageMode, CollageState } from '../../types/editor';
import { COLLAGE_GRADIENTS, COLLAGE_LAYOUTS } from '../../utils/collageEngine';
import { Md3Chip, Md3SegmentedButtons, Md3Slider, Md3Switch } from '../Md3Controls';

interface CollagePanelProps {
  collage: CollageState;
  selectedIndex: number | null;
  swapSourceIndex: number | null;
  hasSingleEditorImage: boolean;
  onUpdateCollage: (patch: Partial<CollageState>) => void;
  onUpdateImageAt: (index: number, patch: Partial<CollageImageItem>) => void;
  onRemoveImageAt: (index: number) => void;
  onSelectIndex: (index: number | null) => void;
  onStartSwap: (index: number) => void;
  onAddFilesClick: () => void;
  onImportCurrentEditorImage: () => void;
  onLoadSamples: () => void;
}

const RATIOS = ['1:1', '3:4', '4:3', '9:16', '16:9', '2:3'];
const BG_COLORS = ['#FFFFFF', '#F5EFF7', '#141218', '#000000', '#F2E5D5', '#DCE8E6', '#FFD9E2'];

export const CollagePanel: React.FC<CollagePanelProps> = ({
  collage,
  selectedIndex,
  swapSourceIndex,
  hasSingleEditorImage,
  onUpdateCollage,
  onUpdateImageAt,
  onRemoveImageAt,
  onSelectIndex,
  onStartSwap,
  onAddFilesClick,
  onImportCurrentEditorImage,
  onLoadSamples,
}) => {
  const selectedItem =
    selectedIndex !== null && collage.images[selectedIndex] ? collage.images[selectedIndex] : null;

  const recommendedLayouts = COLLAGE_LAYOUTS.filter((l) => {
    const count = Math.max(1, Math.min(9, collage.images.length || 4));
    return l.count === count;
  });

  return (
    <>
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <LayoutGrid size={14} /> 拼图模式
          </span>
        </div>

        <Md3SegmentedButtons<CollageMode>
          value={collage.mode}
          onChange={(mode) => onUpdateCollage({ mode })}
          options={[
            { value: 'grid', label: '网格', icon: <LayoutGrid size={13} /> },
            { value: 'stitch', label: '长图', icon: <MoveVertical size={13} /> },
            { value: 'freestyle', label: '自由', icon: <Layers size={13} /> },
          ]}
        />
      </div>

      {/* Photo Tray */}
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">素材图片 ({collage.images.length}张)</span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="md3-btn md3-btn-text"
              style={{ height: 28, fontSize: 12, padding: '0 8px' }}
              onClick={onLoadSamples}
            >
              <Sparkles size={13} />
              <span>示例4图</span>
            </button>
            <button
              type="button"
              className="md3-btn md3-btn-tonal"
              style={{ height: 28, fontSize: 12, padding: '0 10px' }}
              onClick={onAddFilesClick}
            >
              <ImagePlus size={13} />
              <span>加图</span>
            </button>
          </div>
        </div>

        {hasSingleEditorImage && (
          <button
            type="button"
            className="md3-btn md3-btn-outlined"
            style={{ width: '100%', height: 32, fontSize: 12 }}
            onClick={onImportCurrentEditorImage}
          >
            <Wand2 size={13} />
            <span>将当前精修图加入拼图</span>
          </button>
        )}

        {collage.images.length > 0 && (
          <div className="photo-tray">
            {collage.images.map((img, idx) => (
              <div
                key={img.id}
                className={`tray-thumb ${selectedIndex === idx ? 'selected' : ''}`}
                onClick={() => onSelectIndex(idx)}
              >
                <img src={img.src} alt={img.name} />
                <button
                  type="button"
                  className="tray-thumb-del"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveImageAt(idx);
                  }}
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Photo Micro-Controls */}
      {selectedItem && selectedIndex !== null && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">选中格子 #{selectedIndex + 1} 调整</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className={`md3-btn ${swapSourceIndex === selectedIndex ? 'md3-btn-filled' : 'md3-btn-tonal'}`}
                style={{ height: 26, fontSize: 11, padding: '0 8px' }}
                onClick={() => onStartSwap(selectedIndex)}
              >
                <ArrowLeftRight size={12} />
                <span>{swapSourceIndex === selectedIndex ? '点另一格交换' : '交换位置'}</span>
              </button>
              <button
                type="button"
                className="md3-icon-btn"
                style={{ width: 28, height: 28, minWidth: 28 }}
                onClick={() => onRemoveImageAt(selectedIndex)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="chip-wrap">
            <Md3Chip
              label="旋转 90°"
              icon={<RotateCw size={12} />}
              onClick={() =>
                onUpdateImageAt(selectedIndex, {
                  rotate90: ((selectedItem.rotate90 + 90) % 360) as 0 | 90 | 180 | 270,
                })
              }
            />
            <Md3Chip
              label="镜像"
              selected={selectedItem.flipH}
              icon={<FlipHorizontal2 size={12} />}
              onClick={() => onUpdateImageAt(selectedIndex, { flipH: !selectedItem.flipH })}
            />
            <Md3Chip
              label="复位位置"
              onClick={() => onUpdateImageAt(selectedIndex, { panX: 0, panY: 0, zoom: 1 })}
            />
          </div>

          <Md3Slider
            label="格内缩放"
            value={Math.round(selectedItem.zoom * 100)}
            min={100}
            max={300}
            unit="%"
            defaultValue={100}
            onChange={(v) => onUpdateImageAt(selectedIndex, { zoom: v / 100 })}
          />

          {collage.mode === 'freestyle' && (
            <>
              <Md3Slider
                label="自由旋转"
                value={selectedItem.freeRotate}
                min={-45}
                max={45}
                unit="°"
                defaultValue={0}
                onChange={(v) => onUpdateImageAt(selectedIndex, { freeRotate: v })}
              />
              <Md3Slider
                label="照片大小"
                value={Math.round(selectedItem.freeW * 100)}
                min={15}
                max={85}
                unit="%"
                defaultValue={42}
                onChange={(v) => {
                  const ratio = selectedItem.naturalHeight / (selectedItem.naturalWidth || 1);
                  const w = v / 100;
                  onUpdateImageAt(selectedIndex, { freeW: w, freeH: Math.min(0.85, w * ratio) });
                }}
              />
            </>
          )}
        </div>
      )}

      {/* Mode Specific Controls */}
      {collage.mode === 'grid' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">
              <Grid size={14} /> 布局模板 (优先匹配 {Math.max(1, Math.min(9, collage.images.length || 4))} 图)
            </span>
          </div>

          <div className="layout-template-grid">
            {(recommendedLayouts.length > 0 ? recommendedLayouts : COLLAGE_LAYOUTS.slice(0, 8)).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className={`layout-tpl-btn ${collage.layoutId === tpl.id ? 'active' : ''}`}
                title={tpl.name}
                onClick={() => onUpdateCollage({ layoutId: tpl.id })}
              >
                <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                  {tpl.cells.map((c, i) => (
                    <rect
                      key={i}
                      x={c.x * 100 + 3}
                      y={c.y * 100 + 3}
                      width={Math.max(4, c.w * 100 - 6)}
                      height={Math.max(4, c.h * 100 - 6)}
                      rx={6}
                      fill="currentColor"
                      opacity={0.78}
                    />
                  ))}
                </svg>
              </button>
            ))}
          </div>

          <details style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>
            <summary style={{ cursor: 'pointer', padding: '4px 0' }}>查看全部 {COLLAGE_LAYOUTS.length} 种宫格模板</summary>
            <div className="layout-template-grid" style={{ marginTop: 8 }}>
              {COLLAGE_LAYOUTS.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`layout-tpl-btn ${collage.layoutId === tpl.id ? 'active' : ''}`}
                  title={`${tpl.count}图 · ${tpl.name}`}
                  onClick={() => onUpdateCollage({ layoutId: tpl.id })}
                >
                  <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                    {tpl.cells.map((c, i) => (
                      <rect
                        key={i}
                        x={c.x * 100 + 3}
                        y={c.y * 100 + 3}
                        width={Math.max(4, c.w * 100 - 6)}
                        height={Math.max(4, c.h * 100 - 6)}
                        rx={5}
                        fill="currentColor"
                        opacity={0.78}
                      />
                    ))}
                  </svg>
                </button>
              ))}
            </div>
          </details>
        </div>
      )}

      {collage.mode === 'stitch' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">长图拼接设置</span>
          </div>
          <Md3SegmentedButtons<'vertical' | 'horizontal'>
            value={collage.stitchDirection}
            onChange={(stitchDirection) => onUpdateCollage({ stitchDirection })}
            options={[
              { value: 'vertical', label: '竖向长图 (电影/截图)' },
              { value: 'horizontal', label: '横向长图' },
            ]}
          />
          <Md3SegmentedButtons<'fit' | 'original'>
            value={collage.stitchAlign}
            onChange={(stitchAlign) => onUpdateCollage({ stitchAlign })}
            options={[
              { value: 'fit', label: '智能等宽对齐' },
              { value: 'original', label: '保持各自比例居中' },
            ]}
          />
        </div>
      )}

      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">画布比例、间距与背景</span>
        </div>

        {collage.mode !== 'stitch' && (
          <div className="chip-wrap">
            {RATIOS.map((r) => (
              <Md3Chip
                key={r}
                label={r}
                selected={collage.aspectRatio === r}
                onClick={() => onUpdateCollage({ aspectRatio: r })}
              />
            ))}
          </div>
        )}

        <Md3Slider
          label="外边距 (Padding)"
          value={collage.padding}
          min={0}
          max={90}
          defaultValue={28}
          onChange={(padding) => onUpdateCollage({ padding })}
        />
        {collage.mode !== 'freestyle' && (
          <Md3Slider
            label="图片间距 (Gap)"
            value={collage.gap}
            min={0}
            max={60}
            defaultValue={18}
            onChange={(gap) => onUpdateCollage({ gap })}
          />
        )}
        <Md3Slider
          label="圆角弧度"
          value={collage.radius}
          min={0}
          max={60}
          defaultValue={20}
          onChange={(radius) => onUpdateCollage({ radius })}
        />
        <Md3Slider
          label="立体阴影"
          value={collage.shadow}
          min={0}
          max={40}
          defaultValue={12}
          onChange={(shadow) => onUpdateCollage({ shadow })}
        />

        <Md3SegmentedButtons<'color' | 'gradient' | 'transparent'>
          value={collage.bgType}
          onChange={(bgType) => onUpdateCollage({ bgType })}
          options={[
            { value: 'color', label: '纯色背景' },
            { value: 'gradient', label: '渐变背景' },
            { value: 'transparent', label: '透明底' },
          ]}
        />

        {collage.bgType === 'color' && (
          <div className="color-swatch-row">
            {BG_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-swatch ${collage.bgColor === c ? 'active' : ''}`}
                style={{ background: c }}
                onClick={() => onUpdateCollage({ bgColor: c })}
              />
            ))}
            <input
              type="color"
              value={collage.bgColor}
              onChange={(e) => onUpdateCollage({ bgColor: e.target.value })}
              style={{ width: 28, height: 26, border: 'none', background: 'transparent' }}
            />
          </div>
        )}

        {collage.bgType === 'gradient' && (
          <div className="color-swatch-row">
            {COLLAGE_GRADIENTS.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`color-swatch ${collage.bgGradient === g.css ? 'active' : ''}`}
                style={{ background: g.css }}
                title={g.name}
                onClick={() => onUpdateCollage({ bgGradient: g.css })}
              />
            ))}
          </div>
        )}

        <Md3Switch
          label="拍立得相纸签名栏"
          checked={collage.showPolaroidFrame}
          onChange={(showPolaroidFrame) => onUpdateCollage({ showPolaroidFrame })}
        />

        {collage.showPolaroidFrame && collage.mode === 'grid' && (
          <input
            type="text"
            className="md3-input"
            placeholder="输入底部拍立得文字"
            value={collage.polaroidCaption}
            onChange={(e) => onUpdateCollage({ polaroidCaption: e.target.value })}
          />
        )}
      </div>
    </>
  );
};

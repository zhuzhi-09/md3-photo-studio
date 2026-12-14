import React from 'react';
import {
  ArrowUpRight,
  Brush,
  Circle,
  Eraser,
  Grid,
  Highlighter,
  Minus,
  MousePointer2,
  Plus,
  Smile,
  Square,
  Stamp,
  Trash2,
  Type,
  Droplets,
} from 'lucide-react';
import {
  AnnotateTool,
  AnnotationItem,
  TextAnnotation,
  WatermarkState,
} from '../../types/editor';
import { Md3Chip, Md3SegmentedButtons, Md3Slider, Md3Switch } from '../Md3Controls';

export interface AnnotateToolStyle {
  color: string;
  strokeSize: number; // 0.008..0.09
  opacity: number;
  fillColor: string;
}

interface AnnotatePanelProps {
  tool: AnnotateTool;
  toolStyle: AnnotateToolStyle;
  annotations: AnnotationItem[];
  selectedId: string | null;
  watermark: WatermarkState;
  onChangeTool: (t: AnnotateTool) => void;
  onChangeStyle: (patch: Partial<AnnotateToolStyle>) => void;
  onAddText: (text: string) => void;
  onAddSticker: (emoji: string) => void;
  onUpdateAnnotation: (id: string, patch: Partial<AnnotationItem>, commit?: boolean) => void;
  onSelectAnnotation: (id: string | null) => void;
  onDeleteAnnotation: (id: string) => void;
  onClearAnnotations: () => void;
  onUpdateWatermark: (patch: Partial<WatermarkState>, commit?: boolean) => void;
}

const SWATCHES = ['#FFFFFF', '#141218', '#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#32ADE6', '#AF52DE', '#FF2D55'];
const EMOJI_STICKERS = ['✨', '❤️', '🔥', '🎉', '📷', '🌟', '😎', '🌸', '🌈', '💫', '✅', '⚡'];

const TOOL_BUTTONS: Array<{ id: AnnotateTool; label: string; icon: React.ReactNode }> = [
  { id: 'select', label: '移动', icon: <MousePointer2 size={14} /> },
  { id: 'text', label: '文字', icon: <Type size={14} /> },
  { id: 'pen', label: '画笔', icon: <Brush size={14} /> },
  { id: 'highlighter', label: '荧光', icon: <Highlighter size={14} /> },
  { id: 'mosaic', label: '马赛克笔', icon: <Grid size={14} /> },
  { id: 'blur', label: '模糊笔', icon: <Droplets size={14} /> },
  { id: 'mosaicRect', label: '矩形马赛克', icon: <Eraser size={14} /> },
  { id: 'arrow', label: '箭头', icon: <ArrowUpRight size={14} /> },
  { id: 'line', label: '直线', icon: <Minus size={14} /> },
  { id: 'rect', label: '方框', icon: <Square size={14} /> },
  { id: 'ellipse', label: '圆框', icon: <Circle size={14} /> },
  { id: 'sticker', label: '贴纸', icon: <Smile size={14} /> },
];

export const AnnotatePanel: React.FC<AnnotatePanelProps> = ({
  tool,
  toolStyle,
  annotations,
  selectedId,
  watermark,
  onChangeTool,
  onChangeStyle,
  onAddText,
  onAddSticker,
  onUpdateAnnotation,
  onSelectAnnotation,
  onDeleteAnnotation,
  onClearAnnotations,
  onUpdateWatermark,
}) => {
  const selectedItem = annotations.find((a) => a.id === selectedId) ?? null;

  return (
    <>
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">涂鸦、标注与隐私打码</span>
        </div>

        <div className="chip-wrap">
          {TOOL_BUTTONS.map((t) => (
            <Md3Chip
              key={t.id}
              label={t.label}
              icon={t.icon}
              selected={tool === t.id}
              onClick={() => onChangeTool(t.id)}
            />
          ))}
        </div>

        {tool === 'text' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            <button
              type="button"
              className="md3-btn md3-btn-tonal"
              onClick={() => onAddText('双击或右侧修改文字')}
            >
              <Plus size={15} />
              <span>在画面中央添加文字</span>
            </button>
          </div>
        )}

        {tool === 'sticker' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, marginTop: 4 }}>
            {EMOJI_STICKERS.map((em) => (
              <button
                key={em}
                type="button"
                className="md3-btn md3-btn-outlined"
                style={{ height: 38, padding: 0, fontSize: 19 }}
                onClick={() => onAddSticker(em)}
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {(tool === 'pen' ||
          tool === 'highlighter' ||
          tool === 'mosaic' ||
          tool === 'blur' ||
          tool === 'arrow' ||
          tool === 'rect' ||
          tool === 'ellipse' ||
          tool === 'line') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            {tool !== 'mosaic' && tool !== 'blur' && (
              <div className="color-swatch-row">
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-swatch ${toolStyle.color === c ? 'active' : ''}`}
                    style={{ background: c }}
                    onClick={() => onChangeStyle({ color: c })}
                  />
                ))}
                <input
                  type="color"
                  value={toolStyle.color}
                  onChange={(e) => onChangeStyle({ color: e.target.value })}
                  style={{ width: 28, height: 26, border: 'none', background: 'transparent', cursor: 'pointer' }}
                />
              </div>
            )}

            <Md3Slider
              label={tool === 'mosaic' || tool === 'blur' ? '涂抹笔刷粗细' : '线条 / 笔触粗细'}
              value={Math.round(toolStyle.strokeSize * 1000)}
              min={6}
              max={90}
              defaultValue={26}
              onChange={(v) => onChangeStyle({ strokeSize: v / 1000 })}
            />

            {tool !== 'mosaic' && tool !== 'blur' && (
              <Md3Slider
                label="不透明度"
                value={Math.round(toolStyle.opacity * 100)}
                min={15}
                max={100}
                unit="%"
                defaultValue={100}
                onChange={(v) => onChangeStyle({ opacity: v / 100 })}
              />
            )}
          </div>
        )}
      </div>

      {selectedItem && selectedItem.kind === 'text' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">编辑选中文字</span>
            <button
              type="button"
              className="md3-icon-btn"
              onClick={() => onDeleteAnnotation(selectedItem.id)}
              title="删除此文字"
            >
              <Trash2 size={15} />
            </button>
          </div>
          <input
            type="text"
            className="md3-input"
            value={selectedItem.text}
            onChange={(e) =>
              onUpdateAnnotation(selectedItem.id, { text: e.target.value } as Partial<TextAnnotation>)
            }
          />
          <div className="color-swatch-row">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-swatch ${selectedItem.color === c ? 'active' : ''}`}
                style={{ background: c }}
                onClick={() => onUpdateAnnotation(selectedItem.id, { color: c }, true)}
              />
            ))}
          </div>
          <div className="chip-wrap">
            <Md3Chip
              label="加粗"
              selected={selectedItem.bold}
              onClick={() => onUpdateAnnotation(selectedItem.id, { bold: !selectedItem.bold }, true)}
            />
            <Md3Chip
              label="斜体"
              selected={selectedItem.italic}
              onClick={() => onUpdateAnnotation(selectedItem.id, { italic: !selectedItem.italic }, true)}
            />
            <Md3Chip
              label={selectedItem.bgColor === 'transparent' ? '加底色标签' : '去掉底色'}
              selected={selectedItem.bgColor !== 'transparent'}
              onClick={() =>
                onUpdateAnnotation(
                  selectedItem.id,
                  { bgColor: selectedItem.bgColor === 'transparent' ? 'rgba(20,18,24,0.72)' : 'transparent' },
                  true
                )
              }
            />
          </div>
          <Md3Slider
            label="文字大小"
            value={Math.round(selectedItem.fontSize * 1000)}
            min={20}
            max={180}
            defaultValue={65}
            onChange={(v) => onUpdateAnnotation(selectedItem.id, { fontSize: v / 1000 })}
            onCommit={() => onUpdateAnnotation(selectedItem.id, {}, true)}
          />
          <Md3Slider
            label="文字旋转"
            value={selectedItem.rotation}
            min={-180}
            max={180}
            unit="°"
            defaultValue={0}
            onChange={(v) => onUpdateAnnotation(selectedItem.id, { rotation: v })}
            onCommit={() => onUpdateAnnotation(selectedItem.id, {}, true)}
          />
        </div>
      )}

      {selectedItem && selectedItem.kind === 'sticker' && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">编辑选中贴纸 {selectedItem.emoji}</span>
            <button
              type="button"
              className="md3-icon-btn"
              onClick={() => onDeleteAnnotation(selectedItem.id)}
            >
              <Trash2 size={15} />
            </button>
          </div>
          <Md3Slider
            label="贴纸大小"
            value={Math.round(selectedItem.size * 100)}
            min={5}
            max={35}
            defaultValue={14}
            onChange={(v) => onUpdateAnnotation(selectedItem.id, { size: v / 100 })}
            onCommit={() => onUpdateAnnotation(selectedItem.id, {}, true)}
          />
          <Md3Slider
            label="旋转角度"
            value={selectedItem.rotation}
            min={-180}
            max={180}
            unit="°"
            defaultValue={0}
            onChange={(v) => onUpdateAnnotation(selectedItem.id, { rotation: v })}
            onCommit={() => onUpdateAnnotation(selectedItem.id, {}, true)}
          />
        </div>
      )}

      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Stamp size={14} /> 全图防盗水印
          </span>
          <Md3Switch
            label=""
            checked={watermark.enabled}
            onChange={(enabled) => onUpdateWatermark({ enabled }, true)}
          />
        </div>

        {watermark.enabled && (
          <>
            <input
              type="text"
              className="md3-input"
              placeholder="输入水印文字"
              value={watermark.text}
              onChange={(e) => onUpdateWatermark({ text: e.target.value })}
            />
            <Md3SegmentedButtons<'tiled' | 'corner'>
              value={watermark.mode}
              onChange={(mode) => onUpdateWatermark({ mode }, true)}
              options={[
                { value: 'tiled', label: '全屏斜向平铺' },
                { value: 'corner', label: '右下角署名' },
              ]}
            />
            <Md3Slider
              label="透明度"
              value={Math.round(watermark.opacity * 100)}
              min={8}
              max={90}
              unit="%"
              defaultValue={28}
              onChange={(v) => onUpdateWatermark({ opacity: v / 100 })}
              onCommit={() => onUpdateWatermark({}, true)}
            />
            <Md3Slider
              label="字号"
              value={watermark.fontSize}
              min={12}
              max={48}
              defaultValue={22}
              onChange={(v) => onUpdateWatermark({ fontSize: v })}
              onCommit={() => onUpdateWatermark({}, true)}
            />
            {watermark.mode === 'tiled' && (
              <Md3Slider
                label="倾斜角度"
                value={watermark.angle}
                min={-60}
                max={60}
                unit="°"
                defaultValue={-28}
                onChange={(v) => onUpdateWatermark({ angle: v })}
                onCommit={() => onUpdateWatermark({}, true)}
              />
            )}
          </>
        )}
      </div>

      {annotations.length > 0 && (
        <div className="md3-section">
          <div className="md3-section-header">
            <span className="md3-section-title">图层列表 ({annotations.length})</span>
            <button
              type="button"
              className="md3-btn md3-btn-text"
              style={{ height: 28, fontSize: 12 }}
              onClick={onClearAnnotations}
            >
              清空全部
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto' }}>
            {[...annotations].reverse().map((item) => {
              const label =
                item.kind === 'text'
                  ? `文字: ${item.text.slice(0, 12)}`
                  : item.kind === 'sticker'
                  ? `贴纸: ${item.emoji}`
                  : item.kind === 'brush'
                  ? `笔刷: ${item.mode === 'mosaic' ? '马赛克' : item.mode === 'blur' ? '模糊' : '画笔'}`
                  : `图形: ${item.shape}`;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectAnnotation(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 10px',
                    borderRadius: 'var(--md-shape-sm)',
                    cursor: 'pointer',
                    background:
                      selectedId === item.id
                        ? 'var(--md-sys-color-primary-container)'
                        : 'var(--md-sys-color-surface-container-low)',
                    fontSize: 12,
                  }}
                >
                  <span>{label}</span>
                  <button
                    type="button"
                    className="md3-icon-btn"
                    style={{ width: 28, height: 28, minWidth: 28 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteAnnotation(item.id);
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};

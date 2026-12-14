import React from 'react';
import {
  Archive,
  ImagePlus,
  RotateCcw,
  Scissors,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  createEvenSplits,
  insertSplitInLargestGap,
  removeLastSplit,
  SlicerState,
} from '../../types/editor';
import { Md3Chip, Md3SegmentedButtons, Md3Slider, Md3Switch } from '../Md3Controls';

interface SlicerPanelProps {
  slicer: SlicerState;
  hasSingleImage: boolean;
  hasCustomSlicerImage: boolean;
  hasActiveSource: boolean;
  slicerBusy: boolean;
  onUpdateSlicer: (patch: Partial<SlicerState>) => void;
  onImportForSlicer: () => void;
  onUseEditorPhoto: () => void;
  onLoadSamples: () => void;
  onDownloadSlicesZip: () => void;
  onDownloadSlices: () => void;
}

export const SlicerPanel: React.FC<SlicerPanelProps> = ({
  slicer,
  hasSingleImage,
  hasCustomSlicerImage,
  hasActiveSource,
  slicerBusy,
  onUpdateSlicer,
  onImportForSlicer,
  onUseEditorPhoto,
  onLoadSamples,
  onDownloadSlicesZip,
  onDownloadSlices,
}) => {
  const totalSlices = slicer.rows * slicer.cols;

  return (
    <>
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <ImagePlus size={14} /> 切图图片源
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="md3-btn md3-btn-text"
              style={{ height: 28, fontSize: 12, padding: '0 8px' }}
              onClick={onLoadSamples}
            >
              <Sparkles size={13} />
              <span>示例图</span>
            </button>
            <button
              type="button"
              className="md3-btn md3-btn-tonal"
              style={{ height: 28, fontSize: 12, padding: '0 10px' }}
              onClick={onImportForSlicer}
            >
              <ImagePlus size={13} />
              <span>换图</span>
            </button>
          </div>
        </div>

        {hasSingleImage && !hasCustomSlicerImage && (
          <Md3Switch
            label="同步当前修图效果（裁切/调色/画框）"
            checked={slicer.useEditedResult}
            onChange={(useEditedResult) => onUpdateSlicer({ useEditedResult })}
          />
        )}

        {hasSingleImage && hasCustomSlicerImage && (
          <button
            type="button"
            className="md3-btn md3-btn-outlined"
            style={{ width: '100%', height: 32, fontSize: 12 }}
            onClick={onUseEditorPhoto}
          >
            <Wand2 size={13} />
            <span>切回当前精修工作区照片</span>
          </button>
        )}
      </div>

      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Scissors size={14} /> 自定义宫格 · {slicer.rows}×{slicer.cols} ({totalSlices} 张)
          </span>
          <button
            type="button"
            className="md3-btn md3-btn-text"
            style={{ height: 26, fontSize: 11, padding: '0 8px' }}
            onClick={() =>
              onUpdateSlicer({
                rowSplits: createEvenSplits(slicer.rows),
                colSplits: createEvenSplits(slicer.cols),
              })
            }
          >
            <RotateCcw size={12} />
            <span>重置均分</span>
          </button>
        </div>

        <div
          style={{
            fontSize: 12,
            color: 'var(--md-sys-color-on-surface-variant)',
            lineHeight: 1.45,
          }}
        >
          在画布上<strong>直接拖动横/竖分割线</strong>可自定义每格尺寸，双击线条可删除该分割线。
        </div>

        <div className="chip-wrap">
          {[
            { label: '九宫格 (3×3)', r: 3, c: 3 },
            { label: '四宫格 (2×2)', r: 2, c: 2 },
            { label: '六宫格 (2×3)', r: 2, c: 3 },
            { label: '十六宫格 (4×4)', r: 4, c: 4 },
            { label: '横三连 (1×3)', r: 1, c: 3 },
            { label: '竖三连 (3×1)', r: 3, c: 1 },
          ].map((p) => (
            <Md3Chip
              key={p.label}
              label={p.label}
              selected={slicer.rows === p.r && slicer.cols === p.c}
              onClick={() =>
                onUpdateSlicer({
                  rows: p.r,
                  cols: p.c,
                  rowSplits: createEvenSplits(p.r),
                  colSplits: createEvenSplits(p.c),
                })
              }
            />
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>
              行数 (1-10)
            </span>
            <div className="md3-stepper">
              <button
                type="button"
                className="md3-stepper-btn"
                disabled={slicer.rows <= 1}
                onClick={() => {
                  const nextR = Math.max(1, slicer.rows - 1);
                  onUpdateSlicer({
                    rows: nextR,
                    rowSplits:
                      slicer.rowSplits.length === slicer.rows - 1
                        ? removeLastSplit(slicer.rowSplits)
                        : createEvenSplits(nextR),
                  });
                }}
              >
                −
              </button>
              <span className="md3-stepper-val">{slicer.rows}</span>
              <button
                type="button"
                className="md3-stepper-btn"
                disabled={slicer.rows >= 10}
                onClick={() => {
                  const nextR = Math.min(10, slicer.rows + 1);
                  onUpdateSlicer({
                    rows: nextR,
                    rowSplits:
                      slicer.rowSplits.length === slicer.rows - 1
                        ? insertSplitInLargestGap(slicer.rowSplits)
                        : createEvenSplits(nextR),
                  });
                }}
              >
                +
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>
              列数 (1-10)
            </span>
            <div className="md3-stepper">
              <button
                type="button"
                className="md3-stepper-btn"
                disabled={slicer.cols <= 1}
                onClick={() => {
                  const nextC = Math.max(1, slicer.cols - 1);
                  onUpdateSlicer({
                    cols: nextC,
                    colSplits:
                      slicer.colSplits.length === slicer.cols - 1
                        ? removeLastSplit(slicer.colSplits)
                        : createEvenSplits(nextC),
                  });
                }}
              >
                −
              </button>
              <span className="md3-stepper-val">{slicer.cols}</span>
              <button
                type="button"
                className="md3-stepper-btn"
                disabled={slicer.cols >= 10}
                onClick={() => {
                  const nextC = Math.min(10, slicer.cols + 1);
                  onUpdateSlicer({
                    cols: nextC,
                    colSplits:
                      slicer.colSplits.length === slicer.cols - 1
                        ? insertSplitInLargestGap(slicer.colSplits)
                        : createEvenSplits(nextC),
                  });
                }}
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">切片格式与导出</span>
        </div>

        <Md3SegmentedButtons<'image/png' | 'image/jpeg' | 'image/webp'>
          value={slicer.format}
          onChange={(format) => onUpdateSlicer({ format })}
          options={[
            { value: 'image/png', label: 'PNG 无损' },
            { value: 'image/jpeg', label: 'JPEG' },
            { value: 'image/webp', label: 'WebP' },
          ]}
        />

        {slicer.format !== 'image/png' && (
          <Md3Slider
            label="切片画质"
            value={slicer.quality}
            min={40}
            max={100}
            unit="%"
            defaultValue={92}
            onChange={(quality) => onUpdateSlicer({ quality })}
          />
        )}

        <button
          type="button"
          className="md3-btn md3-btn-filled"
          disabled={!hasActiveSource || slicerBusy}
          onClick={onDownloadSlicesZip}
        >
          <Archive size={15} />
          <span>{slicerBusy ? '正在打包 ZIP...' : `打包导出 ZIP (${totalSlices} 张切片)`}</span>
        </button>

        <button
          type="button"
          className="md3-btn md3-btn-outlined"
          disabled={!hasActiveSource || slicerBusy}
          onClick={onDownloadSlices}
        >
          <Scissors size={15} />
          <span>逐张下载全部 {totalSlices} 张切片</span>
        </button>
      </div>
    </>
  );
};

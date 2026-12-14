import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Scissors, Sparkles } from 'lucide-react';
import { SlicerState } from '../types/editor';
import {
  getNormalizedBounds,
  renderSlicerPreviewCanvas,
} from '../utils/collageEngine';

interface SlicerWorkspaceProps {
  sourceEl: HTMLImageElement | HTMLCanvasElement | null;
  sourceName: string;
  slicer: SlicerState;
  onUpdateSplits: (axis: 'row' | 'col', nextSplits: number[]) => void;
  onRemoveSplit: (axis: 'row' | 'col', index: number) => void;
  onImportClick: () => void;
  onLoadSamples: () => void;
}

export const SlicerWorkspace: React.FC<SlicerWorkspaceProps> = ({
  sourceEl,
  sourceName,
  slicer,
  onUpdateSplits,
  onRemoveSplit,
  onImportClick,
  onLoadSamples,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [viewportSize, setViewportSize] = useState({ w: 800, h: 600 });
  const [canvasDim, setCanvasDim] = useState({ w: 800, h: 800 });
  const [activeDivider, setActiveDivider] = useState<{
    axis: 'row' | 'col';
    index: number;
    pos: number;
  } | null>(null);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewportSize({
          w: Math.max(120, entry.contentRect.width),
          h: Math.max(120, entry.contentRect.height),
        });
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!sourceEl || !canvasRef.current) return;
    const preview = renderSlicerPreviewCanvas(sourceEl, slicer, 1100);
    canvasRef.current.width = preview.width;
    canvasRef.current.height = preview.height;
    canvasRef.current.getContext('2d')!.drawImage(preview, 0, 0);
    setCanvasDim({ w: preview.width, h: preview.height });
  }, [sourceEl, slicer]);

  if (!sourceEl) {
    return (
      <div ref={viewportRef} className="canvas-viewport">
        <div className="empty-stage-card">
          <div className="empty-icon-circle">
            <Scissors size={30} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>自定义宫格切图</div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--md-sys-color-on-surface-variant)',
                marginTop: 6,
                lineHeight: 1.5,
              }}
            >
              支持九宫格 / 任意 1~10 行列切分、画布上直接拖动分割线调整每格大小，并支持一键打包导出 ZIP 压缩包。
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button type="button" className="md3-btn md3-btn-filled" onClick={onImportClick}>
              <ImagePlus size={16} />
              <span>上传照片切图</span>
            </button>
            <button type="button" className="md3-btn md3-btn-tonal" onClick={onLoadSamples}>
              <Sparkles size={16} />
              <span>加载内置示例图</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const natW =
    sourceEl instanceof HTMLImageElement
      ? sourceEl.naturalWidth || sourceEl.width
      : sourceEl.width;
  const natH =
    sourceEl instanceof HTMLImageElement
      ? sourceEl.naturalHeight || sourceEl.height
      : sourceEl.height;

  const availW = Math.max(80, viewportSize.w - 36);
  const availH = Math.max(80, viewportSize.h - 48);
  const fitScale = Math.min(availW / canvasDim.w, availH / canvasDim.h);
  const dispW = canvasDim.w * fitScale;
  const dispH = canvasDim.h * fitScale;

  const rowBounds = getNormalizedBounds(slicer.rowSplits, slicer.rows);
  const colBounds = getNormalizedBounds(slicer.colSplits, slicer.cols);
  const rowSplits = rowBounds.slice(1, -1);
  const colSplits = colBounds.slice(1, -1);

  const handleDividerPointerDown = (
    axis: 'row' | 'col',
    index: number,
    initialPos: number,
    e: React.PointerEvent
  ) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setActiveDivider({ axis, index, pos: initialPos });
  };

  const handleDividerPointerMove = (e: React.PointerEvent) => {
    if (!activeDivider || !canvasRef.current) return;
    e.stopPropagation();
    const rect = canvasRef.current.getBoundingClientRect();
    const raw =
      activeDivider.axis === 'col'
        ? (e.clientX - rect.left) / rect.width
        : (e.clientY - rect.top) / rect.height;

    const bounds = activeDivider.axis === 'col' ? colBounds : rowBounds;
    const prevBound = bounds[activeDivider.index];
    const nextBound = bounds[activeDivider.index + 2];
    const minMargin = 0.03;
    const clamped = Math.min(nextBound - minMargin, Math.max(prevBound + minMargin, raw));

    const currentSplits = activeDivider.axis === 'col' ? [...colSplits] : [...rowSplits];
    currentSplits[activeDivider.index] = clamped;
    setActiveDivider({ ...activeDivider, pos: clamped });
    onUpdateSplits(activeDivider.axis, currentSplits);
  };

  const handleDividerPointerUp = (e: React.PointerEvent) => {
    if (activeDivider) {
      e.stopPropagation();
      setActiveDivider(null);
    }
  };

  const activeTooltipText = (() => {
    if (!activeDivider) return null;
    const dim = activeDivider.axis === 'col' ? natW : natH;
    const px = Math.round(activeDivider.pos * dim);
    const pct = (activeDivider.pos * 100).toFixed(1);
    return `${activeDivider.axis === 'col' ? '竖线' : '横线'} #${activeDivider.index + 1} · ${pct}% (${px}px)`;
  })();

  return (
    <div ref={viewportRef} className="canvas-viewport">
      <div className="canvas-info-pill">
        <span style={{ fontWeight: 600, color: 'var(--md-sys-color-on-surface)' }}>
          {sourceName}
        </span>
        <span>
          {natW} × {natH}
        </span>
        <span>
          {slicer.rows}×{slicer.cols} 切图 · 拖动线条调大小，双击删除
        </span>
      </div>

      {activeTooltipText && <div className="slicer-tooltip">{activeTooltipText}</div>}

      <div
        style={{
          position: 'relative',
          width: dispW,
          height: dispH,
          boxShadow: '0 10px 36px rgba(0,0,0,0.34)',
          flexShrink: 0,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />

        <div
          className="slicer-overlay"
          onPointerMove={handleDividerPointerMove}
          onPointerUp={handleDividerPointerUp}
          onPointerCancel={handleDividerPointerUp}
        >
          {colSplits.map((pos, idx) => {
            const isDragging = activeDivider?.axis === 'col' && activeDivider.index === idx;
            return (
              <div
                key={`col-${idx}`}
                className={`slicer-line-v ${isDragging ? 'dragging' : ''}`}
                style={{ left: `${pos * 100}%` }}
                title="拖动调整列宽 · 双击删除此分割线"
                onPointerDown={(e) => handleDividerPointerDown('col', idx, pos, e)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onRemoveSplit('col', idx);
                }}
              >
                <div className="slicer-grip" />
              </div>
            );
          })}

          {rowSplits.map((pos, idx) => {
            const isDragging = activeDivider?.axis === 'row' && activeDivider.index === idx;
            return (
              <div
                key={`row-${idx}`}
                className={`slicer-line-h ${isDragging ? 'dragging' : ''}`}
                style={{ top: `${pos * 100}%` }}
                title="拖动调整行高 · 双击删除此分割线"
                onPointerDown={(e) => handleDividerPointerDown('row', idx, pos, e)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onRemoveSplit('row', idx);
                }}
              >
                <div className="slicer-grip" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

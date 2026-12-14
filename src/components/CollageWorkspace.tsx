import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Sparkles } from 'lucide-react';
import { CollageImageItem, CollageState } from '../types/editor';
import { ComputedCellBox, renderCollageCanvas } from '../utils/collageEngine';

interface CollageWorkspaceProps {
  collage: CollageState;
  imageMap: Record<string, HTMLImageElement>;
  selectedIndex: number | null;
  swapSourceIndex: number | null;
  onSelectIndex: (index: number | null) => void;
  onCompleteSwap: (targetIndex: number) => void;
  onUpdateImageAt: (index: number, patch: Partial<CollageImageItem>) => void;
  onAddFilesClick: () => void;
  onLoadSamples: () => void;
}

export const CollageWorkspace: React.FC<CollageWorkspaceProps> = ({
  collage,
  imageMap,
  selectedIndex,
  swapSourceIndex,
  onSelectIndex,
  onCompleteSwap,
  onUpdateImageAt,
  onAddFilesClick,
  onLoadSamples,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellBoxesRef = useRef<ComputedCellBox[]>([]);

  const [viewportSize, setViewportSize] = useState({ w: 800, h: 600 });
  const [canvasDim, setCanvasDim] = useState({ w: 800, h: 800 });

  const dragRef = useRef<{
    index: number;
    mode: 'panCell' | 'moveFree';
    startClientX: number;
    startClientY: number;
    origPanX: number;
    origPanY: number;
    origFreeX: number;
    origFreeY: number;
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
    if (collage.images.length === 0 || !canvasRef.current) return;
    const { canvas, cellBoxes } = renderCollageCanvas(collage, imageMap, {
      maxDim: 1100,
      selectedIndex,
    });
    cellBoxesRef.current = cellBoxes;
    canvasRef.current.width = canvas.width;
    canvasRef.current.height = canvas.height;
    canvasRef.current.getContext('2d')!.drawImage(canvas, 0, 0);
    setCanvasDim({ w: canvas.width, h: canvas.height });
  }, [collage, imageMap, selectedIndex]);

  if (collage.images.length === 0) {
    return (
      <div ref={viewportRef} className="canvas-viewport">
        <div className="empty-stage-card">
          <div className="empty-icon-circle">
            <ImagePlus size={30} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>全能多图拼图</div>
            <div style={{ fontSize: 13, color: 'var(--md-sys-color-on-surface-variant)', marginTop: 6, lineHeight: 1.5 }}>
              支持 1~9 图智能网格拼图、竖向/横向电影长图拼接、以及拍立得自由拼贴排版。
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button type="button" className="md3-btn md3-btn-filled" onClick={onAddFilesClick}>
              <ImagePlus size={16} />
              <span>选择多张照片</span>
            </button>
            <button type="button" className="md3-btn md3-btn-tonal" onClick={onLoadSamples}>
              <Sparkles size={16} />
              <span>加载 4 张示例图</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const availW = Math.max(80, viewportSize.w - 36);
  const availH = Math.max(80, viewportSize.h - 48);
  const fitScale = Math.min(availW / canvasDim.w, availH / canvasDim.h);
  const dispW = canvasDim.w * fitScale;
  const dispH = canvasDim.h * fitScale;

  const hitTestCell = (clientX: number, clientY: number): number | null => {
    const el = canvasRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * canvasDim.w;
    const cy = ((clientY - rect.top) / rect.height) * canvasDim.h;

    const list = [...cellBoxesRef.current].reverse();
    const found = list.find((b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h);
    return found ? found.index : null;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const idx = hitTestCell(e.clientX, e.clientY);
    if (idx === null) {
      onSelectIndex(null);
      return;
    }

    if (swapSourceIndex !== null && swapSourceIndex !== idx) {
      onCompleteSwap(idx);
      return;
    }

    onSelectIndex(idx);
    const item = collage.images[idx];
    if (!item) return;

    dragRef.current = {
      index: idx,
      mode: collage.mode === 'freestyle' ? 'moveFree' : 'panCell',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPanX: item.panX,
      origPanY: item.panY,
      origFreeX: item.freeX,
      origFreeY: item.freeY,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startClientX;
    const dy = e.clientY - d.startClientY;

    if (d.mode === 'moveFree') {
      onUpdateImageAt(d.index, {
        freeX: Math.min(0.96, Math.max(0.04, d.origFreeX + dx / dispW)),
        freeY: Math.min(0.96, Math.max(0.04, d.origFreeY + dy / dispH)),
      });
    } else {
      const sensitivity = 120;
      onUpdateImageAt(d.index, {
        panX: Math.min(1, Math.max(-1, d.origPanX + dx / sensitivity)),
        panY: Math.min(1, Math.max(-1, d.origPanY + dy / sensitivity)),
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      ref={viewportRef}
      className="canvas-viewport"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="canvas-info-pill">
        <span>
          {collage.mode === 'grid' && '点击格子选中，拖动图片微调构图'}
          {collage.mode === 'stitch' && `长图拼接 · ${collage.images.length} 张`}
          {collage.mode === 'freestyle' && '自由拼贴 · 直接拖动照片排版'}
        </span>
      </div>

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
      </div>
    </div>
  );
};

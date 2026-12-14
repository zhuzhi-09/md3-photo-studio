import { CollageImageItem, CollageState, SlicerState } from '../types/editor';
import { canvasToBlob } from './fileHelpers';

export interface LayoutCell {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollageLayoutTemplate {
  id: string;
  name: string;
  count: number;
  cells: LayoutCell[];
}

export const COLLAGE_LAYOUTS: CollageLayoutTemplate[] = [
  // 1 photo
  { id: '1-full', name: '单图全幅', count: 1, cells: [{ x: 0, y: 0, w: 1, h: 1 }] },

  // 2 photos
  {
    id: '2-cols',
    name: '左右均分',
    count: 2,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 1 },
    ],
  },
  {
    id: '2-rows',
    name: '上下均分',
    count: 2,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.5 },
      { x: 0, y: 0.5, w: 1, h: 0.5 },
    ],
  },
  {
    id: '2-wide-left',
    name: '左宽右窄',
    count: 2,
    cells: [
      { x: 0, y: 0, w: 0.65, h: 1 },
      { x: 0.65, y: 0, w: 0.35, h: 1 },
    ],
  },
  {
    id: '2-wide-top',
    name: '上宽下窄',
    count: 2,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.65 },
      { x: 0, y: 0.65, w: 1, h: 0.35 },
    ],
  },

  // 3 photos
  {
    id: '3-cols',
    name: '三列并排',
    count: 3,
    cells: [
      { x: 0, y: 0, w: 1 / 3, h: 1 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 1 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 1 },
    ],
  },
  {
    id: '3-rows',
    name: '三行叠放',
    count: 3,
    cells: [
      { x: 0, y: 0, w: 1, h: 1 / 3 },
      { x: 0, y: 1 / 3, w: 1, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 1, h: 1 / 3 },
    ],
  },
  {
    id: '3-left-main',
    name: '左主右二',
    count: 3,
    cells: [
      { x: 0, y: 0, w: 0.55, h: 1 },
      { x: 0.55, y: 0, w: 0.45, h: 0.5 },
      { x: 0.55, y: 0.5, w: 0.45, h: 0.5 },
    ],
  },
  {
    id: '3-top-main',
    name: '上主下二',
    count: 3,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.55 },
      { x: 0, y: 0.55, w: 0.5, h: 0.45 },
      { x: 0.5, y: 0.55, w: 0.5, h: 0.45 },
    ],
  },

  // 4 photos
  {
    id: '4-grid',
    name: '经典四宫格',
    count: 4,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: '4-left-main',
    name: '左一右三',
    count: 4,
    cells: [
      { x: 0, y: 0, w: 0.6, h: 1 },
      { x: 0.6, y: 0, w: 0.4, h: 1 / 3 },
      { x: 0.6, y: 1 / 3, w: 0.4, h: 1 / 3 },
      { x: 0.6, y: 2 / 3, w: 0.4, h: 1 / 3 },
    ],
  },
  {
    id: '4-top-main',
    name: '上一侧三',
    count: 4,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.58 },
      { x: 0, y: 0.58, w: 1 / 3, h: 0.42 },
      { x: 1 / 3, y: 0.58, w: 1 / 3, h: 0.42 },
      { x: 2 / 3, y: 0.58, w: 1 / 3, h: 0.42 },
    ],
  },
  {
    id: '4-cols',
    name: '四列电影条',
    count: 4,
    cells: [
      { x: 0, y: 0, w: 0.25, h: 1 },
      { x: 0.25, y: 0, w: 0.25, h: 1 },
      { x: 0.5, y: 0, w: 0.25, h: 1 },
      { x: 0.75, y: 0, w: 0.25, h: 1 },
    ],
  },

  // 5 photos
  {
    id: '5-2top-3bot',
    name: '上二下三',
    count: 5,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 1 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 2 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
    ],
  },
  {
    id: '5-center-focus',
    name: '焦点拼接',
    count: 5,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.4 },
      { x: 0.5, y: 0, w: 0.5, h: 0.4 },
      { x: 0, y: 0.4, w: 0.3, h: 0.6 },
      { x: 0.3, y: 0.4, w: 0.4, h: 0.6 },
      { x: 0.7, y: 0.4, w: 0.3, h: 0.6 },
    ],
  },

  // 6 photos
  {
    id: '6-2x3',
    name: '六宫格 2×3',
    count: 6,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 1 / 3 },
      { x: 0.5, y: 0, w: 0.5, h: 1 / 3 },
      { x: 0, y: 1 / 3, w: 0.5, h: 1 / 3 },
      { x: 0.5, y: 1 / 3, w: 0.5, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 0.5, h: 1 / 3 },
      { x: 0.5, y: 2 / 3, w: 0.5, h: 1 / 3 },
    ],
  },
  {
    id: '6-3x2',
    name: '六宫格 3×2',
    count: 6,
    cells: [
      { x: 0, y: 0, w: 1 / 3, h: 0.5 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 0.5 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 0.5 },
      { x: 0, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 1 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 2 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
    ],
  },

  // 7-8 photos
  {
    id: '7-mix',
    name: '七图杂志风',
    count: 7,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.25, h: 0.25 },
      { x: 0.75, y: 0, w: 0.25, h: 0.25 },
      { x: 0.5, y: 0.25, w: 0.5, h: 0.25 },
      { x: 0, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 1 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 2 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
    ],
  },
  {
    id: '8-grid',
    name: '八图拼盘',
    count: 8,
    cells: [
      { x: 0, y: 0, w: 0.25, h: 0.5 },
      { x: 0.25, y: 0, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0, w: 0.25, h: 0.5 },
      { x: 0, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.25, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0.5, w: 0.25, h: 0.5 },
    ],
  },

  // 9 photos
  {
    id: '9-grid',
    name: '经典九宫格',
    count: 9,
    cells: Array.from({ length: 9 }, (_, i) => ({
      x: (i % 3) / 3,
      y: Math.floor(i / 3) / 3,
      w: 1 / 3,
      h: 1 / 3,
    })),
  },
];

export const COLLAGE_GRADIENTS = [
  { id: 'violet', name: '紫韵', css: 'linear-gradient(135deg, #6750A4 0%, #EADDFF 100%)', colors: ['#6750A4', '#EADDFF'] },
  { id: 'sunset', name: '晚霞', css: 'linear-gradient(135deg, #FF7E5F 0%, #FEB47B 100%)', colors: ['#FF7E5F', '#FEB47B'] },
  { id: 'ocean', name: '深海', css: 'linear-gradient(135deg, #005C97 0%, #363795 100%)', colors: ['#005C97', '#363795'] },
  { id: 'mint', name: '薄荷', css: 'linear-gradient(135deg, #11998E 0%, #9CF1F0 100%)', colors: ['#11998E', '#9CF1F0'] },
  { id: 'night', name: '极夜', css: 'linear-gradient(135deg, #141218 0%, #3B2D54 100%)', colors: ['#141218', '#3B2D54'] },
  { id: 'rose', name: '樱粉', css: 'linear-gradient(135deg, #EE9CA7 0%, #FFDDE1 100%)', colors: ['#EE9CA7', '#FFDDE1'] },
];

export function parseAspectRatio(ratioStr: string): number {
  const [a, b] = ratioStr.split(':').map(Number);
  if (!a || !b) return 1;
  return a / b;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: CollageState
) {
  if (state.bgType === 'transparent') return;
  if (state.bgType === 'gradient') {
    const found = COLLAGE_GRADIENTS.find((g) => g.css === state.bgGradient) || COLLAGE_GRADIENTS[0];
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, found.colors[0]);
    grad.addColorStop(1, found.colors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = state.bgColor || '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
  }
}

function drawImageCoverInCell(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  item: CollageImageItem,
  cx: number,
  cy: number,
  cw: number,
  ch: number
) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const isSwap = item.rotate90 === 90 || item.rotate90 === 270;
  const effW = isSwap ? natH : natW;
  const effH = isSwap ? natW : natH;

  const baseScale = Math.max(cw / effW, ch / effH) * (item.zoom || 1);
  const drawW = natW * baseScale;
  const drawH = natH * baseScale;

  const overflowX = Math.max(0, (effW * baseScale - cw) / 2);
  const overflowY = Math.max(0, (effH * baseScale - ch) / 2);

  const offsetX = item.panX * overflowX;
  const offsetY = item.panY * overflowY;

  ctx.save();
  ctx.translate(cx + cw / 2 + offsetX, cy + ch / 2 + offsetY);
  ctx.scale(item.flipH ? -1 : 1, item.flipV ? -1 : 1);
  ctx.rotate((item.rotate90 * Math.PI) / 180);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

export interface ComputedCellBox {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function getGridCellBoxes(
  state: CollageState,
  canvasW: number,
  canvasH: number
): ComputedCellBox[] {
  const tpl = COLLAGE_LAYOUTS.find((l) => l.id === state.layoutId) || COLLAGE_LAYOUTS[0];
  const scaleFactor = Math.min(canvasW, canvasH) / 1600;
  const pad = state.padding * scaleFactor;
  const gap = state.gap * scaleFactor;
  const bottomPolaroid = state.showPolaroidFrame ? Math.max(60 * scaleFactor, canvasH * 0.08) : 0;

  const innerW = Math.max(20, canvasW - pad * 2);
  const innerH = Math.max(20, canvasH - pad * 2 - bottomPolaroid);

  return tpl.cells.map((cell, idx) => {
    const rawX = pad + cell.x * innerW;
    const rawY = pad + cell.y * innerH;
    const rawW = cell.w * innerW;
    const rawH = cell.h * innerH;

    const leftGap = cell.x > 0.001 ? gap / 2 : 0;
    const rightGap = cell.x + cell.w < 0.999 ? gap / 2 : 0;
    const topGap = cell.y > 0.001 ? gap / 2 : 0;
    const bottomGap = cell.y + cell.h < 0.999 ? gap / 2 : 0;

    return {
      index: idx,
      x: rawX + leftGap,
      y: rawY + topGap,
      w: Math.max(10, rawW - leftGap - rightGap),
      h: Math.max(10, rawH - topGap - bottomGap),
    };
  });
}

export function getNormalizedBounds(splits: number[], count: number): number[] {
  const safeCount = Math.max(1, Math.round(count));
  if (splits.length === safeCount - 1) {
    return [0, ...[...splits].sort((a, b) => a - b), 1];
  }
  return Array.from({ length: safeCount + 1 }, (_, i) => i / safeCount);
}

export function renderCollageCanvas(
  state: CollageState,
  imageMap: Record<string, HTMLImageElement>,
  options: { maxDim?: number; selectedIndex?: number | null } = {}
): { canvas: HTMLCanvasElement; cellBoxes: ComputedCellBox[] } {
  const targetMax = options.maxDim ?? state.outputSize;
  const scaleFactor = targetMax / 1600;
  const pad = state.padding * scaleFactor;
  const gap = state.gap * scaleFactor;
  const radius = state.radius * scaleFactor;

  if (state.mode === 'stitch') {
    const imgs = state.images
      .map((item) => ({ item, el: imageMap[item.id] }))
      .filter((x) => Boolean(x.el));

    if (imgs.length === 0) {
      const empty = document.createElement('canvas');
      empty.width = 800;
      empty.height = 800;
      return { canvas: empty, cellBoxes: [] };
    }

    const isVert = state.stitchDirection === 'vertical';
    const refSize = Math.round(targetMax * (isVert ? 0.56 : 0.45));

    const boxes: Array<{ item: CollageImageItem; el: HTMLImageElement; w: number; h: number }> = imgs.map(
      ({ item, el }) => {
        const swap = item.rotate90 === 90 || item.rotate90 === 270;
        const nw = swap ? el.naturalHeight : el.naturalWidth;
        const nh = swap ? el.naturalWidth : el.naturalHeight;
        if (isVert) {
          const w = state.stitchAlign === 'fit' ? refSize : Math.min(refSize, nw);
          const h = Math.round((nh / nw) * w);
          return { item, el, w, h };
        } else {
          const h = state.stitchAlign === 'fit' ? refSize : Math.min(refSize, nh);
          const w = Math.round((nw / nh) * h);
          return { item, el, w, h };
        }
      }
    );

    const totalW = isVert
      ? Math.max(...boxes.map((b) => b.w)) + pad * 2
      : boxes.reduce((acc, b) => acc + b.w, 0) + pad * 2 + gap * Math.max(0, boxes.length - 1);
    const totalH = isVert
      ? boxes.reduce((acc, b) => acc + b.h, 0) + pad * 2 + gap * Math.max(0, boxes.length - 1)
      : Math.max(...boxes.map((b) => b.h)) + pad * 2;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(10, Math.round(totalW));
    canvas.height = Math.max(10, Math.round(totalH));
    const ctx = canvas.getContext('2d')!;
    drawBackground(ctx, canvas.width, canvas.height, state);

    let cursor = pad;
    const cellBoxes: ComputedCellBox[] = [];
    boxes.forEach((b, idx) => {
      const bx = isVert ? (canvas.width - b.w) / 2 : cursor;
      const by = isVert ? cursor : (canvas.height - b.h) / 2;

      ctx.save();
      if (state.shadow > 0) {
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = state.shadow * scaleFactor;
        ctx.shadowOffsetY = 4 * scaleFactor;
      }
      drawRoundedRect(ctx, bx, by, b.w, b.h, radius);
      ctx.fillStyle = '#000';
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundedRect(ctx, bx, by, b.w, b.h, radius);
      ctx.clip();
      drawImageCoverInCell(ctx, b.el, b.item, bx, by, b.w, b.h);
      ctx.restore();

      cellBoxes.push({ index: idx, x: bx, y: by, w: b.w, h: b.h });
      cursor += (isVert ? b.h : b.w) + gap;
    });

    return { canvas, cellBoxes };
  }

  // Aspect ratio canvas dimensions for Grid / Freestyle
  const ratio = parseAspectRatio(state.aspectRatio);

  const canvasW = ratio >= 1 ? targetMax : Math.round(targetMax * ratio);
  const canvasH = ratio >= 1 ? Math.round(targetMax / ratio) : targetMax;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(10, canvasW);
  canvas.height = Math.max(10, canvasH);
  const ctx = canvas.getContext('2d')!;

  drawBackground(ctx, canvasW, canvasH, state);

  if (state.mode === 'freestyle') {
    const sorted = [...state.images].sort((a, b) => a.zIndex - b.zIndex);
    const cellBoxes: ComputedCellBox[] = [];

    sorted.forEach((item) => {
      const origIdx = state.images.findIndex((i) => i.id === item.id);
      const el = imageMap[item.id];
      if (!el) return;

      const bw = item.freeW * canvasW;
      const bh = item.freeH * canvasH;
      const bx = item.freeX * canvasW - bw / 2;
      const by = item.freeY * canvasH - bh / 2;

      ctx.save();
      ctx.translate(bx + bw / 2, by + bh / 2);
      ctx.rotate((item.freeRotate * Math.PI) / 180);

      if (state.shadow > 0) {
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = state.shadow * scaleFactor * 1.4;
        ctx.shadowOffsetY = 6 * scaleFactor;
      }

      if (state.showPolaroidFrame) {
        const fPad = Math.max(8, Math.min(bw, bh) * 0.06);
        const fBot = fPad * 2.6;
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRect(ctx, -bw / 2 - fPad, -bh / 2 - fPad, bw + fPad * 2, bh + fPad + fBot, radius * 0.5);
        ctx.fill();
      } else {
        drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, radius);
        ctx.fillStyle = '#000';
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(bx + bw / 2, by + bh / 2);
      ctx.rotate((item.freeRotate * Math.PI) / 180);
      drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, state.showPolaroidFrame ? 2 : radius);
      ctx.clip();
      drawImageCoverInCell(ctx, el, item, -bw / 2, -bh / 2, bw, bh);
      ctx.restore();

      if (options.selectedIndex === origIdx) {
        ctx.save();
        ctx.translate(bx + bw / 2, by + bh / 2);
        ctx.rotate((item.freeRotate * Math.PI) / 180);
        ctx.strokeStyle = '#D0BCFF';
        ctx.lineWidth = Math.max(3, canvasW * 0.005);
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      }

      cellBoxes.push({ index: origIdx, x: bx, y: by, w: bw, h: bh });
    });

    return { canvas, cellBoxes };
  }

  // Grid mode
  const cellBoxes = getGridCellBoxes(state, canvasW, canvasH);
  cellBoxes.forEach((box, idx) => {
    const item = state.images[idx];
    const el = item ? imageMap[item.id] : undefined;

    if (state.shadow > 0 && el) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = state.shadow * scaleFactor;
      ctx.shadowOffsetY = 4 * scaleFactor;
      drawRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    drawRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
    ctx.clip();

    if (el && item) {
      drawImageCoverInCell(ctx, el, item, box.x, box.y, box.w, box.h);
    } else {
      ctx.fillStyle = 'rgba(128, 128, 140, 0.16)';
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeStyle = 'rgba(128, 128, 140, 0.45)';
      ctx.lineWidth = Math.max(2, canvasW * 0.003);
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12);
    }
    ctx.restore();

    if (options.selectedIndex === idx) {
      ctx.save();
      ctx.strokeStyle = '#D0BCFF';
      ctx.lineWidth = Math.max(4, canvasW * 0.006);
      drawRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
      ctx.stroke();
      ctx.restore();
    }
  });

  if (state.showPolaroidFrame && state.polaroidCaption) {
    const bottomH = Math.max(60 * scaleFactor, canvasH * 0.08);
    ctx.fillStyle = state.bgColor === '#141218' || state.bgColor === '#000000' ? '#F5EFF7' : '#242126';
    ctx.font = `700 ${Math.max(16, Math.round(bottomH * 0.42))}px Georgia, "PingFang SC", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.polaroidCaption, canvasW / 2, canvasH - bottomH / 2 - pad * 0.25);
  }

  return { canvas, cellBoxes };
}

export interface SlicerTileResult {
  index: number;
  row: number;
  col: number;
  width: number;
  height: number;
  blob: Blob;
  filename: string;
}

function getSourceDimensions(source: HTMLImageElement | HTMLCanvasElement): { w: number; h: number } {
  if (source instanceof HTMLImageElement) {
    return { w: source.naturalWidth || source.width, h: source.naturalHeight || source.height };
  }
  return { w: source.width, h: source.height };
}

export function renderSlicerPreviewCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  slicer: SlicerState,
  maxDim = 1100
): HTMLCanvasElement {
  const { w: natW, h: natH } = getSourceDimensions(source);
  const ratio = natW / (natH || 1);
  const canvasW = ratio >= 1 ? maxDim : Math.round(maxDim * ratio);
  const canvasH = ratio >= 1 ? Math.round(maxDim / ratio) : maxDim;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(10, canvasW);
  canvas.height = Math.max(10, canvasH);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0, canvasW, canvasH);

  const rows = Math.max(1, slicer.rows);
  const cols = Math.max(1, slicer.cols);
  const rowBounds = getNormalizedBounds(slicer.rowSplits, rows);
  const colBounds = getNormalizedBounds(slicer.colSplits, cols);

  ctx.save();
  let num = 1;
  for (let r = 0; r < rows; r++) {
    const y0 = rowBounds[r] * canvasH;
    const y1 = rowBounds[r + 1] * canvasH;
    const cellH = y1 - y0;
    const pxH = Math.max(1, Math.round(rowBounds[r + 1] * natH) - Math.round(rowBounds[r] * natH));

    for (let c = 0; c < cols; c++) {
      const x0 = colBounds[c] * canvasW;
      const x1 = colBounds[c + 1] * canvasW;
      const cellW = x1 - x0;
      const pxW = Math.max(1, Math.round(colBounds[c + 1] * natW) - Math.round(colBounds[c] * natW));

      const cx = x0 + cellW / 2;
      const cy = y0 + cellH / 2;
      const badgeR = Math.max(11, Math.min(24, Math.min(cellW, cellH) * 0.16));

      ctx.beginPath();
      ctx.arc(cx, cy - (cellH > 72 ? 8 : 0), badgeR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(103, 80, 164, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = `700 ${Math.max(10, Math.round(badgeR * 0.98))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num++), cx, cy - (cellH > 72 ? 8 : 0));

      if (cellW > 64 && cellH > 56) {
        const dimText = `${pxW}×${pxH}`;
        const fontPx = Math.max(10, Math.min(13, Math.round(Math.min(cellW, cellH) * 0.11)));
        ctx.font = `600 ${fontPx}px ui-monospace, monospace`;
        const tw = ctx.measureText(dimText).width + 10;
        const th = fontPx + 6;
        const bx = cx - tw / 2;
        const by = cy + badgeR - 2;
        drawRoundedRect(ctx, bx, by, tw, th, th / 2);
        ctx.fillStyle = 'rgba(20, 18, 24, 0.72)';
        ctx.fill();
        ctx.fillStyle = '#F5EFF7';
        ctx.fillText(dimText, cx, by + th / 2 + 0.5);
      }
    }
  }
  ctx.restore();

  return canvas;
}

export async function exportSlicerTiles(
  source: HTMLImageElement | HTMLCanvasElement,
  slicer: SlicerState,
  formatOverride?: 'image/png' | 'image/jpeg' | 'image/webp',
  qualityOverride?: number
): Promise<SlicerTileResult[]> {
  const { w: natW, h: natH } = getSourceDimensions(source);
  const rows = Math.max(1, slicer.rows);
  const cols = Math.max(1, slicer.cols);
  const rowBounds = getNormalizedBounds(slicer.rowSplits, rows);
  const colBounds = getNormalizedBounds(slicer.colSplits, cols);
  const mimeType = formatOverride ?? slicer.format;
  const quality = (qualityOverride ?? slicer.quality) / 100;
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const totalCount = rows * cols;
  const padDigits = totalCount >= 100 ? 3 : 2;

  const results: SlicerTileResult[] = [];
  let idx = 1;

  for (let r = 0; r < rows; r++) {
    const sy = Math.round(rowBounds[r] * natH);
    const ey = Math.round(rowBounds[r + 1] * natH);
    const sh = Math.max(1, ey - sy);

    for (let c = 0; c < cols; c++) {
      const sx = Math.round(colBounds[c] * natW);
      const ex = Math.round(colBounds[c + 1] * natW);
      const sw = Math.max(1, ex - sx);

      const tile = document.createElement('canvas');
      tile.width = sw;
      tile.height = sh;
      const tctx = tile.getContext('2d')!;
      if (mimeType === 'image/jpeg') {
        tctx.fillStyle = '#FFFFFF';
        tctx.fillRect(0, 0, sw, sh);
      }
      tctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
      const blob = await canvasToBlob(tile, mimeType, quality);
      const numStr = String(idx).padStart(padDigits, '0');
      results.push({
        index: idx++,
        row: r + 1,
        col: c + 1,
        width: sw,
        height: sh,
        blob,
        filename: `slice_${numStr}_r${r + 1}c${c + 1}.${ext}`,
      });
    }
  }
  return results;
}

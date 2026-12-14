import {
  AdjustmentsState,
  AnnotationItem,
  BrushStroke,
  EditorState,
  ShapeAnnotation,
  TransformState,
} from '../types/editor';
import {
  applyHslSelective,
  buildCurveLUT,
  hslToUnitRgb,
  isCurvesIdentity,
  isHslIdentity,
} from './colorGrading';

export interface FilterPreset {
  id: string;
  name: string;
  cssHint: string;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  warmth?: number;
  hue?: number;
  fade?: number;
  sepia?: number;
  invert?: number;
  tintColor?: [number, number, number];
  tintAlpha?: number;
}

export const FILTER_PRESETS: FilterPreset[] = [
  { id: 'none', name: '原图', cssHint: 'none' },
  {
    id: 'film',
    name: '胶片复古',
    cssHint: 'contrast(1.12) saturate(0.88) sepia(0.22)',
    contrast: 12,
    saturation: -12,
    warmth: 18,
    fade: 16,
    sepia: 0.22,
  },
  {
    id: 'fuji',
    name: '富士清新',
    cssHint: 'brightness(1.06) contrast(1.05) saturate(1.18)',
    brightness: 6,
    contrast: 5,
    saturation: 18,
    tintColor: [130, 235, 200],
    tintAlpha: 0.09,
  },
  {
    id: 'cyber',
    name: '赛博霓虹',
    cssHint: 'contrast(1.26) saturate(1.48) hue-rotate(-14deg)',
    contrast: 26,
    saturation: 48,
    hue: -14,
    tintColor: [180, 40, 255],
    tintAlpha: 0.1,
  },
  {
    id: 'bw_high',
    name: '黑白反差',
    cssHint: 'grayscale(1) contrast(1.36)',
    saturation: -100,
    contrast: 36,
    brightness: 4,
  },
  {
    id: 'warm_sunset',
    name: '暖阳日落',
    cssHint: 'brightness(1.04) saturate(1.24) sepia(0.18)',
    brightness: 4,
    saturation: 24,
    warmth: 38,
    sepia: 0.14,
  },
  {
    id: 'cool_blue',
    name: '清冷蓝调',
    cssHint: 'contrast(1.08) saturate(0.92) hue-rotate(8deg)',
    contrast: 8,
    saturation: -8,
    warmth: -35,
    hue: 8,
  },
  {
    id: 'morandi',
    name: '莫兰迪',
    cssHint: 'brightness(1.05) contrast(0.84) saturate(0.72)',
    brightness: 5,
    contrast: -16,
    saturation: -28,
    fade: 24,
  },
  {
    id: 'teal_orange',
    name: '电影青橙',
    cssHint: 'contrast(1.2) saturate(1.22)',
    contrast: 20,
    saturation: 22,
    warmth: 12,
    tintColor: [0, 145, 165],
    tintAlpha: 0.12,
  },
  {
    id: 'faded_roll',
    name: '褪色胶卷',
    cssHint: 'brightness(1.08) contrast(0.86) sepia(0.16)',
    brightness: 8,
    contrast: -14,
    saturation: -16,
    fade: 34,
    sepia: 0.16,
  },
  {
    id: 'japanese',
    name: '日系通透',
    cssHint: 'brightness(1.12) contrast(0.94) saturate(0.92)',
    brightness: 12,
    contrast: -6,
    saturation: -8,
    warmth: -10,
    fade: 10,
  },
  {
    id: 'moody',
    name: '暗调情绪',
    cssHint: 'brightness(0.86) contrast(1.28) saturate(0.8)',
    brightness: -14,
    contrast: 28,
    saturation: -20,
  },
  {
    id: 'sepia_old',
    name: '怀旧棕褐',
    cssHint: 'sepia(0.85) contrast(1.08)',
    sepia: 0.85,
    contrast: 8,
    fade: 12,
  },
  {
    id: 'invert',
    name: '负片反相',
    cssHint: 'invert(1)',
    invert: 1,
  },
];

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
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

function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  let r = 255;
  let g = 255;
  let b = 255;
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.45;
}

export function getTransformedDimensions(
  srcWidth: number,
  srcHeight: number,
  rotate90: 0 | 90 | 180 | 270
): { width: number; height: number } {
  if (rotate90 === 90 || rotate90 === 270) {
    return { width: srcHeight, height: srcWidth };
  }
  return { width: srcWidth, height: srcHeight };
}

export function renderTransformedBase(
  img: HTMLImageElement,
  transform: TransformState,
  maxDim?: number
): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const rotDims = getTransformedDimensions(natW, natH, transform.rotate90);

  let scale = 1;
  if (maxDim && Math.max(rotDims.width, rotDims.height) > maxDim) {
    scale = maxDim / Math.max(rotDims.width, rotDims.height);
  }

  const outW = Math.max(1, Math.round(rotDims.width * scale));
  const outH = Math.max(1, Math.round(rotDims.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  ctx.save();
  ctx.translate(outW / 2, outH / 2);

  const straightRad = (transform.straighten * Math.PI) / 180;
  let autoZoom = 1;
  if (transform.autoScaleStraighten && transform.straighten !== 0) {
    const absCos = Math.abs(Math.cos(straightRad));
    const absSin = Math.abs(Math.sin(straightRad));
    const aspect = outW / outH;
    autoZoom = Math.max(absCos + absSin * aspect, absCos + absSin / aspect);
  }

  ctx.rotate(straightRad);
  ctx.scale(autoZoom, autoZoom);

  if (transform.skewX !== 0 || transform.skewY !== 0) {
    const sx = Math.tan((transform.skewX * Math.PI) / 180);
    const sy = Math.tan((transform.skewY * Math.PI) / 180);
    ctx.transform(1, sy, sx, 1, 0, 0);
  }

  ctx.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1);
  ctx.rotate((transform.rotate90 * Math.PI) / 180);

  const drawW = natW * scale;
  const drawH = natH * scale;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return canvas;
}

/**
 * Pure-JS 2-pass separable box blur (100% iOS Safari / WKWebView safe, zero ctx.filter).
 * For large radii, downscales proportionally first for smooth Gaussian-like blur at 60fps.
 */
export function createBlurredCanvas(src: HTMLCanvasElement, radiusPx: number): HTMLCanvasElement {
  const sw = src.width;
  const sh = src.height;
  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const octx = out.getContext('2d')!;

  if (radiusPx <= 0.4 || sw < 2 || sh < 2) {
    octx.drawImage(src, 0, 0);
    return out;
  }

  // Downscale factor keeps kernel radius <= 7 for fast sliding window
  const ds = radiusPx > 6 ? Math.min(4, radiusPx / 5) : 1;
  const w = Math.max(4, Math.round(sw / ds));
  const h = Math.max(4, Math.round(sh / ds));
  const rad = Math.max(1, Math.round(radiusPx / ds));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d')!;
  wctx.imageSmoothingEnabled = true;
  wctx.imageSmoothingQuality = 'high';
  wctx.drawImage(src, 0, 0, w, h);

  const imgData = wctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const tmp = new Uint8ClampedArray(data.length);
  const winSize = rad * 2 + 1;

  // Run 2 iterations of separable box blur -> smooth triangular/Gaussian approximation
  for (let pass = 0; pass < 2; pass++) {
    // Horizontal pass: data -> tmp
    for (let y = 0; y < h; y++) {
      const rowOffset = y * w * 4;
      let sr = 0,
        sg = 0,
        sb = 0,
        sa = 0;
      for (let kx = -rad; kx <= rad; kx++) {
        const cx = kx < 0 ? 0 : kx >= w ? w - 1 : kx;
        const idx = rowOffset + cx * 4;
        sr += data[idx];
        sg += data[idx + 1];
        sb += data[idx + 2];
        sa += data[idx + 3];
      }
      for (let x = 0; x < w; x++) {
        const dstIdx = rowOffset + x * 4;
        tmp[dstIdx] = sr / winSize;
        tmp[dstIdx + 1] = sg / winSize;
        tmp[dstIdx + 2] = sb / winSize;
        tmp[dstIdx + 3] = sa / winSize;

        const outX = x - rad < 0 ? 0 : x - rad;
        const inX = x + rad + 1 >= w ? w - 1 : x + rad + 1;
        const outIdx = rowOffset + outX * 4;
        const inIdx = rowOffset + inX * 4;
        sr += data[inIdx] - data[outIdx];
        sg += data[inIdx + 1] - data[outIdx + 1];
        sb += data[inIdx + 2] - data[outIdx + 2];
        sa += data[inIdx + 3] - data[outIdx + 3];
      }
    }

    // Vertical pass: tmp -> data
    for (let x = 0; x < w; x++) {
      let sr = 0,
        sg = 0,
        sb = 0,
        sa = 0;
      for (let ky = -rad; ky <= rad; ky++) {
        const cy = ky < 0 ? 0 : ky >= h ? h - 1 : ky;
        const idx = (cy * w + x) * 4;
        sr += tmp[idx];
        sg += tmp[idx + 1];
        sb += tmp[idx + 2];
        sa += tmp[idx + 3];
      }
      for (let y = 0; y < h; y++) {
        const dstIdx = (y * w + x) * 4;
        data[dstIdx] = sr / winSize;
        data[dstIdx + 1] = sg / winSize;
        data[dstIdx + 2] = sb / winSize;
        data[dstIdx + 3] = sa / winSize;

        const outY = y - rad < 0 ? 0 : y - rad;
        const inY = y + rad + 1 >= h ? h - 1 : y + rad + 1;
        const outIdx = (outY * w + x) * 4;
        const inIdx = (inY * w + x) * 4;
        sr += tmp[inIdx] - tmp[outIdx];
        sg += tmp[inIdx + 1] - tmp[outIdx + 1];
        sb += tmp[inIdx + 2] - tmp[outIdx + 2];
        sa += tmp[inIdx + 3] - tmp[outIdx + 3];
      }
    }
  }

  wctx.putImageData(imgData, 0, 0);
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(work, 0, 0, sw, sh);
  return out;
}

function applyUnsharpSharpen(canvas: HTMLCanvasElement, amount: number) {
  if (amount <= 0) return;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const srcData = ctx.getImageData(0, 0, w, h);
  const src = srcData.data;
  const out = new Uint8ClampedArray(src.length);
  const k = (amount / 100) * 1.15;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        out[idx] = src[idx];
        out[idx + 1] = src[idx + 1];
        out[idx + 2] = src[idx + 2];
        out[idx + 3] = src[idx + 3];
        continue;
      }
      const up = ((y - 1) * w + x) * 4;
      const dn = ((y + 1) * w + x) * 4;
      const lf = (y * w + (x - 1)) * 4;
      const rt = (y * w + (x + 1)) * 4;
      for (let c = 0; c < 3; c++) {
        const blur = (src[up + c] + src[dn + c] + src[lf + c] + src[rt + c]) * 0.25;
        const val = src[idx + c] + (src[idx + c] - blur) * k;
        out[idx + c] = val < 0 ? 0 : val > 255 ? 255 : val;
      }
      out[idx + 3] = src[idx + 3];
    }
  }
  ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

interface FilterMetrics {
  brightnessVal: number;
  contrastVal: number;
  satVal: number;
  hueVal: number;
  sepiaVal: number;
  invertVal: number;
  warmthTotal: number;
  fadeTotal: number;
  blurVal: number;
  tintColor?: [number, number, number];
  tintAlpha: number;
}

function buildFilterMetrics(adj: AdjustmentsState): FilterMetrics {
  const preset = FILTER_PRESETS.find((f) => f.id === adj.filterPreset) || FILTER_PRESETS[0];
  const f = adj.filterIntensity / 100;

  const brightnessVal = 1 + (adj.brightness + adj.exposure * 0.8 + (preset.brightness ?? 0) * f) / 100;
  const contrastVal = 1 + (adj.contrast + (preset.contrast ?? 0) * f) / 100;
  const satVal = Math.max(0, 1 + (adj.saturation + (preset.saturation ?? 0) * f) / 100);
  const hueVal = adj.hue + (preset.hue ?? 0) * f;
  const sepiaVal = Math.min(1, Math.max(0, (preset.sepia ?? 0) * f));
  const invertVal = Math.min(1, Math.max(0, (preset.invert ?? 0) * f));
  const warmthTotal = adj.warmth + (preset.warmth ?? 0) * f;
  const fadeTotal = Math.min(100, adj.fade + (preset.fade ?? 0) * f);

  return {
    brightnessVal: Math.max(0.1, brightnessVal),
    contrastVal: Math.max(0.1, contrastVal),
    satVal,
    hueVal,
    sepiaVal,
    invertVal,
    warmthTotal,
    fadeTotal,
    blurVal: adj.blur,
    tintColor: preset.tintColor,
    tintAlpha: (preset.tintAlpha ?? 0) * f,
  };
}

function applyPixelColorPipeline(
  canvas: HTMLCanvasElement,
  adj: AdjustmentsState,
  m: FilterMetrics
) {
  const curvesId = isCurvesIdentity(adj.curves);
  const hslId = isHslIdentity(adj.hsl);
  const splitActive =
    adj.splitToning.highlightSat > 0 || adj.splitToning.shadowSat > 0;

  const isIdentity =
    Math.abs(m.brightnessVal - 1) < 0.002 &&
    Math.abs(m.contrastVal - 1) < 0.002 &&
    Math.abs(m.satVal - 1) < 0.002 &&
    Math.abs(m.hueVal) < 0.1 &&
    m.sepiaVal <= 0.001 &&
    m.invertVal <= 0.001 &&
    Math.abs(m.warmthTotal) < 0.1 &&
    m.fadeTotal <= 0.1 &&
    m.tintAlpha <= 0.001 &&
    adj.highlights === 0 &&
    adj.shadows === 0 &&
    adj.whites === 0 &&
    adj.blacks === 0 &&
    adj.tint === 0 &&
    adj.vibrance === 0 &&
    adj.dehaze === 0 &&
    curvesId &&
    hslId &&
    !splitActive;

  if (isIdentity) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;

  const bri = m.brightnessVal;
  const con = m.contrastVal;
  const sat = m.satVal;
  const warmShift = m.warmthTotal * 0.65;
  const tintShift = adj.tint * 0.45; // positive = magenta (reduce G, lift R/B), negative = green
  const vibranceAmt = adj.vibrance / 100;
  const dehazeAmt = adj.dehaze / 100;

  const hlAmt = adj.highlights / 100;
  const shAmt = adj.shadows / 100;
  const whAmt = adj.whites / 100;
  const blAmt = adj.blacks / 100;
  const hasToneRegions = hlAmt !== 0 || shAmt !== 0 || whAmt !== 0 || blAmt !== 0;

  const doHue = Math.abs(m.hueVal) >= 0.1;
  const rad = (m.hueVal * Math.PI) / 180;
  const cosH = Math.cos(rad);
  const sinH = Math.sin(rad);

  // W3C CSS hue-rotate matrix coefficients
  const h00 = 0.213 + cosH * 0.787 - sinH * 0.213;
  const h01 = 0.715 - cosH * 0.715 - sinH * 0.715;
  const h02 = 0.072 - cosH * 0.072 + sinH * 0.928;
  const h10 = 0.213 - cosH * 0.213 + sinH * 0.143;
  const h11 = 0.715 + cosH * 0.285 + sinH * 0.14;
  const h12 = 0.072 - cosH * 0.072 - sinH * 0.283;
  const h20 = 0.213 - cosH * 0.213 - sinH * 0.787;
  const h21 = 0.715 - cosH * 0.715 + sinH * 0.715;
  const h22 = 0.072 + cosH * 0.928 + sinH * 0.072;

  const sep = m.sepiaVal;
  const inv = m.invertVal;
  const fadeAmt = (m.fadeTotal / 100) * 0.34;
  const tintAlpha = m.tintColor ? m.tintAlpha : 0;
  const tr = m.tintColor ? m.tintColor[0] : 0;
  const tg = m.tintColor ? m.tintColor[1] : 0;
  const tb = m.tintColor ? m.tintColor[2] : 0;

  // Precompute 256-entry Tone Curve LUTs
  const lutRGB = curvesId ? null : buildCurveLUT(adj.curves.rgb);
  const lutR = curvesId ? null : buildCurveLUT(adj.curves.r);
  const lutG = curvesId ? null : buildCurveLUT(adj.curves.g);
  const lutB = curvesId ? null : buildCurveLUT(adj.curves.b);

  // Precompute Split Toning target colors
  const stHiRgb = splitActive ? hslToUnitRgb(adj.splitToning.highlightHue) : [1, 1, 1];
  const stShRgb = splitActive ? hslToUnitRgb(adj.splitToning.shadowHue) : [1, 1, 1];
  const stHiStr = (adj.splitToning.highlightSat / 100) * 0.38;
  const stShStr = (adj.splitToning.shadowSat / 100) * 0.38;
  const stPivot = 0.5 - (adj.splitToning.balance / 100) * 0.35;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;

    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    // 1. Brightness & Exposure
    if (bri !== 1) {
      r *= bri;
      g *= bri;
      b *= bri;
    }

    // 2. Dehaze (atmospheric clarity: contrast + black-point recovery + subtle saturation)
    if (dehazeAmt !== 0) {
      const dhCon = 1 + dehazeAmt * 0.34;
      const dhLift = -dehazeAmt * 18;
      r = (r - 128) * dhCon + 128 + dhLift;
      g = (g - 128) * dhCon + 128 + dhLift;
      b = (b - 128) * dhCon + 128 + dhLift;
      if (dehazeAmt > 0) {
        const lumD = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const boost = 1 + dehazeAmt * 0.22;
        r = lumD + (r - lumD) * boost;
        g = lumD + (g - lumD) * boost;
        b = lumD + (b - lumD) * boost;
      }
    }

    // 3. Highlights / Shadows / Whites / Blacks
    if (hasToneRegions) {
      const lumN = Math.min(1, Math.max(0, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255));
      let delta = 0;
      if (shAmt !== 0) {
        const wSh = (1 - lumN) * (1 - lumN);
        delta += shAmt * 82 * wSh * (0.35 + lumN);
      }
      if (hlAmt !== 0) {
        const wHl = lumN * lumN;
        delta += hlAmt * 82 * wHl * (1.25 - lumN * 0.35);
      }
      if (whAmt !== 0) {
        const wWh = lumN * lumN * lumN;
        delta += whAmt * 68 * wWh;
      }
      if (blAmt !== 0) {
        const wBl = (1 - lumN) * (1 - lumN) * (1 - lumN);
        delta += blAmt * 68 * wBl;
      }
      r += delta;
      g += delta;
      b += delta;
    }

    // 4. Contrast
    if (con !== 1) {
      r = (r - 128) * con + 128;
      g = (g - 128) * con + 128;
      b = (b - 128) * con + 128;
    }

    // 5. Warmth & Tint
    if (warmShift !== 0) {
      r += warmShift;
      g += warmShift * 0.12;
      b -= warmShift;
    }
    if (tintShift !== 0) {
      r += tintShift * 0.45;
      g -= tintShift * 0.7;
      b += tintShift * 0.45;
    }

    // 6. Vibrance (boosts less-saturated pixels more strongly) & Saturation
    if (vibranceAmt !== 0) {
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const avgC = (r + g + b) * 0.3333;
      const curSat = (maxC - minC) / 255;
      const vibFactor = 1 + vibranceAmt * (1 - curSat) * 0.85;
      r = avgC + (r - avgC) * vibFactor;
      g = avgC + (g - avgC) * vibFactor;
      b = avgC + (b - avgC) * vibFactor;
    }
    if (sat !== 1) {
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = lum + (r - lum) * sat;
      g = lum + (g - lum) * sat;
      b = lum + (b - lum) * sat;
    }

    // 7. Global Hue Rotate
    if (doHue) {
      const nr = r * h00 + g * h01 + b * h02;
      const ng = r * h10 + g * h11 + b * h12;
      const nb = r * h20 + g * h21 + b * h22;
      r = nr;
      g = ng;
      b = nb;
    }

    // 8. Selective 8-Channel HSL
    if (!hslId) {
      [r, g, b] = applyHslSelective(r, g, b, adj.hsl);
    }

    // 9. RGB + R/G/B Tone Curves LUT
    if (lutRGB && lutR && lutG && lutB) {
      const ri = r < 0 ? 0 : r > 255 ? 255 : r | 0;
      const gi = g < 0 ? 0 : g > 255 ? 255 : g | 0;
      const bi = b < 0 ? 0 : b > 255 ? 255 : b | 0;
      r = lutR[lutRGB[ri]];
      g = lutG[lutRGB[gi]];
      b = lutB[lutRGB[bi]];
    }

    // 10. Split Toning (Highlight / Shadow Tint + Balance)
    if (splitActive) {
      const lumN = Math.min(1, Math.max(0, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255));
      if (stHiStr > 0 && lumN > stPivot * 0.5) {
        const wHi = Math.min(1, Math.max(0, (lumN - stPivot * 0.5) / Math.max(0.15, 1 - stPivot * 0.5)));
        const aHi = wHi * wHi * stHiStr;
        r = r * (1 - aHi) + (r * 0.4 + stHiRgb[0] * 180) * aHi;
        g = g * (1 - aHi) + (g * 0.4 + stHiRgb[1] * 180) * aHi;
        b = b * (1 - aHi) + (b * 0.4 + stHiRgb[2] * 180) * aHi;
      }
      if (stShStr > 0 && lumN < stPivot + 0.4) {
        const wSh = Math.min(1, Math.max(0, (stPivot + 0.4 - lumN) / Math.max(0.15, stPivot + 0.4)));
        const aSh = wSh * wSh * stShStr;
        r = r * (1 - aSh) + (r * 0.45 + stShRgb[0] * 140) * aSh;
        g = g * (1 - aSh) + (g * 0.45 + stShRgb[1] * 140) * aSh;
        b = b * (1 - aSh) + (b * 0.45 + stShRgb[2] * 140) * aSh;
      }
    }

    // 11. Sepia
    if (sep > 0) {
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      r = r * (1 - sep) + sr * sep;
      g = g * (1 - sep) + sg * sep;
      b = b * (1 - sep) + sb * sep;
    }

    // 12. Preset Color Tint
    if (tintAlpha > 0) {
      r = r * (1 - tintAlpha) + tr * tintAlpha;
      g = g * (1 - tintAlpha) + tg * tintAlpha;
      b = b * (1 - tintAlpha) + tb * tintAlpha;
    }

    // 13. Fade (lift shadows)
    if (fadeAmt > 0) {
      r = r * (1 - fadeAmt) + 38 * fadeAmt;
      g = g * (1 - fadeAmt) + 36 * fadeAmt;
      b = b * (1 - fadeAmt) + 44 * fadeAmt;
    }

    // 14. Invert
    if (inv > 0) {
      r = r * (1 - inv) + (255 - r) * inv;
      g = g * (1 - inv) + (255 - g) * inv;
      b = b * (1 - inv) + (255 - b) * inv;
    }

    d[i] = r < 0 ? 0 : r > 255 ? 255 : r;
    d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
    d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
  }

  ctx.putImageData(imgData, 0, 0);
}

function drawBrushPath(
  ctx: CanvasRenderingContext2D,
  points: Array<{ x: number; y: number }>,
  w: number,
  h: number
) {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x * w, points[0].y * h);
  if (points.length === 1) {
    ctx.lineTo(points[0].x * w + 0.01, points[0].y * h + 0.01);
  } else {
    for (let i = 1; i < points.length - 1; i++) {
      const mx = ((points[i].x + points[i + 1].x) / 2) * w;
      const my = ((points[i].y + points[i + 1].y) / 2) * h;
      ctx.quadraticCurveTo(points[i].x * w, points[i].y * h, mx, my);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x * w, last.y * h);
  }
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  headLen: number
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 7), y2 - headLen * Math.sin(angle - Math.PI / 7));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 7), y2 - headLen * Math.sin(angle + Math.PI / 7));
  ctx.stroke();
}

function renderAnnotationsLayer(
  ctx: CanvasRenderingContext2D,
  baseCanvas: HTMLCanvasElement,
  annotations: AnnotationItem[]
) {
  if (annotations.length === 0) return;
  const w = baseCanvas.width;
  const h = baseCanvas.height;
  const minDim = Math.min(w, h);

  let mosaicPatternCanvas: HTMLCanvasElement | null = null;
  let blurPatternCanvas: HTMLCanvasElement | null = null;

  const ensureMosaicCanvas = () => {
    if (mosaicPatternCanvas) return mosaicPatternCanvas;
    const c = document.createElement('canvas');
    const block = Math.max(8, Math.round(minDim / 42));
    const sw = Math.max(4, Math.round(w / block));
    const sh = Math.max(4, Math.round(h / block));
    const small = document.createElement('canvas');
    small.width = sw;
    small.height = sh;
    small.getContext('2d')!.drawImage(baseCanvas, 0, 0, sw, sh);

    c.width = w;
    c.height = h;
    const cctx = c.getContext('2d')!;
    cctx.imageSmoothingEnabled = false;
    cctx.drawImage(small, 0, 0, w, h);
    mosaicPatternCanvas = c;
    return c;
  };

  const ensureBlurCanvas = () => {
    if (blurPatternCanvas) return blurPatternCanvas;
    blurPatternCanvas = createBlurredCanvas(baseCanvas, Math.max(8, Math.round(minDim * 0.025)));
    return blurPatternCanvas;
  };

  for (const item of annotations) {
    ctx.save();
    if (item.kind === 'brush') {
      const b = item as BrushStroke;
      const strokePx = Math.max(2, b.size * minDim);
      if (b.mode === 'mosaic' || b.mode === 'blur') {
        const srcLayer = b.mode === 'mosaic' ? ensureMosaicCanvas() : ensureBlurCanvas();
        const mask = document.createElement('canvas');
        mask.width = w;
        mask.height = h;
        const mctx = mask.getContext('2d')!;
        mctx.lineCap = 'round';
        mctx.lineJoin = 'round';
        mctx.lineWidth = strokePx;
        mctx.strokeStyle = '#fff';
        drawBrushPath(mctx, b.points, w, h);
        mctx.stroke();

        mctx.globalCompositeOperation = 'source-in';
        mctx.drawImage(srcLayer, 0, 0);
        ctx.drawImage(mask, 0, 0);
      } else {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = strokePx;
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = b.mode === 'highlighter' ? Math.min(0.45, b.opacity) : b.opacity;
        drawBrushPath(ctx, b.points, w, h);
        ctx.stroke();
      }
    } else if (item.kind === 'shape') {
      const s = item as ShapeAnnotation;
      const x1 = s.x1 * w;
      const y1 = s.y1 * h;
      const x2 = s.x2 * w;
      const y2 = s.y2 * h;
      const rx = Math.min(x1, x2);
      const ry = Math.min(y1, y2);
      const rw = Math.abs(x2 - x1);
      const rh = Math.abs(y2 - y1);

      if (s.shape === 'mosaicRect') {
        const srcLayer = ensureMosaicCanvas();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();
        ctx.drawImage(srcLayer, 0, 0);
      } else {
        ctx.globalAlpha = s.opacity;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(2, s.strokeWidth * minDim);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (s.shape === 'rect') {
          if (s.fillColor && s.fillColor !== 'transparent') {
            ctx.fillStyle = s.fillColor;
            ctx.fillRect(rx, ry, rw, rh);
          }
          ctx.strokeRect(rx, ry, rw, rh);
        } else if (s.shape === 'ellipse') {
          ctx.beginPath();
          ctx.ellipse(rx + rw / 2, ry + rh / 2, Math.max(1, rw / 2), Math.max(1, rh / 2), 0, 0, Math.PI * 2);
          if (s.fillColor && s.fillColor !== 'transparent') {
            ctx.fillStyle = s.fillColor;
            ctx.fill();
          }
          ctx.stroke();
        } else if (s.shape === 'line') {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        } else if (s.shape === 'arrow') {
          drawArrow(ctx, x1, y1, x2, y2, Math.max(12, minDim * 0.035));
        }
      }
    } else if (item.kind === 'text') {
      const px = item.x * w;
      const py = item.y * h;
      const fontPx = Math.max(12, Math.round(item.fontSize * minDim));
      ctx.translate(px, py);
      ctx.rotate((item.rotation * Math.PI) / 180);
      ctx.globalAlpha = item.opacity;
      ctx.font = `${item.italic ? 'italic ' : ''}${item.bold ? '700 ' : '500 '}${fontPx}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const lines = item.text.split('\n');
      const lineH = fontPx * 1.25;
      const totalH = lines.length * lineH;

      if (item.bgColor && item.bgColor !== 'transparent') {
        const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
        const padX = fontPx * 0.45;
        const padY = fontPx * 0.28;
        ctx.fillStyle = item.bgColor;
        drawRoundedRectPath(
          ctx,
          -maxW / 2 - padX,
          -totalH / 2 - padY,
          maxW + padX * 2,
          totalH + padY * 2,
          fontPx * 0.25
        );
        ctx.fill();
      }

      lines.forEach((line, idx) => {
        const ly = -totalH / 2 + lineH * (idx + 0.5);
        if (item.strokeWidth > 0) {
          ctx.lineWidth = Math.max(1, item.strokeWidth * (fontPx / 24));
          ctx.strokeStyle = item.strokeColor;
          ctx.lineJoin = 'round';
          ctx.strokeText(line, 0, ly);
        }
        ctx.fillStyle = item.color;
        ctx.fillText(line, 0, ly);
      });
    } else if (item.kind === 'sticker') {
      const px = item.x * w;
      const py = item.y * h;
      const fontPx = Math.max(18, Math.round(item.size * minDim));
      ctx.translate(px, py);
      ctx.rotate((item.rotation * Math.PI) / 180);
      ctx.font = `${fontPx}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.emoji, 0, 0);
    }
    ctx.restore();
  }
}

function renderWatermarkLayer(ctx: CanvasRenderingContext2D, w: number, h: number, wm: EditorState['watermark']) {
  if (!wm.enabled || !wm.text.trim()) return;
  const minDim = Math.min(w, h);
  const fontPx = Math.max(12, Math.round((wm.fontSize / 500) * minDim));

  ctx.save();
  ctx.fillStyle = wm.color;
  ctx.globalAlpha = wm.opacity;
  ctx.font = `600 ${fontPx}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;

  if (wm.mode === 'corner') {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 4;
    ctx.fillText(wm.text, w - Math.max(16, minDim * 0.03), h - Math.max(14, minDim * 0.03));
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(wm.text).width;
    const stepX = Math.max(textW + fontPx * wm.spacing, minDim * 0.25);
    const stepY = fontPx * (1.8 + wm.spacing * 1.1);
    const diag = Math.hypot(w, h);

    ctx.translate(w / 2, h / 2);
    ctx.rotate((wm.angle * Math.PI) / 180);

    for (let y = -diag; y <= diag; y += stepY) {
      const offset = Math.round(y / stepY) % 2 === 0 ? 0 : stepX * 0.5;
      for (let x = -diag; x <= diag; x += stepX) {
        ctx.fillText(wm.text, x + offset, y);
      }
    }
  }
  ctx.restore();
}

export interface NormalizedContentRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function applyFrameLayerWithMeta(
  contentCanvas: HTMLCanvasElement,
  frame: EditorState['frame']
): { canvas: HTMLCanvasElement; contentRect: NormalizedContentRect } {
  if (frame.type === 'none') {
    return { canvas: contentCanvas, contentRect: { x: 0, y: 0, w: 1, h: 1 } };
  }
  const cw = contentCanvas.width;
  const ch = contentCanvas.height;
  const minDim = Math.min(cw, ch);
  const pad = Math.round((frame.padding / 100) * minDim);

  let outW = cw + pad * 2;
  let outH = ch + pad * 2;
  const imgX = pad;
  const imgY = pad;

  if (frame.type === 'polaroid') {
    const bottomExtra = Math.max(pad * 2.4, Math.round(minDim * 0.14));
    outH = cw === 0 ? ch : ch + pad + bottomExtra;
    outW = cw + pad * 2;
  } else if (frame.type === 'camera') {
    const barH = Math.max(64, Math.round(minDim * 0.13));
    outW = cw + pad * 2;
    outH = ch + pad + barH;
  } else if (frame.type === 'blurPad') {
    const ratio = frame.targetAspect ?? 1;
    const targetMin = Math.max(cw, ch) + pad * 2;
    if (ratio >= 1) {
      outW = targetMin;
      outH = Math.round(targetMin / ratio);
    } else {
      outH = targetMin;
      outW = Math.round(targetMin * ratio);
    }
    const fitScale = Math.min((outW - pad * 2) / cw, (outH - pad * 2) / ch);
    const drawW = Math.round(cw * fitScale);
    const drawH = Math.round(ch * fitScale);
    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const octx = out.getContext('2d')!;

    // Pure-JS blurred backdrop (works identically on iOS Safari & desktop)
    const blurred = createBlurredCanvas(contentCanvas, Math.max(16, Math.round(minDim * 0.035)));
    const bgScale = Math.max(outW / cw, outH / ch) * 1.15;
    const bgW = cw * bgScale;
    const bgH = ch * bgScale;
    octx.drawImage(blurred, (outW - bgW) / 2, (outH - bgH) / 2, bgW, bgH);
    octx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    octx.fillRect(0, 0, outW, outH);

    const ix = Math.round((outW - drawW) / 2);
    const iy = Math.round((outH - drawH) / 2);
    octx.save();
    octx.shadowColor = 'rgba(0,0,0,0.42)';
    octx.shadowBlur = Math.max(12, minDim * 0.03);
    octx.shadowOffsetY = 6;
    if (frame.radius > 0) {
      drawRoundedRectPath(octx, ix, iy, drawW, drawH, (frame.radius / 100) * Math.min(drawW, drawH));
      octx.fillStyle = '#000';
      octx.fill();
      octx.clip();
    }
    octx.drawImage(contentCanvas, ix, iy, drawW, drawH);
    octx.restore();
    return {
      canvas: out,
      contentRect: {
        x: ix / outW,
        y: iy / outH,
        w: drawW / outW,
        h: drawH / outH,
      },
    };
  }

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d')!;

  const frameBg = frame.color || '#ffffff';
  ctx.fillStyle = frameBg;
  ctx.fillRect(0, 0, outW, outH);

  ctx.save();
  if (frame.radius > 0) {
    drawRoundedRectPath(ctx, imgX, imgY, cw, ch, (frame.radius / 100) * minDim);
    ctx.clip();
  }
  ctx.drawImage(contentCanvas, imgX, imgY);
  ctx.restore();

  const darkBg = isDarkHexColor(frameBg);
  const primaryText = darkBg ? '#F5EFF7' : '#141218';
  const secondaryText = darkBg ? '#CAC4D0' : '#5F5B66';

  if (frame.type === 'polaroid') {
    const bottomAreaTop = imgY + ch;
    const bottomAreaH = outH - bottomAreaTop;
    ctx.fillStyle = primaryText;
    const titleSize = Math.max(14, Math.round(bottomAreaH * 0.28));
    ctx.font = `700 ${titleSize}px Georgia, "PingFang SC", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(frame.captionTitle || 'LUMINA', outW / 2, bottomAreaTop + bottomAreaH * 0.4);
    if (frame.captionSub) {
      ctx.fillStyle = secondaryText;
      ctx.font = `500 ${Math.max(11, Math.round(titleSize * 0.56))}px sans-serif`;
      ctx.fillText(frame.captionSub, outW / 2, bottomAreaTop + bottomAreaH * 0.72);
    }
  } else if (frame.type === 'camera') {
    const barTop = imgY + ch;
    const barH = outH - barTop;
    const titlePx = Math.max(14, Math.round(barH * 0.29));
    const subPx = Math.max(10, Math.round(barH * 0.19));
    const sidePad = Math.max(pad, Math.round(outW * 0.035));
    const centerY = barTop + barH * 0.5;

    const modelText = frame.cameraModel || 'LUMINA CAM';
    ctx.fillStyle = primaryText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${titlePx}px -apple-system, sans-serif`;
    ctx.fillText(modelText, sidePad, centerY);

    const coBrand = (frame.cameraCoBrand || '').trim().toUpperCase();
    if (coBrand) {
      const modelWidth = ctx.measureText(modelText).width;
      const badgeFontPx = Math.max(9, Math.round(titlePx * 0.48));
      ctx.font = `800 ${badgeFontPx}px -apple-system, sans-serif`;
      const bw = ctx.measureText(coBrand).width + badgeFontPx * 1.1;
      const bh = badgeFontPx * 1.65;
      const bx = sidePad + modelWidth + titlePx * 0.45;
      const by = centerY - bh / 2;

      const badgeBg =
        coBrand === 'LEICA' || coBrand === 'XMAGE'
          ? '#D92D20'
          : coBrand === 'ZEISS'
          ? '#0E66D0'
          : coBrand === 'HASSELBLAD'
          ? '#D97706'
          : darkBg
          ? '#4A4458'
          : '#2B2930';

      drawRoundedRectPath(ctx, bx, by, bw, bh, bh / 2);
      ctx.fillStyle = badgeBg;
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(coBrand, bx + bw / 2, centerY + 0.5);
    }

    const metaText = frame.cameraMeta || '35mm  f/1.8  1/250s  ISO 100';
    const dateText = (frame.cameraDate || '').trim();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    if (dateText) {
      ctx.fillStyle = primaryText;
      ctx.font = `600 ${subPx}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(metaText, outW - sidePad, barTop + barH * 0.36);

      ctx.fillStyle = secondaryText;
      ctx.font = `500 ${Math.max(9, Math.round(subPx * 0.85))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(dateText, outW - sidePad, barTop + barH * 0.68);
    } else {
      ctx.fillStyle = secondaryText;
      ctx.font = `500 ${subPx}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(metaText, outW - sidePad, centerY);
    }
  }

  return {
    canvas: out,
    contentRect: {
      x: imgX / outW,
      y: imgY / outH,
      w: cw / outW,
      h: ch / outH,
    },
  };
}

export function renderEditorPipelineWithMeta(
  img: HTMLImageElement,
  state: EditorState,
  options: { applyCrop: boolean; maxDim?: number; applyResize?: boolean }
): { canvas: HTMLCanvasElement; contentRect: NormalizedContentRect } {
  const transformed = renderTransformedBase(img, state.transform, options.maxDim);

  let sx = 0;
  let sy = 0;
  let sw = transformed.width;
  let sh = transformed.height;

  if (options.applyCrop) {
    sx = Math.round(state.crop.x * transformed.width);
    sy = Math.round(state.crop.y * transformed.height);
    sw = Math.max(2, Math.round(state.crop.width * transformed.width));
    sh = Math.max(2, Math.round(state.crop.height * transformed.height));
  }

  const work = document.createElement('canvas');
  work.width = sw;
  work.height = sh;
  const ctx = work.getContext('2d')!;

  const metrics = buildFilterMetrics(state.adjustments);

  ctx.save();
  if (options.applyCrop) {
    if (state.crop.shape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(sw / 2, sh / 2, sw / 2, sh / 2, 0, 0, Math.PI * 2);
      ctx.clip();
    } else if (state.crop.shape === 'rounded' && state.crop.borderRadius > 0) {
      const r = (state.crop.borderRadius / 100) * Math.min(sw, sh);
      drawRoundedRectPath(ctx, 0, 0, sw, sh, r);
      ctx.clip();
    }
  }

  // Draw base cropped pixels cleanly without ctx.filter
  ctx.drawImage(transformed, sx, sy, sw, sh, 0, 0, sw, sh);

  // Pure-JS color, filter preset, light regions, HSL, curves, split toning
  applyPixelColorPipeline(work, state.adjustments, metrics);

  // Pure-JS blur (respects clip shape if re-drawn inside clipped region)
  if (metrics.blurVal > 0) {
    const blurred = createBlurredCanvas(work, metrics.blurVal);
    ctx.drawImage(blurred, 0, 0);
  }

  // Sharpen
  if (state.adjustments.sharpen > 0) {
    applyUnsharpSharpen(work, state.adjustments.sharpen);
  }

  // Vignette
  if (state.adjustments.vignette > 0) {
    const vAlpha = (state.adjustments.vignette / 100) * 0.78;
    const rad = ctx.createRadialGradient(
      sw / 2,
      sh / 2,
      Math.min(sw, sh) * 0.25,
      sw / 2,
      sh / 2,
      Math.hypot(sw, sh) * 0.56
    );
    rad.addColorStop(0, 'rgba(0,0,0,0)');
    rad.addColorStop(1, `rgba(0,0,0,${vAlpha})`);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, sw, sh);
  }

  // Film Grain
  if (state.adjustments.grain > 0) {
    const tile = document.createElement('canvas');
    tile.width = 96;
    tile.height = 96;
    const tctx = tile.getContext('2d')!;
    const imgD = tctx.createImageData(96, 96);
    const amount = state.adjustments.grain * 0.9;
    for (let i = 0; i < imgD.data.length; i += 4) {
      const n = 128 + (Math.random() - 0.5) * amount * 2;
      imgD.data[i] = n;
      imgD.data[i + 1] = n;
      imgD.data[i + 2] = n;
      imgD.data[i + 3] = 28;
    }
    tctx.putImageData(imgD, 0, 0);
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, sw, sh);
      ctx.restore();
    }
  }

  if (options.applyCrop) {
    renderAnnotationsLayer(ctx, work, state.annotations);
    renderWatermarkLayer(ctx, sw, sh, state.watermark);
  }

  ctx.restore();

  let finalCanvas = work;
  let contentRect: NormalizedContentRect = { x: 0, y: 0, w: 1, h: 1 };

  if (options.applyCrop) {
    const framed = applyFrameLayerWithMeta(work, state.frame);
    finalCanvas = framed.canvas;
    contentRect = framed.contentRect;

    if (options.applyResize && state.resize.enabled && state.resize.width > 0 && state.resize.height > 0) {
      const resized = document.createElement('canvas');
      resized.width = Math.round(state.resize.width);
      resized.height = Math.round(state.resize.height);
      const rctx = resized.getContext('2d')!;
      rctx.imageSmoothingEnabled = true;
      rctx.imageSmoothingQuality = 'high';
      rctx.drawImage(finalCanvas, 0, 0, resized.width, resized.height);
      finalCanvas = resized;
    }
  }

  return { canvas: finalCanvas, contentRect };
}

export function renderEditorPipeline(
  img: HTMLImageElement,
  state: EditorState,
  options: { applyCrop: boolean; maxDim?: number; applyResize?: boolean }
): HTMLCanvasElement {
  return renderEditorPipelineWithMeta(img, state, options).canvas;
}

export interface HistogramData {
  r: number[];
  g: number[];
  b: number[];
  luma: number[];
}

export function computeHistogram(canvas: HTMLCanvasElement): HistogramData {
  const bins = 48;
  const r = new Array(bins).fill(0);
  const g = new Array(bins).fill(0);
  const b = new Array(bins).fill(0);
  const luma = new Array(bins).fill(0);

  const sampleW = 120;
  const sampleH = Math.max(1, Math.round((canvas.height / canvas.width) * sampleW));
  const tmp = document.createElement('canvas');
  tmp.width = sampleW;
  tmp.height = sampleH;
  const tctx = tmp.getContext('2d')!;
  tctx.drawImage(canvas, 0, 0, sampleW, sampleH);
  const data = tctx.getImageData(0, 0, sampleW, sampleH).data;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    const rv = data[i];
    const gv = data[i + 1];
    const bv = data[i + 2];
    const lv = Math.round(0.299 * rv + 0.587 * gv + 0.114 * bv);
    r[Math.min(bins - 1, Math.floor((rv / 256) * bins))]++;
    g[Math.min(bins - 1, Math.floor((gv / 256) * bins))]++;
    b[Math.min(bins - 1, Math.floor((bv / 256) * bins))]++;
    luma[Math.min(bins - 1, Math.floor((lv / 256) * bins))]++;
  }

  const maxVal = Math.max(1, ...r, ...g, ...b, ...luma);
  return {
    r: r.map((v) => v / maxVal),
    g: g.map((v) => v / maxVal),
    b: b.map((v) => v / maxVal),
    luma: luma.map((v) => v / maxVal),
  };
}

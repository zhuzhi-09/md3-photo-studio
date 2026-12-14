import { LoadedImageMeta } from './fileHelpers';
import { createSimulatedExif, ParsedExifData } from './exifParser';

function drawSunsetMountains(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#1B1938');
  sky.addColorStop(0.38, '#6B3B7B');
  sky.addColorStop(0.75, '#EB7356');
  sky.addColorStop(1, '#FFD28A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun glow
  const sunGlow = ctx.createRadialGradient(w * 0.65, h * 0.42, 10, w * 0.65, h * 0.42, w * 0.34);
  sunGlow.addColorStop(0, 'rgba(255, 245, 200, 0.96)');
  sunGlow.addColorStop(0.25, 'rgba(255, 195, 110, 0.55)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 90, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.beginPath();
  ctx.arc(w * 0.65, h * 0.42, w * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF5D6';
  ctx.fill();

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let i = 0; i < 45; i++) {
    const sx = ((i * 197) % w);
    const sy = ((i * 113) % (h * 0.35));
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Far mountain
  ctx.fillStyle = '#533566';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  ctx.lineTo(w * 0.2, h * 0.48);
  ctx.lineTo(w * 0.42, h * 0.59);
  ctx.lineTo(w * 0.72, h * 0.43);
  ctx.lineTo(w, h * 0.58);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Mid mountain
  ctx.fillStyle = '#332247';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.74);
  ctx.lineTo(w * 0.28, h * 0.54);
  ctx.lineTo(w * 0.55, h * 0.68);
  ctx.lineTo(w * 0.85, h * 0.52);
  ctx.lineTo(w, h * 0.64);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Lake reflection
  const lake = ctx.createLinearGradient(0, h * 0.72, 0, h);
  lake.addColorStop(0, '#2A1D3D');
  lake.addColorStop(1, '#120D1F');
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  // Shimmer on lake
  ctx.fillStyle = 'rgba(255, 210, 140, 0.38)';
  for (let i = 0; i < 16; i++) {
    const ry = h * 0.75 + i * (h * 0.014);
    const rw = w * (0.14 - i * 0.005);
    ctx.fillRect(w * 0.65 - rw / 2, ry, rw, 3);
  }
}

function drawCyberCity(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#090D1F');
  bg.addColorStop(0.55, '#191339');
  bg.addColorStop(1, '#2D1446');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Perspective grid floor
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.26)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const y = h * 0.7 + Math.pow(i / 10, 1.8) * h * 0.3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Neon circle moon
  const neon = ctx.createLinearGradient(0, h * 0.16, 0, h * 0.6);
  neon.addColorStop(0, '#FF2E93');
  neon.addColorStop(1, '#FFB800');
  ctx.fillStyle = neon;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.38, w * 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Skyline buildings
  const buildings = [
    [0.05, 0.42, 0.12],
    [0.18, 0.3, 0.14],
    [0.34, 0.46, 0.11],
    [0.47, 0.24, 0.13],
    [0.62, 0.36, 0.14],
    [0.78, 0.28, 0.15],
  ];
  buildings.forEach(([bx, by, bw], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#11162B' : '#181E38';
    ctx.fillRect(w * bx, h * by, w * bw, h * (0.72 - by));
    ctx.strokeStyle = idx % 2 === 0 ? '#00F0FF' : '#FF3CAC';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * bx, h * by, w * bw, h * (0.72 - by));

    ctx.fillStyle = idx % 2 === 0 ? 'rgba(0,240,255,0.65)' : 'rgba(255,190,60,0.65)';
    for (let wy = by + 0.04; wy < 0.68; wy += 0.045) {
      for (let wx = bx + 0.02; wx < bx + bw - 0.02; wx += 0.032) {
        ctx.fillRect(w * wx, h * wy, w * 0.015, h * 0.02);
      }
    }
  });
}

function drawMinimalArch(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#F2E5D5';
  ctx.fillRect(0, 0, w, h);

  // Terracotta wall
  ctx.fillStyle = '#D97B59';
  ctx.fillRect(w * 0.1, h * 0.12, w * 0.8, h * 0.76);

  // Warm arch cutout
  ctx.fillStyle = '#2B4C59';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, w * 0.24, Math.PI, 0);
  ctx.lineTo(w * 0.74, h * 0.88);
  ctx.lineTo(w * 0.26, h * 0.88);
  ctx.closePath();
  ctx.fill();

  // Golden sun inside arch
  ctx.fillStyle = '#F4C16D';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, w * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Minimalist diagonal shadow
  ctx.fillStyle = 'rgba(20, 15, 12, 0.16)';
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.88);
  ctx.lineTo(w * 0.5, h * 0.65);
  ctx.lineTo(w * 0.9, h * 0.88);
  ctx.closePath();
  ctx.fill();
}

function drawBotanicalAbstract(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#E8EFEA');
  bg.addColorStop(1, '#C5D8CD');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Organic shapes
  ctx.fillStyle = '#2E5B4E';
  ctx.beginPath();
  ctx.ellipse(w * 0.36, h * 0.54, w * 0.22, h * 0.3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E09F7D';
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.36, w * 0.17, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1D3B32';
  ctx.beginPath();
  ctx.ellipse(w * 0.62, h * 0.66, w * 0.15, h * 0.22, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Fine lines
  ctx.strokeStyle = '#FDFBF7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.82);
  ctx.quadraticCurveTo(w * 0.44, h * 0.4, w * 0.72, h * 0.18);
  ctx.stroke();
}

export async function createSampleImages(): Promise<LoadedImageMeta[]> {
  const specs: Array<{
    name: string;
    w: number;
    h: number;
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
    exif: ParsedExifData;
  }> = [
    {
      name: '暮光山脉.png',
      w: 1200,
      h: 900,
      draw: drawSunsetMountains,
      exif: createSimulatedExif('Xiaomi', '24031PN0DC', {
        lensModel: 'Leica Summilux 23mm f/1.63',
        focalLength35mm: 23,
        fNumber: 1.6,
        exposureTime: 1 / 500,
        iso: 100,
        dateTimeText: '2026.12.14 17:42',
      }),
    },
    {
      name: '赛博都市.png',
      w: 1200,
      h: 900,
      draw: drawCyberCity,
      exif: createSimulatedExif('SONY', 'ILCE-7M4', {
        lensModel: 'FE 35mm F1.4 GM',
        focalLength35mm: 35,
        fNumber: 1.4,
        exposureTime: 1 / 125,
        iso: 640,
        dateTimeText: '2026.12.14 21:18',
      }),
    },
    {
      name: '极简建筑.png',
      w: 1080,
      h: 1080,
      draw: drawMinimalArch,
      exif: createSimulatedExif('OPPO', 'PHY110', {
        lensModel: 'Hasselblad 65mm f/2.6',
        focalLength35mm: 65,
        fNumber: 2.6,
        exposureTime: 1 / 800,
        iso: 50,
        dateTimeText: '2026.12.13 14:15',
      }),
    },
    {
      name: '森系几何.png',
      w: 1080,
      h: 1080,
      draw: drawBotanicalAbstract,
      exif: createSimulatedExif('FUJIFILM', 'X100VI', {
        lensModel: 'Fujinon 23mm f/2 II',
        focalLength35mm: 35,
        fNumber: 2.8,
        exposureTime: 1 / 250,
        iso: 200,
        dateTimeText: '2026.12.12 10:30',
      }),
    },
  ];

  const results: LoadedImageMeta[] = [];
  for (const spec of specs) {
    const canvas = document.createElement('canvas');
    canvas.width = spec.w;
    canvas.height = spec.h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      spec.draw(ctx, spec.w, spec.h);
    }
    const blob = await new Promise<Blob>((res, rej) => {
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('Sample gen failed'))), 'image/png');
    });
    const src = URL.createObjectURL(blob);
    results.push({
      src,
      width: spec.w,
      height: spec.h,
      name: spec.name,
      exif: spec.exif,
    });
  }
  return results;
}

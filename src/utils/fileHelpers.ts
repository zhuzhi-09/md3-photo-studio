import { ParsedExifData, parseImageExif } from './exifParser';

export interface LoadedImageMeta {
  src: string;
  width: number;
  height: number;
  name: string;
  exif?: ParsedExifData | null;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export async function fileToLoadedImage(file: File): Promise<LoadedImageMeta> {
  const url = URL.createObjectURL(file);
  try {
    const [img, exif] = await Promise.all([
      loadImageElement(url),
      parseImageExif(file),
    ]);
    return {
      src: url,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      name: file.name || 'image.png',
      exif,
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('无法生成图片文件'));
      },
      mimeType,
      quality
    );
  });
}

export async function copyCanvasToClipboard(canvas: HTMLCanvasElement): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('当前浏览器或非 HTTPS 环境不支持直接复制图片，请使用下载功能');
  }
  const blob = await canvasToBlob(canvas, 'image/png', 1);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

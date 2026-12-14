import React, { useEffect, useState } from 'react';
import { Archive, Copy, Download, LayoutGrid, X } from 'lucide-react';
import { Md3SegmentedButtons, Md3Slider } from './Md3Controls';
import { canvasToBlob, copyCanvasToClipboard, downloadBlob, formatFileSize } from '../utils/fileHelpers';

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface ExportDialogProps {
  open: boolean;
  isCollage: boolean;
  isSlicerMode?: boolean;
  sliceCount?: number;
  preferPng?: boolean;
  defaultFilename: string;
  buildCanvas: (scale: number) => HTMLCanvasElement | null;
  onDownloadSlicesZip?: (format: ExportFormat, quality: number, baseName: string) => Promise<void>;
  onSendToCollage?: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

function flattenForJpeg(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(src, 0, 0);
  return out;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({
  open,
  isCollage,
  isSlicerMode = false,
  sliceCount = 0,
  preferPng = false,
  defaultFilename,
  buildCanvas,
  onDownloadSlicesZip,
  onSendToCollage,
  onNotify,
  onClose,
}) => {
  const [format, setFormat] = useState<ExportFormat>(preferPng ? 'image/png' : 'image/jpeg');
  const [quality, setQuality] = useState(92);
  const [scale, setScale] = useState<'0.5' | '1' | '1.5'>('1');
  const [filename, setFilename] = useState(defaultFilename);
  const [estDims, setEstDims] = useState({ w: 0, h: 0 });
  const [estSize, setEstSize] = useState('计算中...');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setFilename(defaultFilename);
      setFormat(preferPng ? 'image/png' : 'image/jpeg');
    }
  }, [defaultFilename, preferPng, open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const raw = buildCanvas(parseFloat(scale));
      if (!raw || cancelled) return;
      const c = format === 'image/jpeg' ? flattenForJpeg(raw) : raw;
      setEstDims({ w: c.width, h: c.height });
      try {
        const blob = await canvasToBlob(c, format, quality / 100);
        if (!cancelled) setEstSize(formatFileSize(blob.size));
      } catch {
        if (!cancelled) setEstSize('--');
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, format, quality, scale, buildCanvas]);

  if (!open) return null;

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  const handleDownload = async () => {
    setBusy(true);
    try {
      const raw = buildCanvas(parseFloat(scale));
      if (!raw) {
        onNotify('暂无可导出的画面');
        return;
      }
      const c = format === 'image/jpeg' ? flattenForJpeg(raw) : raw;
      const blob = await canvasToBlob(c, format, quality / 100);
      downloadBlob(blob, `${filename || 'lumina-export'}.${ext}`);
      onNotify('图片已开始下载');
      onClose();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : '导出失败');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    setBusy(true);
    try {
      const c = buildCanvas(parseFloat(scale));
      if (!c) return;
      await copyCanvasToClipboard(c);
      onNotify('已复制到系统剪贴板');
    } catch (e) {
      onNotify(e instanceof Error ? e.message : '复制失败，请使用下载');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="md3-dialog-backdrop" onClick={onClose}>
      <div className="md3-dialog" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            {isCollage ? '导出拼图作品' : '导出精修图片'}
          </h3>
          <button type="button" className="md3-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>文件名</span>
          <input
            type="text"
            className="md3-input"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>图片格式</span>
          <Md3SegmentedButtons<ExportFormat>
            value={format}
            onChange={setFormat}
            options={[
              { value: 'image/jpeg', label: 'JPEG' },
              { value: 'image/png', label: 'PNG (支持透明)' },
              { value: 'image/webp', label: 'WebP' },
            ]}
          />
        </div>

        {format !== 'image/png' && (
          <Md3Slider
            label="压缩画质"
            value={quality}
            min={20}
            max={100}
            unit="%"
            defaultValue={92}
            onChange={setQuality}
          />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>导出倍率</span>
          <Md3SegmentedButtons<'0.5' | '1' | '1.5'>
            value={scale}
            onChange={setScale}
            options={[
              { value: '0.5', label: '0.5x 轻量' },
              { value: '1', label: '1x 原画' },
              { value: '1.5', label: '1.5x 超清' },
            ]}
          />
        </div>

        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--md-shape-md)',
            background: 'var(--md-sys-color-surface-container)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 13,
          }}
        >
          <span>分辨率: {estDims.w} × {estDims.h} px</span>
          <span style={{ fontWeight: 700, color: 'var(--md-sys-color-primary)' }}>预估 {estSize}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' }}>
          {!isCollage && onSendToCollage && (
            <button
              type="button"
              className="md3-btn md3-btn-tonal"
              onClick={() => {
                onSendToCollage();
                onClose();
              }}
            >
              <LayoutGrid size={15} />
              <span>发送到拼图</span>
            </button>
          )}
          <button type="button" className="md3-btn md3-btn-outlined" disabled={busy} onClick={handleCopy}>
            <Copy size={15} />
            <span>复制</span>
          </button>
          {isSlicerMode && onDownloadSlicesZip && sliceCount > 0 && (
            <button
              type="button"
              className="md3-btn md3-btn-filled"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onDownloadSlicesZip(format, quality, filename || 'slices');
                  onClose();
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Archive size={15} />
              <span>导出切片 ZIP ({sliceCount}张)</span>
            </button>
          )}
          <button
            type="button"
            className={`md3-btn ${isSlicerMode ? 'md3-btn-tonal' : 'md3-btn-filled'}`}
            disabled={busy}
            onClick={handleDownload}
          >
            <Download size={15} />
            <span>{isSlicerMode ? '导出整图' : '保存下载'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

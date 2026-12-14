import exifr from 'exifr';
import { ResolvedDeviceInfo, resolveDeviceFromExif } from '../data/deviceDataset';

export interface ParsedExifData {
  isSimulated?: boolean;
  rawMake: string;
  rawModel: string;
  device: ResolvedDeviceInfo;
  lensModel: string;
  focalLength?: number;
  focalLength35mm?: number;
  fNumber?: number;
  exposureTime?: number;
  shutterText: string;
  iso?: number;
  dateTimeText: string;
  software: string;
  gps?: { lat: number; lon: number; text: string };
  formattedParams: string;
  hasAnyTag: boolean;
}

export function formatExposureTime(sec: number): string {
  if (!sec || sec <= 0) return '';
  if (sec < 1) {
    const denom = Math.round(1 / sec);
    return `1/${denom}s`;
  }
  const rounded = Number(sec.toFixed(1));
  return `${rounded}s`;
}

export function formatExifDate(dt: unknown): string {
  if (!dt) return '';
  if (dt instanceof Date && !Number.isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    return `${y}.${m}.${d} ${hh}:${mm}`;
  }
  if (typeof dt === 'string') {
    const m = dt.match(/(\d{4})[:-](\d{2})[:-](\d{2})[T\s](\d{2}):(\d{2})/);
    if (m) {
      return `${m[1]}.${m[2]}.${m[3]} ${m[4]}:${m[5]}`;
    }
    return dt.trim();
  }
  return '';
}

export function buildFormattedParams(opts: {
  focalLength?: number;
  focalLength35mm?: number;
  fNumber?: number;
  shutterText?: string;
  iso?: number;
}): string {
  const parts: string[] = [];
  const fl = opts.focalLength35mm || opts.focalLength;
  if (fl && fl > 0) {
    parts.push(`${Math.round(fl)}mm`);
  }
  if (opts.fNumber && opts.fNumber > 0) {
    const fn = Number(opts.fNumber.toFixed(1));
    parts.push(`f/${fn}`);
  }
  if (opts.shutterText) {
    parts.push(opts.shutterText);
  }
  if (opts.iso && opts.iso > 0) {
    parts.push(`ISO ${Math.round(opts.iso)}`);
  }
  return parts.join('  ');
}

export async function parseImageExif(file: File | Blob): Promise<ParsedExifData | null> {
  try {
    const raw = await exifr.parse(file, {
      tiff: true,
      exif: true,
      gps: true,
      xmp: true,
    });
    if (!raw || typeof raw !== 'object') return null;

    const rawMake = typeof raw.Make === 'string' ? raw.Make.trim() : '';
    const rawModel = typeof raw.Model === 'string' ? raw.Model.trim() : '';
    const lensModel = typeof raw.LensModel === 'string' ? raw.LensModel.trim() : '';
    const software = typeof raw.Software === 'string' ? raw.Software.trim() : '';

    const focalLength = typeof raw.FocalLength === 'number' ? raw.FocalLength : undefined;
    const focalLength35mm =
      typeof raw.FocalLengthIn35mmFormat === 'number' ? raw.FocalLengthIn35mmFormat : undefined;
    const fNumber = typeof raw.FNumber === 'number' ? raw.FNumber : undefined;
    const exposureTime = typeof raw.ExposureTime === 'number' ? raw.ExposureTime : undefined;
    const shutterText = exposureTime ? formatExposureTime(exposureTime) : '';

    const rawIso = raw.ISO ?? raw.ISOSpeedRatings;
    const iso = typeof rawIso === 'number' ? rawIso : Array.isArray(rawIso) && typeof rawIso[0] === 'number' ? rawIso[0] : undefined;

    const dateTimeText = formatExifDate(raw.DateTimeOriginal ?? raw.CreateDate ?? raw.ModifyDate);

    let gps: ParsedExifData['gps'];
    if (typeof raw.latitude === 'number' && typeof raw.longitude === 'number') {
      const latDir = raw.latitude >= 0 ? 'N' : 'S';
      const lonDir = raw.longitude >= 0 ? 'E' : 'W';
      gps = {
        lat: raw.latitude,
        lon: raw.longitude,
        text: `${Math.abs(raw.latitude).toFixed(4)}°${latDir}, ${Math.abs(raw.longitude).toFixed(4)}°${lonDir}`,
      };
    }

    const formattedParams = buildFormattedParams({
      focalLength,
      focalLength35mm,
      fNumber,
      shutterText,
      iso,
    });

    const hasAnyTag = Boolean(
      rawMake || rawModel || lensModel || formattedParams || dateTimeText || gps
    );
    if (!hasAnyTag) return null;

    const device = resolveDeviceFromExif(rawMake, rawModel);

    return {
      isSimulated: false,
      rawMake,
      rawModel,
      device,
      lensModel,
      focalLength,
      focalLength35mm,
      fNumber,
      exposureTime,
      shutterText,
      iso,
      dateTimeText,
      software,
      gps,
      formattedParams,
      hasAnyTag,
    };
  } catch {
    return null;
  }
}

export function createSimulatedExif(
  rawMake: string,
  rawModel: string,
  params: {
    lensModel: string;
    focalLength35mm: number;
    fNumber: number;
    exposureTime: number;
    iso: number;
    dateTimeText: string;
  }
): ParsedExifData {
  const shutterText = formatExposureTime(params.exposureTime);
  const formattedParams = buildFormattedParams({
    focalLength35mm: params.focalLength35mm,
    fNumber: params.fNumber,
    shutterText,
    iso: params.iso,
  });
  return {
    isSimulated: true,
    rawMake,
    rawModel,
    device: resolveDeviceFromExif(rawMake, rawModel),
    lensModel: params.lensModel,
    focalLength: params.focalLength35mm,
    focalLength35mm: params.focalLength35mm,
    fNumber: params.fNumber,
    exposureTime: params.exposureTime,
    shutterText,
    iso: params.iso,
    dateTimeText: params.dateTimeText,
    software: 'Lumina Sample Generator',
    formattedParams,
    hasAnyTag: true,
  };
}

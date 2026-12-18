export const MAX_IMAGE_DATA_URL_LENGTH = 150_000;
export const MAX_HTTPS_IMAGE_URL_LENGTH = 500;
export const MAX_RAW_IMAGE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB input cap

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_HTTPS_URL_REGEX = /^https:\/\/[^\s]+$/i;

export function sanitizeImageSource(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (SAFE_HTTPS_URL_REGEX.test(trimmed) && trimmed.length <= MAX_HTTPS_IMAGE_URL_LENGTH) {
    return trimmed;
  }
  if (SAFE_DATA_IMAGE_REGEX.test(trimmed) && trimmed.length <= MAX_IMAGE_DATA_URL_LENGTH) {
    return trimmed;
  }
  return '';
}

export function isValidImageSource(raw?: string | null): boolean {
  return sanitizeImageSource(raw).length > 0;
}

export interface CompressImageOptions {
  maxDimension?: number;
  maxChars?: number;
  preserveTransparency?: boolean;
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
    img.src = objectUrl;
  });
}

export async function compressImageFileToDataUrl(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('INVALID_FILE_TYPE');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('UNSUPPORTED_SVG');
  }
  if (file.size > MAX_RAW_IMAGE_FILE_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const maxDimension = options.maxDimension ?? 640;
  const maxChars = Math.min(options.maxChars ?? 138_000, MAX_IMAGE_DATA_URL_LENGTH);
  const preserveTransparency = Boolean(options.preserveTransparency);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    let targetW = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    let targetH = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

    const encodeAt = (w: number, h: number, mime: string, quality?: number): string => {
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL(mime, quality);
    };

    // If transparency should be preserved (e.g. brand logo PNG), try WebP then PNG first
    if (preserveTransparency && (file.type === 'image/png' || file.type === 'image/webp')) {
      for (const q of [0.85, 0.72, 0.58]) {
        const webp = encodeAt(targetW, targetH, 'image/webp', q);
        if (webp.startsWith('data:image/webp') && webp.length <= maxChars) {
          return webp;
        }
      }
      const png = encodeAt(targetW, targetH, 'image/png');
      if (png.length <= maxChars) return png;
    }

    // Standard high-efficiency WebP -> JPEG ladder with gentle downscale fallback
    for (let pass = 0; pass < 3; pass += 1) {
      for (const q of [0.84, 0.72, 0.6, 0.48]) {
        const webp = encodeAt(targetW, targetH, 'image/webp', q);
        if (webp.startsWith('data:image/webp') && webp.length <= maxChars) {
          return webp;
        }
      }
      for (const q of [0.82, 0.7, 0.56, 0.44]) {
        const jpeg = encodeAt(targetW, targetH, 'image/jpeg', q);
        if (jpeg.startsWith('data:image/jpeg') && jpeg.length <= maxChars) {
          return jpeg;
        }
      }
      targetW = Math.max(120, Math.round(targetW * 0.72));
      targetH = Math.max(120, Math.round(targetH * 0.72));
    }

    const fallback = encodeAt(targetW, targetH, 'image/jpeg', 0.4);
    if (fallback.length <= MAX_IMAGE_DATA_URL_LENGTH) {
      return fallback;
    }
    throw new Error('IMAGE_COMPRESSION_LIMIT');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

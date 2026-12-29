import { generateFolkChipmunkIcon } from './chipmunkIcon';
import { triggerFileDownload } from './leaveCard';

export type IconStyleId = 'gouache' | 'classic';
export type IconShapeId = 'rounded' | 'square' | 'circle';

export const GOUACHE_ICON_SRC = '/assets/aistudio/C102F838-2CE8-4269-B2F0-C09801F4EC0D_bbad4b60.png';
export const GOUACHE_ICON_FALLBACK = '/pwa-512x512.png';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export interface RenderIconOptions {
  style: IconStyleId;
  shape: IconShapeId;
  size: number;
  label: string;
}

export async function renderIconCanvas({
  style,
  shape,
  size,
  label,
}: RenderIconOptions): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const sourceUrl =
    style === 'classic' ? generateFolkChipmunkIcon() : GOUACHE_ICON_SRC;

  let img: HTMLImageElement;
  try {
    img = await loadImage(sourceUrl);
  } catch {
    try {
      img = await loadImage(GOUACHE_ICON_FALLBACK);
    } catch {
      img = await loadImage(generateFolkChipmunkIcon());
    }
  }

  ctx.save();
  if (shape === 'rounded') {
    drawRoundedRectPath(ctx, 0, 0, size, size, size * 0.21);
    ctx.clip();
  } else if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
  }

  ctx.fillStyle = '#2d3c66';
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, size, size);

  const trimmedLabel = label.trim();
  if (trimmedLabel && size >= 64) {
    const barH = Math.round(size * 0.21);
    const barY = size - barH;
    ctx.fillStyle = 'rgba(200, 75, 49, 0.94)';
    ctx.fillRect(0, barY, size, barH);
    ctx.fillStyle = '#f8d264';
    ctx.fillRect(0, barY, size, Math.max(2, Math.round(size * 0.012)));

    const fontSize = Math.round(
      barH * (trimmedLabel.length <= 4 ? 0.58 : trimmedLabel.length <= 6 ? 0.46 : 0.38)
    );
    ctx.font = `900 ${fontSize}px "Noto Sans TC", sans-serif`;
    ctx.fillStyle = '#fffaf0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(trimmedLabel, size / 2, barY + barH * 0.54, size * 0.84);
  }

  ctx.restore();
  return canvas;
}

function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('PNG export failed'));
        return;
      }
      const buffer = await blob.arrayBuffer();
      resolve(new Uint8Array(buffer));
    }, 'image/png');
  });
}

/**
 * Builds a standards-compliant multi-resolution Windows .ico file wrapping PNG frames.
 */
function buildIcoBlob(frames: { size: number; bytes: Uint8Array }[]): Blob {
  const count = frames.length;
  const headerSize = 6 + count * 16;
  const totalPayload = frames.reduce((sum, frame) => sum + frame.bytes.length, 0);
  const buffer = new ArrayBuffer(headerSize + totalPayload);
  const view = new DataView(buffer);
  const out = new Uint8Array(buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // image type: 1 = icon
  view.setUint16(4, count, true);

  let offset = headerSize;
  frames.forEach((frame, index) => {
    const entryOffset = 6 + index * 16;
    view.setUint8(entryOffset, frame.size >= 256 ? 0 : frame.size);
    view.setUint8(entryOffset + 1, frame.size >= 256 ? 0 : frame.size);
    view.setUint8(entryOffset + 2, 0); // palette colors
    view.setUint8(entryOffset + 3, 0); // reserved
    view.setUint16(entryOffset + 4, 1, true); // color planes
    view.setUint16(entryOffset + 6, 32, true); // bits per pixel
    view.setUint32(entryOffset + 8, frame.bytes.length, true);
    view.setUint32(entryOffset + 12, offset, true);
    out.set(frame.bytes, offset);
    offset += frame.bytes.length;
  });

  return new Blob([buffer], { type: 'image/x-icon' });
}

export async function downloadCustomPngIcon(
  options: RenderIconOptions,
  filename: string
): Promise<void> {
  const canvas = await renderIconCanvas(options);
  const url = canvas.toDataURL('image/png');
  triggerFileDownload(url, filename);
}

export async function downloadCustomIcoIcon(
  options: Omit<RenderIconOptions, 'size'>,
  filename: string
): Promise<void> {
  const sizes = [16, 32, 48, 256];
  const frames = await Promise.all(
    sizes.map(async (size) => {
      const canvas = await renderIconCanvas({ ...options, size });
      const bytes = await canvasToPngBytes(canvas);
      return { size, bytes };
    })
  );
  const icoBlob = buildIcoBlob(frames);
  const url = URL.createObjectURL(icoBlob);
  triggerFileDownload(url, filename, true);
}

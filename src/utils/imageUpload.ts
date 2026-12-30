import type { ReferenceImageAsset } from "../types/brand";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB raw upload guard
const MAX_EDGE_PX = 1024;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Gagal membaca berkas gambar."));
    };
    reader.onerror = () => reject(new Error("Gagal membaca berkas gambar."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Format gambar tidak dapat dimuat."));
    img.src = src;
  });
}

/**
 * Validates and optionally downscales an uploaded sketch or logo reference image
 * so it remains crisp for multimodal analysis while staying lightweight over HTTP.
 */
export async function processReferenceImage(file: File): Promise<ReferenceImageAsset> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Format tidak didukung. Gunakan PNG, JPG, atau WEBP.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Ukuran file maksimal 10 MB.");
  }

  const originalDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(originalDataUrl);

  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;
  if (!srcWidth || !srcHeight) {
    throw new Error("Dimensi gambar tidak valid.");
  }

  const scale = Math.min(1, MAX_EDGE_PX / Math.max(srcWidth, srcHeight));
  const outWidth = Math.max(1, Math.round(srcWidth * scale));
  const outHeight = Math.max(1, Math.round(srcHeight * scale));

  // Keep PNG/WebP as PNG to preserve transparency; photos/JPG stay JPEG.
  const targetMime: ReferenceImageAsset["mimeType"] =
    file.type === "image/jpeg" ? "image/jpeg" : "image/png";

  let finalDataUrl = originalDataUrl;
  let finalMime: ReferenceImageAsset["mimeType"] = file.type as ReferenceImageAsset["mimeType"];

  const needsReencode = scale < 1 || file.size > 1.8 * 1024 * 1024;
  if (needsReencode) {
    const canvas = document.createElement("canvas");
    canvas.width = outWidth;
    canvas.height = outHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas browser tidak tersedia untuk memproses gambar.");
    }
    if (targetMime === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outWidth, outHeight);
    }
    ctx.drawImage(img, 0, 0, outWidth, outHeight);
    finalDataUrl =
      targetMime === "image/jpeg"
        ? canvas.toDataURL("image/jpeg", 0.86)
        : canvas.toDataURL("image/png");
    finalMime = targetMime;
  }

  const commaIdx = finalDataUrl.indexOf(",");
  if (commaIdx === -1) {
    throw new Error("Data gambar tidak valid.");
  }
  const base64Data = finalDataUrl.slice(commaIdx + 1);
  const approxBytes = Math.round((base64Data.length * 3) / 4);

  return {
    dataUrl: finalDataUrl,
    mimeType: finalMime,
    base64Data,
    fileName: file.name || "sketsa-logo.png",
    sizeBytes: approxBytes,
    width: outWidth,
    height: outHeight,
  };
}

export interface CropRectNorm {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface BackgroundRemovalOptions {
  targetColor: RgbColor;
  tolerance: number; // 0..100
  removeInterior: boolean; // false = flood-fill from border, true = all matching pixels
  trimTransparent: boolean;
}

function buildAssetFromCanvas(
  canvas: HTMLCanvasElement,
  fileName: string
): ReferenceImageAsset {
  let outCanvas = canvas;
  let finalDataUrl = outCanvas.toDataURL("image/png");
  let maxRetries = 3;

  // Keep PNG payloads comfortably below typical proxy body size limits
  while (finalDataUrl.length > 1_600_000 && maxRetries > 0) {
    const scale = 0.72;
    const resized = document.createElement("canvas");
    resized.width = Math.max(128, Math.round(outCanvas.width * scale));
    resized.height = Math.max(128, Math.round(outCanvas.height * scale));
    const rctx = resized.getContext("2d");
    if (!rctx) break;
    rctx.drawImage(outCanvas, 0, 0, resized.width, resized.height);
    outCanvas = resized;
    finalDataUrl = outCanvas.toDataURL("image/png");
    maxRetries -= 1;
  }

  const commaIdx = finalDataUrl.indexOf(",");
  const base64Data = commaIdx === -1 ? "" : finalDataUrl.slice(commaIdx + 1);
  const approxBytes = Math.round((base64Data.length * 3) / 4);
  const normalizedName = fileName.replace(/\.[^.]+$/, "") + ".png";

  return {
    dataUrl: finalDataUrl,
    mimeType: "image/png",
    base64Data,
    fileName: normalizedName,
    sizeBytes: approxBytes,
    width: outCanvas.width,
    height: outCanvas.height,
  };
}

export function rgbToHex(color: RgbColor): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`.toUpperCase();
}

export function detectCornerColor(imageData: ImageData): RgbColor {
  const { width, height, data } = imageData;
  const samplePoints = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
  ];
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (const [x, y] of samplePoints) {
    const idx = (y * width + x) * 4;
    if (data[idx + 3] > 20) {
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
      count += 1;
    }
  }

  if (count === 0) {
    return { r: 255, g: 255, b: 255 };
  }
  return {
    r: Math.round(rSum / count),
    g: Math.round(gSum / count),
    b: Math.round(bSum / count),
  };
}

export async function detectBackgroundColorFromUrl(dataUrl: string): Promise<RgbColor> {
  const img = await loadImage(dataUrl);
  const w = Math.min(256, img.naturalWidth || img.width);
  const h = Math.min(256, img.naturalHeight || img.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { r: 255, g: 255, b: 255 };
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return detectCornerColor(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

export async function sampleColorAtNormalizedPoint(
  dataUrl: string,
  normX: number,
  normY: number
): Promise<RgbColor> {
  const img = await loadImage(dataUrl);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { r: 255, g: 255, b: 255 };
  ctx.drawImage(img, 0, 0);
  const px = Math.max(0, Math.min(canvas.width - 1, Math.round(normX * canvas.width)));
  const py = Math.max(0, Math.min(canvas.height - 1, Math.round(normY * canvas.height)));
  const d = ctx.getImageData(px, py, 1, 1).data;
  if (d[3] < 10) return { r: 255, g: 255, b: 255 };
  return { r: d[0], g: d[1], b: d[2] };
}

export async function cropImageAsset(
  dataUrl: string,
  crop: CropRectNorm,
  fileName: string
): Promise<ReferenceImageAsset> {
  const img = await loadImage(dataUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  const sx = Math.max(0, Math.min(srcW - 1, Math.round(crop.x * srcW)));
  const sy = Math.max(0, Math.min(srcH - 1, Math.round(crop.y * srcH)));
  const sw = Math.max(1, Math.min(srcW - sx, Math.round(crop.width * srcW)));
  const sh = Math.max(1, Math.min(srcH - sy, Math.round(crop.height * srcH)));

  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas browser tidak tersedia untuk memotong gambar.");

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  return buildAssetFromCanvas(canvas, fileName);
}

function colorDistance(
  r: number,
  g: number,
  b: number,
  target: RgbColor
): number {
  const dr = r - target.r;
  const dg = g - target.g;
  const db = b - target.b;
  // Max Euclidean RGB distance is ~441.67
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function trimCanvasTransparency(canvas: HTMLCanvasElement, padding = 10): HTMLCanvasElement {
  const { width, height } = canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const { data } = ctx.getImageData(0, 0, width, height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > 12) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return canvas;
  }

  const sx = Math.max(0, minX - padding);
  const sy = Math.max(0, minY - padding);
  const ex = Math.min(width - 1, maxX + padding);
  const ey = Math.min(height - 1, maxY + padding);
  const tw = ex - sx + 1;
  const th = ey - sy + 1;

  const trimmed = document.createElement("canvas");
  trimmed.width = tw;
  trimmed.height = th;
  const tctx = trimmed.getContext("2d");
  if (!tctx) return canvas;
  tctx.drawImage(canvas, sx, sy, tw, th, 0, 0, tw, th);
  return trimmed;
}

export async function removeBackgroundCanvas(
  dataUrl: string,
  options: BackgroundRemovalOptions
): Promise<HTMLCanvasElement> {
  const img = await loadImage(dataUrl);
  const w = Math.max(1, img.naturalWidth || img.width);
  const h = Math.max(1, img.naturalHeight || img.height);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas browser tidak tersedia untuk menghapus latar.");

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Map tolerance 0..100 into RGB distance threshold with smooth feather zone
  const hardDist = (options.tolerance / 100) * 195;
  const featherDist = Math.max(10, hardDist * 0.35);
  const maxCheckDist = hardDist + featherDist;

  if (options.removeInterior) {
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;
      const dist = colorDistance(data[i], data[i + 1], data[i + 2], options.targetColor);
      if (dist <= hardDist) {
        data[i + 3] = 0;
      } else if (dist < maxCheckDist) {
        const factor = (dist - hardDist) / featherDist;
        data[i + 3] = Math.round(a * factor);
      }
    }
  } else {
    // Border-seeded BFS flood fill so interior whites/highlights remain intact
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const tryEnqueue = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const pos = y * w + x;
      if (visited[pos]) return;
      const idx = pos * 4;
      const a = data[idx + 3];
      if (a === 0) {
        visited[pos] = 1;
        queue[tail++] = pos;
        return;
      }
      const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], options.targetColor);
      if (dist <= maxCheckDist) {
        visited[pos] = 1;
        queue[tail++] = pos;
      }
    };

    for (let x = 0; x < w; x++) {
      tryEnqueue(x, 0);
      tryEnqueue(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      tryEnqueue(0, y);
      tryEnqueue(w - 1, y);
    }

    while (head < tail) {
      const pos = queue[head++];
      const idx = pos * 4;
      const a = data[idx + 3];
      if (a > 0) {
        const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], options.targetColor);
        if (dist <= hardDist) {
          data[idx + 3] = 0;
        } else if (dist < maxCheckDist) {
          const factor = (dist - hardDist) / featherDist;
          data[idx + 3] = Math.round(a * factor);
        }
      }

      const x = pos % w;
      const y = (pos - x) / w;
      // Only propagate through fully matched background pixels so feather edge stops cleanly
      if (a === 0 || colorDistance(data[idx], data[idx + 1], data[idx + 2], options.targetColor) <= hardDist + featherDist * 0.25) {
        tryEnqueue(x + 1, y);
        tryEnqueue(x - 1, y);
        tryEnqueue(x, y + 1);
        tryEnqueue(x, y - 1);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return options.trimTransparent ? trimCanvasTransparency(canvas, 10) : canvas;
}

export async function removeBackgroundAsset(
  dataUrl: string,
  options: BackgroundRemovalOptions,
  fileName: string
): Promise<ReferenceImageAsset> {
  const canvas = await removeBackgroundCanvas(dataUrl, options);
  return buildAssetFromCanvas(canvas, fileName);
}


import type { ColorSwatch } from "../types/brand";

export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export interface CMYKColor {
  c: number;
  m: number;
  y: number;
  k: number;
}

export interface SvgTransformOptions {
  rotationDeg?: number;
  strokeScale?: number;
  markPadding?: number;
  flipX?: boolean;
}

export function normalizeHex(hex: string, fallback = "#0F172A"): string {
  if (!hex) return fallback;
  const cleaned = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      "#" +
      cleaned
        .split("")
        .map((ch) => ch + ch)
        .join("")
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return "#" + cleaned.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): RGBColor {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToCmyk({ r, g, b }: RGBColor): CMYKColor {
  if (r === 0 && g === 0 && b === 0) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }
  const r1 = r / 255;
  const g1 = g / 255;
  const b1 = b / 255;
  const k = 1 - Math.max(r1, g1, b1);
  const c = (1 - r1 - k) / (1 - k);
  const m = (1 - g1 - k) / (1 - k);
  const y = (1 - b1 - k) / (1 - k);
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function hexToCmykString(hex: string): string {
  const { c, m, y, k } = rgbToCmyk(hexToRgb(hex));
  return `${c} · ${m} · ${y} · ${k}`;
}

export function hexToRgbString(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel: number) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getWcagGrade(ratio: number): "AAA" | "AA" | "AA Large" | "Rendah" {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Rendah";
}

export function isLightColor(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.45;
}

export function getPaletteRoles(palette: ColorSwatch[]) {
  const primary = normalizeHex(palette[0]?.hex || "#1D4ED8");
  const secondary = normalizeHex(palette[1]?.hex || "#0F172A");
  const accent = normalizeHex(palette[2]?.hex || "#3B82F6");
  const neutralDark = normalizeHex(palette[3]?.hex || "#0F172A");
  const neutralLight = normalizeHex(palette[4]?.hex || "#F8FAFC");
  return { primary, secondary, accent, neutralDark, neutralLight };
}

const ALLOWED_SVG_TAGS = new Set([
  "g",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
]);

const ALLOWED_SVG_ATTRS = new Set([
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "width",
  "height",
  "points",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "stroke-miterlimit",
  "opacity",
  "fill-opacity",
  "stroke-opacity",
  "fill-rule",
  "clip-rule",
  "transform",
]);

function sanitizeNode(node: Element, doc: Document, strokeScale = 1): Element | null {
  const tag = node.tagName.toLowerCase();
  if (!ALLOWED_SVG_TAGS.has(tag)) {
    return null;
  }
  const cleanEl = doc.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const attr of Array.from(node.attributes)) {
    const name = attr.name.toLowerCase();
    if (!ALLOWED_SVG_ATTRS.has(name)) continue;
    let val = attr.value.trim();
    if (/javascript:|url\(/i.test(val)) continue;
    if (name === "stroke-width" && Number.isFinite(strokeScale) && strokeScale !== 1) {
      const numeric = parseFloat(val);
      if (Number.isFinite(numeric) && numeric > 0) {
        val = String(Number((numeric * strokeScale).toFixed(2)));
      }
    }
    cleanEl.setAttribute(name, val);
  }
  for (const child of Array.from(node.children)) {
    const cleanChild = sanitizeNode(child, doc, strokeScale);
    if (cleanChild) {
      cleanEl.appendChild(cleanChild);
    }
  }
  return cleanEl;
}

export function buildColoredSvgInner(
  rawMarkup: string,
  colors: { primary: string; secondary: string; accent: string; bg: string },
  transforms?: SvgTransformOptions
): string {
  if (!rawMarkup) return "";

  const strokeScale = transforms?.strokeScale ?? 1;
  const rotationDeg = transforms?.rotationDeg ?? 0;
  const flipX = Boolean(transforms?.flipX);

  let replaced = rawMarkup
    .replaceAll("{{PRIMARY}}", colors.primary)
    .replaceAll("{{SECONDARY}}", colors.secondary)
    .replaceAll("{{ACCENT}}", colors.accent)
    .replaceAll("{{BG}}", colors.bg);

  // Strip any accidental outer <svg> wrapper
  replaced = replaced.replace(/^[\s\S]*?<svg[^>]*>/i, (match) => (match.includes("<svg") ? "" : match));
  replaced = replaced.replace(/<\/svg>[\s\S]*$/i, "");

  let sanitizedContent = replaced;

  if (typeof window !== "undefined" && typeof DOMParser !== "undefined") {
    try {
      const parser = new DOMParser();
      const wrapped = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${replaced}</svg>`;
      const parsed = parser.parseFromString(wrapped, "image/svg+xml");
      const parserError = parsed.querySelector("parsererror");
      if (parserError) {
        return "";
      }
      const root = parsed.documentElement;
      const cleanDoc = document.implementation.createDocument("http://www.w3.org/2000/svg", "svg", null);
      const outParts: string[] = [];
      for (const child of Array.from(root.children)) {
        const cleanChild = sanitizeNode(child, cleanDoc, strokeScale);
        if (cleanChild) {
          outParts.push(new XMLSerializer().serializeToString(cleanChild));
        }
      }
      sanitizedContent = outParts.join("");
    } catch {
      return "";
    }
  }

  const transformParts: string[] = [];
  if (flipX) {
    transformParts.push("translate(120, 0) scale(-1, 1)");
  }
  if (rotationDeg !== 0) {
    transformParts.push(`rotate(${rotationDeg} 60 60)`);
  }

  if (transformParts.length > 0) {
    return `<g transform="${transformParts.join(" ")}">${sanitizedContent}</g>`;
  }

  return sanitizedContent;
}

export function getPaddedViewBox(markPadding = 0): string {
  const pad = Math.max(-10, Math.min(36, Math.round(markPadding)));
  const size = 120 + pad * 2;
  return `${-pad} ${-pad} ${size} ${size}`;
}

export function formatBrandText(
  text: string,
  casing: "original" | "uppercase" | "lowercase"
): string {
  if (casing === "uppercase") return text.toUpperCase();
  if (casing === "lowercase") return text.toLowerCase();
  return text;
}

export function formatDateId(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

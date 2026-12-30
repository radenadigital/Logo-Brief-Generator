import { jsPDF } from "jspdf";
import {
  createDefaultMockupProfile,
  createDefaultPdfOptions,
  type BrandSystem,
  type MockupProfile,
  type PdfExportOptions,
  type PreviewSettings,
} from "../types/brand";
import {
  buildColoredSvgInner,
  formatBrandText,
  formatDateId,
  getContrastRatio,
  getPaddedViewBox,
  getPaletteRoles,
  getWcagGrade,
  hexToCmykString,
  hexToRgb,
  hexToRgbString,
  isLightColor,
} from "./colorMath";

function escapeXml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "brand-identity"
  );
}

export function generateStandaloneSvgMarkup(
  brand: BrandSystem,
  settings: PreviewSettings,
  variant: "color" | "mono-dark" | "mono-light" = "color",
  overrideBg?: string
): string {
  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const palette = getPaletteRoles(brand.colorPalette);

  const bgToken =
    overrideBg ??
    (variant === "mono-light"
      ? palette.neutralDark
      : settings.surface === "dark"
      ? palette.neutralDark
      : settings.surface === "primary"
      ? palette.primary
      : palette.neutralLight);

  const colors =
    variant === "mono-dark"
      ? {
          primary: palette.neutralDark,
          secondary: palette.neutralDark,
          accent: palette.neutralDark,
          bg: "#FFFFFF",
        }
      : variant === "mono-light"
      ? {
          primary: "#FFFFFF",
          secondary: "#FFFFFF",
          accent: "#E2E8F0",
          bg: bgToken,
        }
      : {
          primary: palette.primary,
          secondary: palette.secondary,
          accent: palette.accent,
          bg: bgToken,
        };

  const transforms = {
    rotationDeg: settings.rotationDeg,
    strokeScale: settings.strokeScale,
    flipX: settings.flipX,
  };

  const innerMark = buildColoredSvgInner(concept?.svgInnerMarkup ?? "", colors, transforms);
  const paddedBox = getPaddedViewBox(settings.markPadding);
  const textColor = variant === "mono-light" ? "#FFFFFF" : palette.neutralDark;
  const mutedColor = variant === "mono-light" ? "#CBD5E1" : "#475569";
  const displayName = escapeXml(formatBrandText(brand.brandName, settings.casing));
  const tagline = escapeXml(brand.tagline || "");
  const fontAttr = escapeXml(`${settings.fontFamily}, sans-serif`);
  const trackingPx = `${settings.letterSpacingEm}em`;

  if (settings.lockup === "mark") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${paddedBox}" width="512" height="512" role="img" aria-label="${displayName}">\n${innerMark}\n</svg>`;
  }

  if (settings.lockup === "wordmark") {
    const width = Math.max(360, brand.brandName.length * 34 + 80);
    const height = settings.showTagline && tagline ? 130 : 96;
    const textY = settings.showTagline && tagline ? 58 : 60;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${displayName}">
  <text x="${width / 2}" y="${textY}" text-anchor="middle" fill="${textColor}" font-family="${fontAttr}" font-size="38" font-weight="${settings.fontWeight}" letter-spacing="${trackingPx}">${displayName}</text>
  ${
    settings.showTagline && tagline
      ? `<text x="${width / 2}" y="94" text-anchor="middle" fill="${mutedColor}" font-family="Plus Jakarta Sans, sans-serif" font-size="13" letter-spacing="0.06em">${tagline}</text>`
      : ""
  }
</svg>`;
  }

  if (settings.lockup === "stacked") {
    const width = 420;
    const height = settings.showTagline && tagline ? 290 : 250;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${displayName}">
  <svg x="${(width - 120) / 2}" y="26" width="120" height="120" viewBox="${paddedBox}">
    ${innerMark}
  </svg>
  <text x="${width / 2}" y="198" text-anchor="middle" fill="${textColor}" font-family="${fontAttr}" font-size="32" font-weight="${settings.fontWeight}" letter-spacing="${trackingPx}">${displayName}</text>
  ${
    settings.showTagline && tagline
      ? `<text x="${width / 2}" y="232" text-anchor="middle" fill="${mutedColor}" font-family="Plus Jakarta Sans, sans-serif" font-size="13" letter-spacing="0.06em">${tagline}</text>`
      : ""
  }
</svg>`;
  }

  if (settings.lockup === "emblem") {
    const size = 280;
    const borderCol = variant === "mono-light" ? "#FFFFFF" : palette.primary;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${displayName}">
  <circle cx="140" cy="140" r="126" fill="none" stroke="${borderCol}" stroke-width="4" />
  <circle cx="140" cy="140" r="116" fill="none" stroke="${borderCol}" stroke-width="1.5" stroke-opacity="0.45" />
  <svg x="86" y="44" width="108" height="108" viewBox="${paddedBox}">
    ${innerMark}
  </svg>
  <text x="140" y="192" text-anchor="middle" fill="${textColor}" font-family="${fontAttr}" font-size="22" font-weight="${settings.fontWeight}" letter-spacing="${trackingPx}">${displayName}</text>
  ${
    settings.showTagline && tagline
      ? `<text x="140" y="216" text-anchor="middle" fill="${mutedColor}" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" letter-spacing="0.08em">${tagline.slice(0, 36)}</text>`
      : ""
  }
</svg>`;
  }

  const estTextWidth = Math.max(220, brand.brandName.length * 24 + 40);
  const width = 140 + settings.gapPx + estTextWidth + 40;
  const height = 140;
  const textX = 128 + settings.gapPx;
  const nameY = settings.showTagline && tagline ? 68 : 80;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${displayName}">
  <svg x="24" y="18" width="104" height="104" viewBox="${paddedBox}">
    ${innerMark}
  </svg>
  <text x="${textX}" y="${nameY}" fill="${textColor}" font-family="${fontAttr}" font-size="32" font-weight="${settings.fontWeight}" letter-spacing="${trackingPx}">${displayName}</text>
  ${
    settings.showTagline && tagline
      ? `<text x="${textX}" y="96" fill="${mutedColor}" font-family="Plus Jakarta Sans, sans-serif" font-size="13" letter-spacing="0.04em">${tagline}</text>`
      : ""
  }
</svg>`;
}

function generateMarkOnlySvg(
  brand: BrandSystem,
  settings: PreviewSettings,
  variant: "color" | "mono-dark" | "mono-light",
  bgColor: string
): string {
  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const palette = getPaletteRoles(brand.colorPalette);
  const colors =
    variant === "mono-dark"
      ? {
          primary: palette.neutralDark,
          secondary: palette.neutralDark,
          accent: palette.neutralDark,
          bg: bgColor,
        }
      : variant === "mono-light"
      ? {
          primary: "#FFFFFF",
          secondary: "#FFFFFF",
          accent: "#E2E8F0",
          bg: bgColor,
        }
      : {
          primary: palette.primary,
          secondary: palette.secondary,
          accent: palette.accent,
          bg: bgColor,
        };
  const innerMark = buildColoredSvgInner(concept?.svgInnerMarkup ?? "", colors, {
    rotationDeg: settings.rotationDeg,
    strokeScale: settings.strokeScale,
    flipX: settings.flipX,
  });
  const paddedBox = getPaddedViewBox(settings.markPadding);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${paddedBox}" width="512" height="512">${innerMark}</svg>`;
}

async function rasterizeSvgToPng(
  svgString: string,
  width: number,
  height: number,
  bgColor?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error("Canvas context unavailable"));
          return;
        }
        if (bgColor) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, width, height);
        }
        const ratio = Math.min(width / img.naturalWidth, height / img.naturalHeight);
        const drawW = img.naturalWidth * ratio;
        const drawH = img.naturalHeight * ratio;
        ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to rasterize SVG"));
    };
    img.src = url;
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvgLogo(brand: BrandSystem, settings: PreviewSettings) {
  const variant = settings.monochrome
    ? settings.surface === "dark" || settings.surface === "primary"
      ? "mono-light"
      : "mono-dark"
    : "color";
  const svg = generateStandaloneSvgMarkup(brand, settings, variant);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  triggerDownload(blob, `${slugify(brand.brandName)}-logo.svg`);
}

export async function downloadPngLogo(brand: BrandSystem, settings: PreviewSettings) {
  const variant = settings.monochrome
    ? settings.surface === "dark" || settings.surface === "primary"
      ? "mono-light"
      : "mono-dark"
    : "color";
  const svg = generateStandaloneSvgMarkup(brand, settings, variant);
  const width = settings.lockup === "horizontal" ? 1600 : settings.lockup === "wordmark" ? 1400 : 1024;
  const height = settings.lockup === "horizontal" ? 560 : settings.lockup === "wordmark" ? 480 : 1024;
  const bg =
    settings.surface === "checker"
      ? undefined
      : settings.surface === "dark"
      ? getPaletteRoles(brand.colorPalette).neutralDark
      : settings.surface === "primary"
      ? getPaletteRoles(brand.colorPalette).primary
      : undefined;
  const dataUrl = await rasterizeSvgToPng(svg, width, height, bg);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerDownload(blob, `${slugify(brand.brandName)}-logo.png`);
}

export async function downloadSocialAvatarPng(
  brand: BrandSystem,
  settings: PreviewSettings
) {
  const palette = getPaletteRoles(brand.colorPalette);
  const variant = isLightColor(palette.primary) ? "mono-dark" : "mono-light";
  const markSvg = generateMarkOnlySvg(brand, settings, variant, palette.primary);
  const paddedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">
    <rect width="1080" height="1080" fill="${palette.primary}" />
    <image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(markSvg)}" x="240" y="240" width="600" height="600" />
  </svg>`;
  const dataUrl = await rasterizeSvgToPng(paddedSvg, 1080, 1080, palette.primary);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerDownload(blob, `${slugify(brand.brandName)}-avatar-1080.png`);
}

export async function downloadSocialBannerPng(
  brand: BrandSystem,
  settings: PreviewSettings,
  profile: MockupProfile
) {
  const palette = getPaletteRoles(brand.colorPalette);
  const onDark = !isLightColor(palette.neutralDark);
  const markSvg = generateMarkOnlySvg(
    brand,
    settings,
    onDark ? "mono-light" : "mono-dark",
    palette.neutralDark
  );
  const displayName = escapeXml(formatBrandText(brand.brandName, settings.casing));
  const tagline = escapeXml(brand.tagline || "");
  const handle = escapeXml(profile.socialHandle || "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 500" width="1500" height="500">
    <rect width="1500" height="500" fill="${palette.neutralDark}" />
    <rect width="1500" height="16" fill="${palette.primary}" />
    <circle cx="1320" cy="250" r="210" fill="${palette.primary}" fill-opacity="0.16" />
    <image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(markSvg)}" x="110" y="150" width="200" height="200" />
    <text x="355" y="245" fill="#FFFFFF" font-family="${escapeXml(settings.fontFamily)}, sans-serif" font-size="68" font-weight="${settings.fontWeight}" letter-spacing="${settings.letterSpacingEm}em">${displayName}</text>
    <text x="355" y="305" fill="#CBD5E1" font-family="Plus Jakarta Sans, sans-serif" font-size="26">${tagline}</text>
    <text x="355" y="352" fill="${palette.accent}" font-family="JetBrains Mono, monospace" font-size="20">${handle}</text>
  </svg>`;
  const dataUrl = await rasterizeSvgToPng(svg, 1500, 500, palette.neutralDark);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerDownload(blob, `${slugify(brand.brandName)}-banner-1500x500.png`);
}

export function downloadBrandJson(brand: BrandSystem) {
  const json = JSON.stringify(brand, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  triggerDownload(blob, `${slugify(brand.brandName)}-brand-brief.json`);
}

export function countSelectedPdfPages(options: PdfExportOptions): number {
  let count = 0;
  if (options.sections.cover) count += 1;
  if (options.sections.philosophy) count += 1;
  if (options.sections.colors || options.sections.typography) count += 1;
  if (options.sections.brief) count += 1;
  if (options.sections.socialKit) count += 1;
  return Math.max(1, count);
}

export async function exportBrandBookPdf(
  brand: BrandSystem,
  settings: PreviewSettings,
  customOptions?: PdfExportOptions,
  customProfile?: MockupProfile
): Promise<void> {
  const options = customOptions ?? brand.pdfOptions ?? createDefaultPdfOptions(brand.brandName);
  const profile = customProfile ?? brand.mockupProfile ?? createDefaultMockupProfile(brand);

  const selectedKeys = [
    options.sections.cover ? "cover" : null,
    options.sections.philosophy ? "philosophy" : null,
    options.sections.colors || options.sections.typography ? "style" : null,
    options.sections.brief ? "brief" : null,
    options.sections.socialKit ? "social" : null,
  ].filter(Boolean) as string[];

  if (selectedKeys.length === 0) {
    selectedKeys.push("cover");
  }

  const totalPages = selectedKeys.length;
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = 210;
  const pageH = 297;
  const margin = 18;
  const contentW = pageW - margin * 2;
  const isEn = brand.language === "en";
  const palette = getPaletteRoles(brand.colorPalette);
  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const primaryRgb = hexToRgb(palette.primary);
  const secondaryRgb = hexToRgb(palette.secondary);
  const accentRgb = hexToRgb(palette.accent);
  const darkRgb = hexToRgb(palette.neutralDark);
  const displayName = formatBrandText(brand.brandName, settings.casing);
  const clientLabel = options.clientName.trim() || displayName;
  const agencyLabel = options.agencyName.trim() || "Bentuk Studio";
  const versionLabel = options.versionLabel.trim() || "v1.0";

  const markColorPng = await rasterizeSvgToPng(
    generateMarkOnlySvg(brand, settings, "color", "#FFFFFF"),
    600,
    600
  );
  const markLightOnDarkPng = await rasterizeSvgToPng(
    generateMarkOnlySvg(brand, settings, "mono-light", palette.neutralDark),
    600,
    600,
    palette.neutralDark
  );
  const markLightOnPrimaryPng = await rasterizeSvgToPng(
    generateMarkOnlySvg(brand, settings, "mono-light", palette.primary),
    600,
    600,
    palette.primary
  );
  const markMonoPng = await rasterizeSvgToPng(
    generateMarkOnlySvg(brand, settings, "mono-dark", "#F8FAFC"),
    600,
    600
  );

  const drawPageHeader = (pageIdx: number, sectionTitle: string) => {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, 15, pageW - margin, 15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(clientLabel.toUpperCase(), margin, 12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(sectionTitle, pageW - margin, 12, { align: "right" });

    doc.line(margin, pageH - 14, pageW - margin, pageH - 14);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`${agencyLabel} · ${versionLabel}`, margin, pageH - 9);
    doc.text(`${String(pageIdx).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")}`, pageW - margin, pageH - 9, {
      align: "right",
    });
  };

  selectedKeys.forEach((key, idx) => {
    if (idx > 0) doc.addPage();
    const pageNum = idx + 1;

    // ==================== COVER ====================
    if (key === "cover") {
      const isDarkCover = options.coverStyle === "dark";
      const isBrandCover = options.coverStyle === "brand";

      if (isDarkCover) {
        doc.setFillColor(darkRgb.r, darkRgb.g, darkRgb.b);
        doc.rect(0, 0, pageW, pageH, "F");
        doc.setFillColor(accentRgb.r, accentRgb.g, accentRgb.b);
        doc.rect(0, 0, pageW, 6, "F");
      } else if (isBrandCover) {
        doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.rect(0, 0, pageW, pageH, "F");
      } else {
        doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.rect(0, 0, pageW, 6, "F");
      }

      const fgMain = isDarkCover || isBrandCover ? [255, 255, 255] : [15, 23, 42];
      const fgMuted = isDarkCover || isBrandCover ? [226, 232, 240] : [71, 85, 105];
      const fgSubtle = isDarkCover || isBrandCover ? [203, 213, 225] : [100, 116, 139];

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(fgSubtle[0], fgSubtle[1], fgSubtle[2]);
      doc.text(
        `${isEn ? "BRAND IDENTITY MANUAL" : "MANUAL IDENTITAS BRAND"}  ·  ${versionLabel}  ·  ${formatDateId(brand.createdAt)}`,
        margin,
        22
      );
      doc.text(agencyLabel, pageW - margin, 22, { align: "right" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(34);
      doc.setTextColor(fgMain[0], fgMain[1], fgMain[2]);
      const titleLines = doc.splitTextToSize(displayName, contentW);
      doc.text(titleLines, margin, 42);

      let cursorY = 42 + titleLines.length * 12;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(13);
      doc.setTextColor(fgMuted[0], fgMuted[1], fgMuted[2]);
      doc.text(brand.tagline || "", margin, cursorY);
      cursorY += 12;

      // Hero Logo Stage
      if (isDarkCover || isBrandCover) {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin, cursorY, contentW, 92, 3, 3, "F");
      } else {
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.35);
        doc.roundedRect(margin, cursorY, contentW, 92, 3, 3, "FD");
      }

      doc.setDrawColor(226, 232, 240);
      doc.setLineDashPattern([1.5, 1.5], 0);
      doc.line(pageW / 2, cursorY + 8, pageW / 2, cursorY + 84);
      doc.line(margin + 12, cursorY + 46, pageW - margin - 12, cursorY + 46);
      doc.setLineDashPattern([], 0);

      doc.addImage(markColorPng, "PNG", pageW / 2 - 28, cursorY + 11, 56, 56);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(darkRgb.r, darkRgb.g, darkRgb.b);
      doc.text(displayName, pageW / 2, cursorY + 79, { align: "center" });

      cursorY += 102;

      // 3 Variant Tiles
      const tileGap = 6;
      const tileW = (contentW - tileGap * 2) / 3;
      const tileH = 44;

      doc.setFillColor(darkRgb.r, darkRgb.g, darkRgb.b);
      doc.setDrawColor(255, 255, 255);
      doc.roundedRect(margin, cursorY, tileW, tileH, 2.5, 2.5, isDarkCover ? "FD" : "F");
      doc.addImage(markLightOnDarkPng, "PNG", margin + tileW / 2 - 12, cursorY + 6, 24, 24);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(226, 232, 240);
      doc.text(isEn ? "DARK SURFACE" : "LATAR GELAP", margin + tileW / 2, cursorY + 37, { align: "center" });

      const t2x = margin + tileW + tileGap;
      doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.roundedRect(t2x, cursorY, tileW, tileH, 2.5, 2.5, isBrandCover ? "FD" : "F");
      doc.addImage(markLightOnPrimaryPng, "PNG", t2x + tileW / 2 - 12, cursorY + 6, 24, 24);
      doc.setTextColor(255, 255, 255);
      doc.text(isEn ? "PRIMARY BRAND" : "WARNA UTAMA", t2x + tileW / 2, cursorY + 37, { align: "center" });

      const t3x = margin + (tileW + tileGap) * 2;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(t3x, cursorY, tileW, tileH, 2.5, 2.5, "FD");
      doc.addImage(markMonoPng, "PNG", t3x + tileW / 2 - 12, cursorY + 6, 24, 24);
      doc.setTextColor(51, 65, 85);
      doc.text(isEn ? "MONOCHROME" : "MONOKROM", t3x + tileW / 2, cursorY + 37, { align: "center" });

      cursorY += tileH + 14;

      doc.setDrawColor(isDarkCover || isBrandCover ? 255 : 226, isDarkCover || isBrandCover ? 255 : 232, isDarkCover || isBrandCover ? 255 : 240);
      doc.line(margin, cursorY, pageW - margin, cursorY);
      cursorY += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(fgSubtle[0], fgSubtle[1], fgSubtle[2]);
      doc.text(isEn ? "CLIENT & POSITIONING" : "KLIEN & POSISIONING", margin, cursorY);
      cursorY += 6;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12.5);
      doc.setTextColor(fgMain[0], fgMain[1], fgMain[2]);
      doc.text(`${clientLabel} — ${concept.title}`, margin, cursorY);
      cursorY += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(fgMuted[0], fgMuted[1], fgMuted[2]);
      const posLines = doc.splitTextToSize(brand.positioningStatement, contentW);
      doc.text(posLines, margin, cursorY);
      cursorY += posLines.length * 4.8 + 8;

      const metaItems = [
        { label: isEn ? "PREPARED BY" : "DISUSUN OLEH", value: agencyLabel },
        { label: isEn ? "TYPOGRAPHY" : "TIPOGRAFI", value: `${settings.fontFamily} / ${brand.typography.bodyFont}` },
        { label: isEn ? "VECTOR SPEC" : "SPESIFIKASI VEKTOR", value: `Rot ${settings.rotationDeg}° · Stroke ${Math.round(settings.strokeScale * 100)}%` },
      ];
      metaItems.forEach((m, i) => {
        const mx = margin + i * (contentW / 3);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(fgSubtle[0], fgSubtle[1], fgSubtle[2]);
        doc.text(m.label, mx, cursorY);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(fgMain[0], fgMain[1], fgMain[2]);
        doc.text(doc.splitTextToSize(m.value, contentW / 3 - 4), mx, cursorY + 4.5);
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(fgSubtle[0], fgSubtle[1], fgSubtle[2]);
      doc.text(`${brand.industry} · ${brand.brandArchetype}`, margin, pageH - 9);
      doc.text(`01 / ${String(totalPages).padStart(2, "0")}`, pageW - margin, pageH - 9, {
        align: "right",
      });
    }

    // ==================== PHILOSOPHY ====================
    if (key === "philosophy") {
      drawPageHeader(pageNum, isEn ? "Logo Philosophy & Anatomy" : "Filosofi & Anatomi Logo");
      let cursorY = 28;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      const phHeadLines = doc.splitTextToSize(brand.philosophy.headline, contentW);
      doc.text(phHeadLines, margin, cursorY);
      cursorY += phHeadLines.length * 7.5 + 4;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const narLines = doc.splitTextToSize(brand.philosophy.narrative, contentW);
      doc.text(narLines, margin, cursorY);
      cursorY += narLines.length * 5 + 6;

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, cursorY, contentW, 20, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.text(isEn ? "EMOTIONAL CORE" : "INTI EMOSIONAL MEREK", margin + 5, cursorY + 7);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(doc.splitTextToSize(brand.philosophy.emotionalCore, contentW - 10), margin + 5, cursorY + 13);
      cursorY += 30;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Symbolic Element Breakdown" : "Bedah Makna Elemen Visual", margin, cursorY);
      cursorY += 5;

      brand.philosophy.symbolBreakdown.forEach((item, i) => {
        const meaningLines = doc.splitTextToSize(item.meaning, contentW - 56);
        const roleLines = doc.splitTextToSize(item.visualRole, contentW - 56);
        const rowH = Math.max(16, (meaningLines.length + roleLines.length) * 4.5 + 7);
        if (cursorY + rowH > pageH - 68) return;

        doc.setDrawColor(226, 232, 240);
        doc.line(margin, cursorY, pageW - margin, cursorY);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(`0${i + 1}. ${item.element}`, margin, cursorY + 6, { maxWidth: 48 });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        doc.text(meaningLines, margin + 54, cursorY + 6);
        doc.setFontSize(8.2);
        doc.setTextColor(100, 116, 139);
        doc.text(roleLines, margin + 54, cursorY + 6 + meaningLines.length * 4.5 + 1.5);
        cursorY += rowH;
      });
      doc.line(margin, cursorY, pageW - margin, cursorY);
      cursorY += 12;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Clear Space & Minimum Size" : "Area Aman (Clear Space) & Ukuran Minimum", margin, cursorY);
      cursorY += 6;

      const diagH = 52;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, cursorY, 92, diagH, 2, 2, "FD");
      const bx = margin + 16;
      const by = cursorY + 7;
      const bw = 60;
      const bh = 38;
      doc.setDrawColor(accentRgb.r, accentRgb.g, accentRgb.b);
      doc.setLineDashPattern([1.2, 1.2], 0);
      doc.rect(bx, by, bw, bh);
      doc.rect(bx + 10, by + 6, bw - 20, bh - 12);
      doc.setLineDashPattern([], 0);
      doc.addImage(markColorPng, "PNG", bx + 18, by + 7, 24, 24);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(accentRgb.r, accentRgb.g, accentRgb.b);
      doc.text("1x", bx + 4, by + 20);
      doc.text("1x", bx + bw - 8, by + 20);

      const specX = margin + 98;
      const specW = contentW - 98;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Clear Space Rule" : "Aturan Area Aman", specX, cursorY + 8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      const csLines = doc.splitTextToSize(brand.designerBrief.clearSpaceRule, specW);
      doc.text(csLines, specX, cursorY + 13);

      const minY = cursorY + 13 + csLines.length * 4.2 + 4;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Minimum Print:" : "Minimum Cetak:", specX, minY);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(71, 85, 105);
      doc.text(brand.designerBrief.minimumSizePrint, specX, minY + 4.5, { maxWidth: specW });

      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Minimum Digital:" : "Minimum Digital:", specX, minY + 12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(71, 85, 105);
      doc.text(brand.designerBrief.minimumSizeDigital, specX, minY + 16.5, { maxWidth: specW });
    }

    // ==================== COLORS & TYPOGRAPHY ====================
    if (key === "style") {
      drawPageHeader(
        pageNum,
        isEn ? "Color System & Typography" : "Sistem Warna & Tipografi"
      );
      let cursorY = 28;

      if (options.sections.colors) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.setTextColor(15, 23, 42);
        doc.text(isEn ? "Brand Color Architecture" : "Arsitektur Palet Warna", margin, cursorY);
        cursorY += 8;

        const totalPct = brand.colorPalette.reduce((sum, c) => sum + (c.usagePercent || 0), 0) || 100;
        let barX = margin;
        brand.colorPalette.forEach((swatch) => {
          const rgb = hexToRgb(swatch.hex);
          const segW = ((swatch.usagePercent || 20) / totalPct) * contentW;
          doc.setFillColor(rgb.r, rgb.g, rgb.b);
          doc.rect(barX, cursorY, segW, 8, "F");
          barX += segW;
        });
        cursorY += 14;

        brand.colorPalette.forEach((swatch) => {
          const rgb = hexToRgb(swatch.hex);
          const cmykStr = hexToCmykString(swatch.hex);
          const rgbStr = hexToRgbString(swatch.hex);
          const contrastWhite = getContrastRatio(swatch.hex, "#FFFFFF");
          const contrastDark = getContrastRatio(swatch.hex, "#0F172A");
          const bestLabel =
            contrastWhite >= contrastDark
              ? `${contrastWhite}:1 vs #FFF (${getWcagGrade(contrastWhite)})`
              : `${contrastDark}:1 vs #0F172A (${getWcagGrade(contrastDark)})`;

          doc.setDrawColor(226, 232, 240);
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(margin, cursorY, contentW, 24, 2, 2, "FD");
          doc.setFillColor(rgb.r, rgb.g, rgb.b);
          doc.setDrawColor(203, 213, 225);
          doc.roundedRect(margin + 3, cursorY + 3, 22, 18, 1.5, 1.5, "FD");

          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.setTextColor(15, 23, 42);
          doc.text(`${swatch.name} (${swatch.role})`, margin + 30, cursorY + 8);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7.8);
          doc.setTextColor(71, 85, 105);
          doc.text(
            doc.splitTextToSize(`${swatch.psychology} — ${swatch.usageGuide}`, contentW - 88).slice(0, 2),
            margin + 30,
            cursorY + 13
          );

          doc.setFont("courier", "bold");
          doc.setFontSize(8.5);
          doc.setTextColor(15, 23, 42);
          doc.text(swatch.hex.toUpperCase(), pageW - margin - 4, cursorY + 7.5, { align: "right" });
          doc.setFont("courier", "normal");
          doc.setFontSize(7);
          doc.setTextColor(71, 85, 105);
          doc.text(`RGB ${rgbStr}`, pageW - margin - 4, cursorY + 11.8, { align: "right" });
          doc.text(`CMYK ${cmykStr}`, pageW - margin - 4, cursorY + 15.8, { align: "right" });
          doc.text(`${swatch.usagePercent}% · ${bestLabel}`, pageW - margin - 4, cursorY + 20, { align: "right" });
          cursorY += 28;
        });
        cursorY += 6;
      }

      if (options.sections.typography) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(15, 23, 42);
        doc.text(isEn ? "Typography Pairing" : "Sistem Tipografi", margin, cursorY);
        cursorY += 7;

        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(margin, cursorY, contentW, 56, 2.5, 2.5, "FD");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b);
        doc.text(isEn ? "DISPLAY & WORDMARK FONT" : "HURUF DISPLAY & WORDMARK", margin + 6, cursorY + 8);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42);
        doc.text(settings.fontFamily, margin + 6, cursorY + 18);
        doc.setFont("courier", "normal");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `Weight ${settings.fontWeight} · Tracking ${settings.letterSpacingEm}em · Casing ${settings.casing}`,
          margin + 6,
          cursorY + 24
        );
        doc.setDrawColor(226, 232, 240);
        doc.line(margin + 6, cursorY + 29, pageW - margin - 6, cursorY + 29);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b);
        doc.text(isEn ? "BODY & INTERFACE FONT" : "HURUF PARAGRAF & ANTARMUKA", margin + 6, cursorY + 36);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        doc.text(brand.typography.bodyFont, margin + 6, cursorY + 43);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(
          "Aa Bb Cc Dd Ee Ff Gg 0123456789 — Presisi, keterbacaan, dan karakter konsisten.",
          margin + 6,
          cursorY + 50
        );

        cursorY += 63;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        const rLines = doc.splitTextToSize(brand.typography.rationale, contentW);
        doc.text(rLines, margin, cursorY);
        cursorY += rLines.length * 4.5 + 4;
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(doc.splitTextToSize(brand.typography.hierarchyNote, contentW), margin, cursorY);
      }
    }

    // ==================== DESIGNER BRIEF ====================
    if (key === "brief") {
      drawPageHeader(pageNum, isEn ? "Designer Brief & Deliverables" : "Brief Desainer & Deliverable");
      let cursorY = 28;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Creative Brief for Designers" : "Brief Kerja untuk Desainer", margin, cursorY);
      cursorY += 8;

      const briefBlocks = [
        { label: isEn ? "Project Objective" : "Tujuan Proyek", text: brand.designerBrief.projectObjective },
        { label: isEn ? "Target Audience" : "Target Audiens", text: brand.designerBrief.targetAudience },
        { label: isEn ? "Visual Direction" : "Arah Visual", text: brand.designerBrief.visualDirection },
        { label: isEn ? "Grid & Proportion" : "Grid & Proporsi", text: brand.designerBrief.gridAndProportion },
      ];

      briefBlocks.forEach((blk) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
        doc.text(blk.label.toUpperCase(), margin, cursorY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.2);
        doc.setTextColor(51, 65, 85);
        const lines = doc.splitTextToSize(blk.text, contentW);
        doc.text(lines, margin, cursorY + 4.5);
        cursorY += lines.length * 4.4 + 7;
      });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.text(isEn ? "TONE OF VOICE" : "KARAKTER SUARA (TONE OF VOICE)", margin, cursorY);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      doc.setTextColor(15, 23, 42);
      doc.text(brand.designerBrief.toneOfVoice.join("   ·   "), margin, cursorY + 4.5);
      cursorY += 12;

      const colW = (contentW - 8) / 2;
      const doStartY = cursorY;

      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(187, 247, 208);
      doc.roundedRect(margin, doStartY, colW, 56, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(22, 101, 52);
      doc.text(isEn ? "DO · RECOMMENDED" : "DO · DIANJURKAN", margin + 4, doStartY + 7);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(20, 83, 45);
      let dy = doStartY + 13;
      brand.designerBrief.dos.slice(0, 4).forEach((d) => {
        const ls = doc.splitTextToSize(`+ ${d}`, colW - 8);
        doc.text(ls, margin + 4, dy);
        dy += ls.length * 3.8 + 2;
      });

      const dontX = margin + colW + 8;
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(254, 202, 202);
      doc.roundedRect(dontX, doStartY, colW, 56, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(153, 27, 27);
      doc.text(isEn ? "DON'T · AVOID" : "DON'T · DIHINDARI", dontX + 4, doStartY + 7);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(127, 29, 29);
      let dny = doStartY + 13;
      brand.designerBrief.donts.slice(0, 4).forEach((d) => {
        const ls = doc.splitTextToSize(`× ${d}`, colW - 8);
        doc.text(ls, dontX + 4, dny);
        dny += ls.length * 3.8 + 2;
      });

      cursorY = doStartY + 64;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Deliverables Checklist" : "Daftar Deliverable & Format File", margin, cursorY);
      cursorY += 5;

      doc.setFillColor(241, 245, 249);
      doc.rect(margin, cursorY, contentW, 7, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(isEn ? "CATEGORY" : "KATEGORI", margin + 3, cursorY + 4.8);
      doc.text(isEn ? "SCOPE" : "CAKUPAN", margin + 45, cursorY + 4.8);
      doc.text("FORMAT", pageW - margin - 3, cursorY + 4.8, { align: "right" });
      cursorY += 7;

      brand.designerBrief.deliverables.forEach((deliv) => {
        const itemLines = doc.splitTextToSize(deliv.items, contentW - 88);
        const rh = Math.max(10, itemLines.length * 4 + 5);
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, cursorY + rh, pageW - margin, cursorY + rh);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.2);
        doc.setTextColor(15, 23, 42);
        doc.text(deliv.category, margin + 3, cursorY + 5.5, { maxWidth: 40 });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(itemLines, margin + 45, cursorY + 5.5);
        doc.setFont("courier", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b);
        doc.text(deliv.format, pageW - margin - 3, cursorY + 5.5, { align: "right", maxWidth: 38 });
        cursorY += rh;
      });

      cursorY += 7;
      if (cursorY < pageH - 28) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text(isEn ? "Production & Handoff Notes" : "Catatan Produksi & Handoff", margin, cursorY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(doc.splitTextToSize(brand.designerBrief.productionNotes, contentW), margin, cursorY + 4.5);
      }
    }

    // ==================== CONTACT & SOCIAL KIT ====================
    if (key === "social") {
      drawPageHeader(pageNum, isEn ? "Stationery & Social Kit" : "Kontak & Social Media Kit");
      let cursorY = 28;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text(
        isEn ? "Business Card & Social Presence" : "Aplikasi Kartu Nama & Social Kit",
        margin,
        cursorY
      );
      cursorY += 10;

      // Business Card Pair in PDF
      const cardW = (contentW - 8) / 2;
      const cardH = 54;
      doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.roundedRect(margin, cursorY, cardW, cardH, 3, 3, "F");
      doc.addImage(markLightOnPrimaryPng, "PNG", margin + cardW / 2 - 12, cursorY + 11, 24, 24);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(255, 255, 255);
      doc.text(displayName, margin + cardW / 2, cursorY + 44, { align: "center" });

      const c2x = margin + cardW + 8;
      doc.setFillColor(252, 251, 248);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(c2x, cursorY, cardW, cardH, 3, 3, "FD");
      doc.addImage(markColorPng, "PNG", c2x + 6, cursorY + 6, 12, 12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(profile.contactName, c2x + 6, cursorY + 28);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(profile.contactRole, c2x + 6, cursorY + 33);
      doc.setFont("courier", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(profile.contactEmail, c2x + 6, cursorY + 41);
      doc.text(`${profile.contactPhone} · ${profile.contactWebsite}`, c2x + 6, cursorY + 46);
      cursorY += cardH + 16;

      // Social Banner Mockup in PDF
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text("Social Media Header Banner (1500 × 500 px)", margin, cursorY);
      cursorY += 5;

      doc.setFillColor(darkRgb.r, darkRgb.g, darkRgb.b);
      doc.roundedRect(margin, cursorY, contentW, 56, 3, 3, "F");
      doc.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.rect(margin, cursorY, contentW, 4, "F");
      doc.addImage(markLightOnDarkPng, "PNG", margin + 12, cursorY + 16, 26, 26);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255);
      doc.text(displayName, margin + 45, cursorY + 26);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(203, 213, 225);
      doc.text(brand.tagline || "", margin + 45, cursorY + 33);
      doc.setFont("courier", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(accentRgb.r, accentRgb.g, accentRgb.b);
      doc.text(profile.socialHandle, margin + 45, cursorY + 40);
      cursorY += 68;

      // Contact & Social Details Table
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(isEn ? "Approved Brand Contact Metadata" : "Metadata Kontak Resmi", margin, cursorY);
      cursorY += 5;
      const rows = [
        [isEn ? "Contact Person" : "Nama Kontak", `${profile.contactName} — ${profile.contactRole}`],
        ["Email", profile.contactEmail],
        [isEn ? "Phone" : "Telepon", profile.contactPhone],
        ["Website", profile.contactWebsite],
        [isEn ? "Location" : "Lokasi", profile.contactCity],
        [isEn ? "Social Handle" : "Akun Media Sosial", profile.socialHandle],
        ["Bio", profile.socialBio],
      ];
      rows.forEach(([label, value]) => {
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, cursorY, pageW - margin, cursorY);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(label, margin, cursorY + 6);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(value, margin + 48, cursorY + 6, { maxWidth: contentW - 48 });
        cursorY += 10;
      });
      doc.line(margin, cursorY, pageW - margin, cursorY);

      cursorY += 14;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      doc.text(
        isEn ? `Prepared by ${agencyLabel} for ${clientLabel} (${versionLabel})` : `Disiapkan oleh ${agencyLabel} untuk ${clientLabel} (${versionLabel})`,
        margin,
        cursorY
      );
    }
  });

  doc.save(`${slugify(clientLabel)}-brand-book-${slugify(versionLabel)}.pdf`);
}

import { useMemo } from "react";
import type { BrandSystem, LockupMode, PreviewSettings } from "../types/brand";
import {
  buildColoredSvgInner,
  formatBrandText,
  getPaddedViewBox,
  getPaletteRoles,
  type SvgTransformOptions,
} from "../utils/colorMath";

interface LogoMarkProps {
  rawMarkup: string;
  brand: BrandSystem;
  size?: number;
  variant?: "color" | "mono-dark" | "mono-light";
  bgOverride?: string;
  transforms?: SvgTransformOptions;
  className?: string;
}

export function LogoMark({
  rawMarkup,
  brand,
  size = 96,
  variant = "color",
  bgOverride,
  transforms,
  className = "",
}: LogoMarkProps) {
  const palette = getPaletteRoles(brand.colorPalette);
  const rotationDeg = transforms?.rotationDeg ?? 0;
  const strokeScale = transforms?.strokeScale ?? 1;
  const markPadding = transforms?.markPadding ?? 0;
  const flipX = Boolean(transforms?.flipX);

  const sanitizedInner = useMemo(() => {
    const bg =
      bgOverride ??
      (variant === "mono-light" ? palette.neutralDark : "#FFFFFF");
    const colors =
      variant === "mono-dark"
        ? {
            primary: palette.neutralDark,
            secondary: palette.neutralDark,
            accent: palette.neutralDark,
            bg,
          }
        : variant === "mono-light"
        ? {
            primary: "#FFFFFF",
            secondary: "#FFFFFF",
            accent: "#E2E8F0",
            bg,
          }
        : {
            primary: palette.primary,
            secondary: palette.secondary,
            accent: palette.accent,
            bg,
          };
    return buildColoredSvgInner(rawMarkup, colors, {
      rotationDeg,
      strokeScale,
      flipX,
    });
  }, [
    rawMarkup,
    palette.primary,
    palette.secondary,
    palette.accent,
    palette.neutralDark,
    variant,
    bgOverride,
    rotationDeg,
    strokeScale,
    flipX,
  ]);

  const viewBox = getPaddedViewBox(markPadding);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      aria-label={`Simbol logo ${brand.brandName}`}
      dangerouslySetInnerHTML={{ __html: sanitizedInner }}
    />
  );
}

interface LogoLockupProps {
  brand: BrandSystem;
  settings: PreviewSettings;
  variant?: "color" | "mono-dark" | "mono-light";
  lockupOverride?: LockupMode;
  bgOverride?: string;
  scaleFactor?: number;
}

export function LogoLockup({
  brand,
  settings,
  variant = "color",
  lockupOverride,
  bgOverride,
  scaleFactor = 1,
}: LogoLockupProps) {
  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const palette = getPaletteRoles(brand.colorPalette);
  const lockup = lockupOverride ?? settings.lockup;
  const displayName = formatBrandText(brand.brandName, settings.casing);
  const textColor =
    variant === "mono-light" ? "#FFFFFF" : palette.neutralDark;
  const taglineColor =
    variant === "mono-light" ? "rgba(255,255,255,0.72)" : "#475569";
  const borderColor =
    variant === "mono-light" ? "rgba(255,255,255,0.85)" : palette.primary;

  const iconSize = Math.round(76 * settings.iconScale * scaleFactor);
  const titlePx = Math.round(30 * scaleFactor);
  const taglinePx = Math.round(12 * scaleFactor);
  const gapPx = Math.round(settings.gapPx * scaleFactor);

  const transforms: SvgTransformOptions = {
    rotationDeg: settings.rotationDeg,
    strokeScale: settings.strokeScale,
    markPadding: settings.markPadding,
    flipX: settings.flipX,
  };

  const fontStyle: React.CSSProperties = {
    fontFamily: `"${settings.fontFamily}", sans-serif`,
    fontWeight: settings.fontWeight,
    letterSpacing: `${settings.letterSpacingEm}em`,
    color: textColor,
    lineHeight: 1.08,
  };

  if (lockup === "mark") {
    return (
      <LogoMark
        rawMarkup={concept?.svgInnerMarkup ?? ""}
        brand={brand}
        size={Math.round(124 * settings.iconScale * scaleFactor)}
        variant={variant}
        bgOverride={bgOverride}
        transforms={transforms}
      />
    );
  }

  if (lockup === "wordmark") {
    return (
      <div className="flex flex-col items-center text-center">
        <span style={{ ...fontStyle, fontSize: `${Math.round(titlePx * 1.25)}px` }}>
          {displayName}
        </span>
        {settings.showTagline && brand.tagline && (
          <span
            className="mt-2 tracking-wider"
            style={{
              fontFamily: `"${brand.typography.bodyFont}", sans-serif`,
              fontSize: `${taglinePx}px`,
              color: taglineColor,
            }}
          >
            {brand.tagline}
          </span>
        )}
      </div>
    );
  }

  if (lockup === "stacked") {
    return (
      <div className="flex flex-col items-center text-center" style={{ gap: `${Math.max(10, gapPx * 0.75)}px` }}>
        <LogoMark
          rawMarkup={concept?.svgInnerMarkup ?? ""}
          brand={brand}
          size={Math.round(iconSize * 1.15)}
          variant={variant}
          bgOverride={bgOverride}
          transforms={transforms}
        />
        <div className="flex flex-col items-center">
          <span style={{ ...fontStyle, fontSize: `${titlePx}px` }}>
            {displayName}
          </span>
          {settings.showTagline && brand.tagline && (
            <span
              className="mt-1.5 tracking-wide"
              style={{
                fontFamily: `"${brand.typography.bodyFont}", sans-serif`,
                fontSize: `${taglinePx}px`,
                color: taglineColor,
              }}
            >
              {brand.tagline}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (lockup === "emblem") {
    const diameter = Math.round(230 * scaleFactor);
    return (
      <div
        className="relative flex flex-col items-center justify-center rounded-full text-center px-6"
        style={{
          width: `${diameter}px`,
          height: `${diameter}px`,
          border: `3px solid ${borderColor}`,
          boxShadow: `inset 0 0 0 7px transparent, inset 0 0 0 8.5px ${
            variant === "mono-light" ? "rgba(255,255,255,0.35)" : "rgba(15,23,42,0.18)"
          }`,
        }}
      >
        <LogoMark
          rawMarkup={concept?.svgInnerMarkup ?? ""}
          brand={brand}
          size={Math.round(78 * settings.iconScale * scaleFactor)}
          variant={variant}
          bgOverride={bgOverride}
          transforms={transforms}
        />
        <span
          className="mt-3"
          style={{ ...fontStyle, fontSize: `${Math.round(titlePx * 0.68)}px` }}
        >
          {displayName}
        </span>
        {settings.showTagline && brand.tagline && (
          <span
            className="mt-1 max-w-[160px] truncate tracking-wide"
            style={{
              fontFamily: `"${brand.typography.bodyFont}", sans-serif`,
              fontSize: `${Math.max(9, Math.round(taglinePx * 0.78))}px`,
              color: taglineColor,
            }}
          >
            {brand.tagline}
          </span>
        )}
      </div>
    );
  }

  // Default: Horizontal lockup
  return (
    <div className="flex items-center" style={{ gap: `${gapPx}px` }}>
      <LogoMark
        rawMarkup={concept?.svgInnerMarkup ?? ""}
        brand={brand}
        size={iconSize}
        variant={variant}
        bgOverride={bgOverride}
        transforms={transforms}
        className="shrink-0"
      />
      <div className="flex flex-col text-left">
        <span style={{ ...fontStyle, fontSize: `${titlePx}px` }}>
          {displayName}
        </span>
        {settings.showTagline && brand.tagline && (
          <span
            className="mt-1 tracking-wide"
            style={{
              fontFamily: `"${brand.typography.bodyFont}", sans-serif`,
              fontSize: `${taglinePx}px`,
              color: taglineColor,
            }}
          >
            {brand.tagline}
          </span>
        )}
      </div>
    </div>
  );
}

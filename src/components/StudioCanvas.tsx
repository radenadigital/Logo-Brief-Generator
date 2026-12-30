import { useState } from "react";
import {
  ArrowRight,
  Download,
  FlipHorizontal2,
  Grid,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  RotateCw,
  Wand2,
} from "lucide-react";
import {
  AVAILABLE_LOGO_FONTS,
  type BrandSystem,
  type CanvasSurface,
  type LockupMode,
  type PreviewSettings,
} from "../types/brand";
import { getPaletteRoles, isLightColor, normalizeHex } from "../utils/colorMath";
import { LogoLockup, LogoMark } from "./LogoRenderer";

interface StudioCanvasProps {
  brand: BrandSystem;
  settings: PreviewSettings;
  onSettingsChange: (patch: Partial<PreviewSettings>) => void;
  onUpdateColor: (index: number, hex: string) => void;
  onUpdateBrandField: (patch: Partial<BrandSystem>) => void;
  onRefineConcept: (instruction: string) => Promise<void>;
  isRefining: boolean;
  refineError: string | null;
  onDownloadSvg: () => void;
  onDownloadPng: () => void;
  onNavigateTab: (tab: "preview" | "brief") => void;
}

const LOCKUP_OPTIONS: Array<{ value: LockupMode; label: string }> = [
  { value: "horizontal", label: "Horizontal" },
  { value: "stacked", label: "Stacked" },
  { value: "emblem", label: "Emblem" },
  { value: "mark", label: "Simbol" },
  { value: "wordmark", label: "Wordmark" },
];

const SURFACE_OPTIONS: Array<{ value: CanvasSurface; label: string }> = [
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
  { value: "primary", label: "Utama" },
  { value: "paper", label: "Kertas" },
  { value: "checker", label: "Transparan" },
];

export function StudioCanvas({
  brand,
  settings,
  onSettingsChange,
  onUpdateColor,
  onUpdateBrandField,
  onRefineConcept,
  isRefining,
  refineError,
  onDownloadSvg,
  onDownloadPng,
  onNavigateTab,
}: StudioCanvasProps) {
  const [refineText, setRefineText] = useState("");
  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const palette = getPaletteRoles(brand.colorPalette);

  const isDarkSurface =
    settings.surface === "dark" ||
    (settings.surface === "primary" && !isLightColor(palette.primary));

  const stageStyle: React.CSSProperties =
    settings.surface === "dark"
      ? { backgroundColor: palette.neutralDark }
      : settings.surface === "primary"
      ? { backgroundColor: palette.primary }
      : settings.surface === "light"
      ? { backgroundColor: "#FFFFFF" }
      : {};

  const stageClass =
    settings.surface === "checker"
      ? "bg-checkerboard"
      : settings.surface === "paper"
      ? "bg-paper-grain"
      : "";

  const effectiveBgToken =
    settings.surface === "dark"
      ? palette.neutralDark
      : settings.surface === "primary"
      ? palette.primary
      : settings.surface === "paper"
      ? "#f7f4ee"
      : settings.surface === "checker"
      ? "#f8fafc"
      : "#FFFFFF";

  const logoVariant = settings.monochrome
    ? isDarkSurface
      ? "mono-light"
      : "mono-dark"
    : isDarkSurface
    ? "mono-light"
    : "color";

  const transforms = {
    rotationDeg: settings.rotationDeg,
    strokeScale: settings.strokeScale,
    markPadding: settings.markPadding,
    flipX: settings.flipX,
  };

  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = refineText.trim();
    if (!trimmed || isRefining) return;
    await onRefineConcept(trimmed);
    setRefineText("");
  };

  const handleResetVectorTweaks = () => {
    onSettingsChange({
      rotationDeg: 0,
      strokeScale: 1,
      markPadding: 0,
      flipX: false,
      iconScale: 1,
      gapPx: 20,
    });
  };

  const hasCustomVectorTweaks =
    settings.rotationDeg !== 0 ||
    settings.strokeScale !== 1 ||
    settings.markPadding !== 0 ||
    settings.flipX;

  return (
    <div className="flex-1 min-w-0 px-5 py-6 lg:px-8 space-y-6">
      {/* Concept Picker Strip + Quick Vector Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {brand.concepts.map((c, idx) => {
            const active = idx === settings.conceptIndex;
            return (
              <button
                key={c.id || idx}
                type="button"
                onClick={() =>
                  onSettingsChange({
                    conceptIndex: idx,
                    lockup: c.recommendedLockup || settings.lockup,
                  })
                }
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-left transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "border-[var(--accent)] bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                    : "border-[var(--line)] bg-[var(--input-bg)] text-[var(--ink-secondary)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                }`}
              >
                <LogoMark
                  rawMarkup={c.svgInnerMarkup}
                  brand={brand}
                  size={22}
                  variant="color"
                  bgOverride="#FFFFFF"
                  transforms={active ? transforms : undefined}
                  className="shrink-0"
                />
                <span className="text-xs font-semibold">
                  0{idx + 1}. {c.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadSvg}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-muted)] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={onDownloadPng}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-muted)] whitespace-nowrap shrink-0"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
      </div>

      {/* Live Artboard Card */}
      <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
        {/* Top Artboard Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Format lockup">
            {LOCKUP_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSettingsChange({ lockup: opt.value })}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  settings.lockup === opt.value
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center rounded-md bg-[var(--surface-muted)] p-0.5" role="group" aria-label="Latar pratinjau">
              {SURFACE_OPTIONS.map((surf) => (
                <button
                  key={surf.value}
                  type="button"
                  onClick={() => onSettingsChange({ surface: surf.value })}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    settings.surface === surf.value
                      ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                  }`}
                >
                  {surf.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSettingsChange({ showGrid: !settings.showGrid })}
              className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                settings.showGrid
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              }`}
              title="Tampilkan grid konstruksi dan area aman"
            >
              <Grid className="h-3 w-3" />
              Grid
            </button>

            <button
              type="button"
              onClick={() => onSettingsChange({ monochrome: !settings.monochrome })}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                settings.monochrome
                  ? "border-slate-900 bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              }`}
            >
              Mono
            </button>
          </div>
        </div>

        {/* Expansive Live Stage */}
        <div
          className={`relative flex min-h-[360px] sm:min-h-[400px] items-center justify-center overflow-hidden p-10 transition-colors duration-200 ${stageClass}`}
          style={stageStyle}
        >
          {settings.showGrid && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div
                className="h-full w-full"
                style={{
                  backgroundImage: isDarkSurface
                    ? "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)"
                    : "linear-gradient(to right, rgba(29,78,216,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(29,78,216,0.09) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />
              <div
                className="absolute inset-x-0 top-1/2 border-t border-dashed"
                style={{
                  borderColor: isDarkSurface ? "rgba(255,255,255,0.22)" : "rgba(29,78,216,0.28)",
                }}
              />
              <div
                className="absolute inset-y-0 left-1/2 border-l border-dashed"
                style={{
                  borderColor: isDarkSurface ? "rgba(255,255,255,0.22)" : "rgba(29,78,216,0.28)",
                }}
              />
            </div>
          )}

          <div
            className={`relative transition-transform duration-200 ${
              settings.showGrid ? "p-8" : "p-2"
            }`}
          >
            {settings.showGrid && (
              <>
                <div
                  className="pointer-events-none absolute inset-0 border border-dashed"
                  style={{
                    borderColor: isDarkSurface ? "rgba(255,255,255,0.45)" : "rgba(29,78,216,0.5)",
                  }}
                />
                <span
                  className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-wider"
                  style={{ color: isDarkSurface ? "rgba(255,255,255,0.75)" : "#1D4ED8" }}
                >
                  AREA AMAN 1x
                </span>
              </>
            )}

            <LogoLockup
              brand={brand}
              settings={settings}
              variant={logoVariant}
              bgOverride={effectiveBgToken}
            />
          </div>

          <div
            className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10.5px] tabular-nums"
            style={{
              color: isDarkSurface ? "rgba(255,255,255,0.55)" : "rgba(71,85,105,0.75)",
            }}
          >
            {settings.fontFamily} · {settings.fontWeight} · {settings.lockup}
          </div>
          <div
            className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10.5px] tabular-nums"
            style={{
              color: isDarkSurface ? "rgba(255,255,255,0.55)" : "rgba(71,85,105,0.75)",
            }}
          >
            Rot {settings.rotationDeg}° · Stroke {Math.round(settings.strokeScale * 100)}% · Pad {settings.markPadding}
          </div>
        </div>

        {/* AI Vector Concept Refinement Bar */}
        <form
          onSubmit={handleRefineSubmit}
          className="flex flex-col sm:flex-row sm:items-center gap-2 border-t border-[var(--line)] bg-[var(--input-bg)] px-4 py-3"
        >
          <div className="relative flex-1">
            <Wand2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={refineText}
              onChange={(e) => setRefineText(e.target.value)}
              placeholder={`Revisi bentuk "${concept.title}" (mis: lebih tegas & simetris, sudut membulat)...`}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] pl-9 pr-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </div>
          <button
            type="submit"
            disabled={isRefining || !refineText.trim()}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isRefining ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Merevisi...
              </>
            ) : (
              "Revisi Simbol"
            )}
          </button>
        </form>
        {refineError && (
          <div className="border-t border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
            {refineError}
          </div>
        )}
      </div>

      {/* Live Vector Precision Controls */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)]">Presisi &amp; Transformasi Vektor SVG</h3>
            <p className="text-xs text-[var(--ink-muted)]">
              Sesuaikan rotasi, ketebalan garis, padding simbol, dan cermin horizontal secara langsung.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSettingsChange({ rotationDeg: ((settings.rotationDeg - 90 + 180) % 360) - 180 })}
              className="flex items-center gap-1 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
              title="Putar -90°"
            >
              <RotateCcw className="h-3 w-3" />
              -90°
            </button>
            <button
              type="button"
              onClick={() => onSettingsChange({ rotationDeg: ((settings.rotationDeg + 90 + 180) % 360) - 180 })}
              className="flex items-center gap-1 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
              title="Putar +90°"
            >
              <RotateCw className="h-3 w-3" />
              +90°
            </button>
            <button
              type="button"
              onClick={() => onSettingsChange({ flipX: !settings.flipX })}
              className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                settings.flipX
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              <FlipHorizontal2 className="h-3 w-3" />
              Balik X
            </button>
            {hasCustomVectorTweaks && (
              <button
                type="button"
                onClick={handleResetVectorTweaks}
                className="text-[11px] font-semibold text-[var(--accent)] hover:underline pl-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-[11px] text-[var(--ink-secondary)] mb-1">
              <span className="font-semibold">Rotasi Simbol</span>
              <span className="font-mono tabular-nums">{settings.rotationDeg}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={settings.rotationDeg}
              onChange={(e) => onSettingsChange({ rotationDeg: parseInt(e.target.value, 10) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-[var(--ink-secondary)] mb-1">
              <span className="font-semibold">Ketebalan Garis (Stroke)</span>
              <span className="font-mono tabular-nums">{Math.round(settings.strokeScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.05}
              value={settings.strokeScale}
              onChange={(e) => onSettingsChange({ strokeScale: parseFloat(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-[var(--ink-secondary)] mb-1">
              <span className="font-semibold">Padding Area Simbol</span>
              <span className="font-mono tabular-nums">{settings.markPadding} unit</span>
            </div>
            <input
              type="range"
              min={-6}
              max={30}
              step={2}
              value={settings.markPadding}
              onChange={(e) => onSettingsChange({ markPadding: parseInt(e.target.value, 10) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      {/* Live Customizer Controls (Text, Font, Spacing) */}
      <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 xl:grid-cols-12">
        <div className="xl:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
              Teks Wordmark
            </label>
            <input
              type="text"
              value={brand.brandName}
              onChange={(e) => onUpdateBrandField({ brandName: e.target.value })}
              className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={brand.tagline}
              onChange={(e) => onUpdateBrandField({ tagline: e.target.value })}
              className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
              Tipografi Live
            </label>
            <select
              value={settings.fontFamily}
              onChange={(e) => onSettingsChange({ fontFamily: e.target.value })}
              className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
            >
              {AVAILABLE_LOGO_FONTS.map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name} ({f.category})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                Format Huruf
              </label>
              <div className="flex rounded-md bg-[var(--surface-muted)] p-0.5 text-[11px] font-medium">
                {(
                  [
                    { id: "uppercase", label: "AA" },
                    { id: "original", label: "Aa" },
                    { id: "lowercase", label: "aa" },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSettingsChange({ casing: c.id })}
                    className={`flex-1 rounded py-1 transition-colors ${
                      settings.casing === c.id
                        ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-1.5 pb-1.5 text-[11px] font-medium text-[var(--ink-secondary)] cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={settings.showTagline}
                onChange={(e) => onSettingsChange({ showTagline: e.target.checked })}
                className="rounded border-[var(--line-strong)] text-[var(--accent)] focus:ring-blue-600"
              />
              Tagline
            </label>
          </div>
        </div>

        <div className="xl:col-span-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3 xl:grid-cols-1 xl:border-l xl:border-[var(--line)] xl:pl-5">
          <div>
            <div className="flex justify-between text-[11px] text-[var(--ink-secondary)] mb-1">
              <span className="font-semibold">Spasi Huruf</span>
              <span className="font-mono tabular-nums">{settings.letterSpacingEm.toFixed(2)}em</span>
            </div>
            <input
              type="range"
              min={-0.05}
              max={0.22}
              step={0.01}
              value={settings.letterSpacingEm}
              onChange={(e) => onSettingsChange({ letterSpacingEm: parseFloat(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-[var(--ink-secondary)] mb-1">
              <span className="font-semibold">Skala Simbol</span>
              <span className="font-mono tabular-nums">{Math.round(settings.iconScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.35}
              step={0.05}
              value={settings.iconScale}
              onChange={(e) => onSettingsChange({ iconScale: parseFloat(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-[var(--ink-secondary)] mb-1">
              <span className="font-semibold">Jarak Ikon ke Teks</span>
              <span className="font-mono tabular-nums">{settings.gapPx}px</span>
            </div>
            <input
              type="range"
              min={8}
              max={38}
              step={2}
              value={settings.gapPx}
              onChange={(e) => onSettingsChange({ gapPx: parseInt(e.target.value, 10) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      {/* Interactive Palette Strip + Concept Summary */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--ink)]">Palet Warna Live</h3>
              <span className="text-[11px] text-[var(--ink-muted)]">Klik untuk edit</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {brand.colorPalette.map((swatch, idx) => {
                const hex = normalizeHex(swatch.hex);
                return (
                  <div key={`${swatch.role}-${idx}`} className="flex flex-col gap-1.5">
                    <label
                      className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg border border-[var(--line)] transition-transform hover:scale-[1.03]"
                      title={`${swatch.name} (${swatch.role})`}
                    >
                      <input
                        type="color"
                        value={hex}
                        onChange={(e) => onUpdateColor(idx, e.target.value.toUpperCase())}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        aria-label={`Ubah ${swatch.name}`}
                      />
                      <span className="block h-full w-full" style={{ backgroundColor: hex }} />
                    </label>
                    <span className="truncate font-mono text-[10px] font-medium text-[var(--ink-secondary)] tabular-nums">
                      {hex}
                    </span>
                    <span className="truncate text-[10px] text-[var(--ink-muted)]">{swatch.role}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("brief")}
            className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent)]"
          >
            <span>Lihat detail CMYK, RGB &amp; rasio kontras</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[var(--ink-muted)]">
              {concept.styleLabel} · {concept.keyTraits.join(" · ")}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[var(--ink)]">
              {concept.title}
            </h3>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {concept.summary}
            </p>
            <p className="mt-2.5 text-xs text-[var(--ink-muted)] leading-relaxed">
              {concept.geometryRationale}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigateTab("preview")}
              className="flex items-center gap-1 text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
            >
              Buka Pratinjau &amp; Social Kit
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("brief")}
              className="flex items-center gap-1 text-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              Sunting Filosofi &amp; Brief
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

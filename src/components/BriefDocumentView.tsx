import { useState } from "react";
import { Check, Copy, Download, Edit3, FileJson, Plus, Trash2 } from "lucide-react";
import type { BrandSystem, PreviewSettings } from "../types/brand";
import {
  formatDateId,
  getContrastRatio,
  getPaletteRoles,
  getWcagGrade,
  hexToCmykString,
  hexToRgbString,
  normalizeHex,
} from "../utils/colorMath";
import { LogoMark } from "./LogoRenderer";

interface BriefDocumentViewProps {
  brand: BrandSystem;
  settings: PreviewSettings;
  onUpdateColor: (index: number, hex: string) => void;
  onUpdateColorField: (index: number, patch: Partial<BrandSystem["colorPalette"][number]>) => void;
  onUpdateBrandField: (patch: Partial<BrandSystem>) => void;
  onOpenExportModal: () => void;
  onExportJson: () => void;
}

const inputCls =
  "w-full rounded-md border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]";

const textareaCls =
  "w-full rounded-md border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-2 text-sm text-[var(--ink)] leading-relaxed focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]";

export function BriefDocumentView({
  brand,
  settings,
  onUpdateColor,
  onUpdateColorField,
  onUpdateBrandField,
  onOpenExportModal,
  onExportJson,
}: BriefDocumentViewProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const palette = getPaletteRoles(brand.colorPalette);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const totalPct =
    brand.colorPalette.reduce((sum, item) => sum + (item.usagePercent || 0), 0) || 100;

  const updatePhilosophy = (patch: Partial<BrandSystem["philosophy"]>) => {
    onUpdateBrandField({ philosophy: { ...brand.philosophy, ...patch } });
  };

  const updateBrief = (patch: Partial<BrandSystem["designerBrief"]>) => {
    onUpdateBrandField({ designerBrief: { ...brand.designerBrief, ...patch } });
  };

  const updateTypography = (patch: Partial<BrandSystem["typography"]>) => {
    onUpdateBrandField({ typography: { ...brand.typography, ...patch } });
  };

  return (
    <div className="mx-auto max-w-[1040px] space-y-10 px-6 py-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div className="flex-1 min-w-[260px]">
          <p className="text-xs text-[var(--ink-muted)]">
            Dokumen Brief &amp; Filosofi Brand · {formatDateId(brand.createdAt)} ·{" "}
            {isEditing ? "Mode Sunting Aktif" : brand.brandArchetype}
          </p>
          {isEditing ? (
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={brand.brandName}
                onChange={(e) => onUpdateBrandField({ brandName: e.target.value })}
                aria-label="Nama brand"
                className={`${inputCls} font-display text-lg font-bold`}
              />
              <input
                type="text"
                value={brand.brandArchetype}
                onChange={(e) => onUpdateBrandField({ brandArchetype: e.target.value })}
                aria-label="Arketipe brand"
                placeholder="Arketipe brand"
                className={inputCls}
              />
              <input
                type="text"
                value={brand.tagline}
                onChange={(e) => onUpdateBrandField({ tagline: e.target.value })}
                aria-label="Tagline"
                placeholder="Tagline"
                className={`${inputCls} sm:col-span-2`}
              />
            </div>
          ) : (
            <>
              <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--ink)]">
                {brand.brandName}
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">{brand.tagline}</p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isEditing
                ? "border-slate-900 bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            {isEditing ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Selesai Sunting
              </>
            ) : (
              <>
                <Edit3 className="h-3.5 w-3.5" />
                Sunting Brief
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-muted)] whitespace-nowrap shrink-0"
          >
            <FileJson className="h-3.5 w-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Kustom PDF
          </button>
        </div>
      </div>

      {/* Section 01: Philosophy & Symbol Anatomy */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              01. Filosofi &amp; Konsep Logo
            </h2>
            {isEditing ? (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                    Judul Filosofi
                  </label>
                  <input
                    type="text"
                    value={brand.philosophy.headline}
                    onChange={(e) => updatePhilosophy({ headline: e.target.value })}
                    className={`${inputCls} font-medium`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                    Narasi Filosofi
                  </label>
                  <textarea
                    rows={4}
                    value={brand.philosophy.narrative}
                    onChange={(e) => updatePhilosophy({ narrative: e.target.value })}
                    className={textareaCls}
                  />
                </div>
                <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                      Inti Emosional Merek
                    </label>
                    <textarea
                      rows={2}
                      value={brand.philosophy.emotionalCore}
                      onChange={(e) => updatePhilosophy({ emotionalCore: e.target.value })}
                      className={textareaCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                      Pernyataan Posisioning
                    </label>
                    <textarea
                      rows={2}
                      value={brand.positioningStatement}
                      onChange={(e) => onUpdateBrandField({ positioningStatement: e.target.value })}
                      className={textareaCls}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="font-display text-lg font-medium text-[var(--ink)] leading-snug">
                  {brand.philosophy.headline}
                </p>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-[68ch]">
                  {brand.philosophy.narrative}
                </p>
                <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5">
                  <p className="text-xs font-semibold text-[var(--ink)]">Inti Emosional &amp; Posisioning</p>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {brand.philosophy.emotionalCore}
                  </p>
                  <p className="mt-2 text-xs text-[var(--ink-muted)] leading-relaxed border-t border-[var(--line)] pt-2">
                    {brand.positioningStatement}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col items-center text-center">
            <div className="flex h-36 w-full items-center justify-center rounded-lg bg-[var(--surface-muted)] bg-drafting-grid">
              <LogoMark
                rawMarkup={concept.svgInnerMarkup}
                brand={brand}
                size={96}
                variant="color"
                bgOverride="#F8FAFC"
                transforms={{
                  rotationDeg: settings.rotationDeg,
                  strokeScale: settings.strokeScale,
                  markPadding: settings.markPadding,
                  flipX: settings.flipX,
                }}
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--ink)]">{concept.title}</p>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{concept.styleLabel}</p>
            <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
              {concept.geometryRationale}
            </p>
          </div>
        </div>

        {/* Symbol Breakdown Table */}
        <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <div className="border-b border-[var(--line)] bg-[var(--input-bg)] px-5 py-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">Bedah Makna Elemen Visual</h3>
            {isEditing && (
              <button
                type="button"
                onClick={() =>
                  updatePhilosophy({
                    symbolBreakdown: [
                      ...brand.philosophy.symbolBreakdown,
                      { element: "Elemen Baru", meaning: "Makna simbolis...", visualRole: "Peran visual..." },
                    ],
                  })
                }
                className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Baris
              </button>
            )}
          </div>
          <div className="divide-y divide-[var(--line)]">
            {brand.philosophy.symbolBreakdown.map((row, idx) => (
              <div
                key={`sym-${idx}`}
                className="grid grid-cols-1 gap-2 px-5 py-3.5 md:grid-cols-12 md:gap-4 items-start"
              >
                {isEditing ? (
                  <>
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={row.element}
                        onChange={(e) => {
                          const next = [...brand.philosophy.symbolBreakdown];
                          next[idx] = { ...row, element: e.target.value };
                          updatePhilosophy({ symbolBreakdown: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="md:col-span-5">
                      <input
                        type="text"
                        value={row.meaning}
                        onChange={(e) => {
                          const next = [...brand.philosophy.symbolBreakdown];
                          next[idx] = { ...row, meaning: e.target.value };
                          updatePhilosophy({ symbolBreakdown: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={row.visualRole}
                        onChange={(e) => {
                          const next = [...brand.philosophy.symbolBreakdown];
                          next[idx] = { ...row, visualRole: e.target.value };
                          updatePhilosophy({ symbolBreakdown: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const next = brand.philosophy.symbolBreakdown.filter((_, i) => i !== idx);
                          updatePhilosophy({ symbolBreakdown: next });
                        }}
                        aria-label="Hapus baris elemen"
                        className="rounded p-1.5 text-[var(--ink-muted)] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="md:col-span-4 flex items-baseline gap-2.5">
                      <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="text-sm font-semibold text-[var(--ink)]">{row.element}</span>
                    </div>
                    <div className="md:col-span-5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {row.meaning}
                    </div>
                    <div className="md:col-span-3 text-xs text-[var(--ink-muted)] leading-relaxed">
                      {row.visualRole}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tagline Suggestions */}
        {brand.philosophy.taglineSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-semibold text-[var(--ink-secondary)]">Alternatif Tagline:</span>
            {brand.philosophy.taglineSuggestions.map((sg) => (
              <button
                key={sg}
                type="button"
                onClick={() => onUpdateBrandField({ tagline: sg })}
                className={`border-b pb-0.5 transition-colors ${
                  brand.tagline === sg
                    ? "border-[var(--accent)] font-semibold text-[var(--accent)]"
                    : "border-[var(--line-strong)] text-[var(--ink-secondary)] hover:border-slate-900 hover:text-[var(--ink)]"
                }`}
              >
                {sg}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Section 02: Color Palette System */}
      <section className="space-y-5 border-t border-[var(--line)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              02. Arsitektur Palet Warna
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Klik kotak warna untuk mengubah HEX secara langsung — seluruh pratinjau dan PDF ikut diperbarui.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            Distribusi 60 · 30 · 10
          </span>
        </div>

        <div className="flex h-3 w-full overflow-hidden rounded-md border border-[var(--line)]">
          {brand.colorPalette.map((swatch, idx) => (
            <div
              key={`${swatch.role}-${idx}`}
              style={{
                width: `${((swatch.usagePercent || 20) / totalPct) * 100}%`,
                backgroundColor: normalizeHex(swatch.hex),
              }}
              title={`${swatch.name}: ${swatch.usagePercent}%`}
            />
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] divide-y divide-[var(--line)]">
          {brand.colorPalette.map((swatch, idx) => {
            const hex = normalizeHex(swatch.hex);
            const contrastWhite = getContrastRatio(hex, "#FFFFFF");
            const contrastDark = getContrastRatio(hex, "#0F172A");
            const bestRatio = Math.max(contrastWhite, contrastDark);
            const bestBgLabel = contrastWhite >= contrastDark ? "di atas putih" : "di atas gelap";
            const grade = getWcagGrade(bestRatio);

            return (
              <div
                key={`${swatch.role}-${idx}`}
                className="grid grid-cols-1 gap-4 p-4 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-4 flex items-center gap-3.5">
                  <label className="relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[var(--line)]">
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) => onUpdateColor(idx, e.target.value.toUpperCase())}
                      aria-label={`Ubah warna ${swatch.name}`}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span className="block h-full w-full" style={{ backgroundColor: hex }} />
                  </label>
                  <div className="min-w-0 flex-1 space-y-1">
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={swatch.name}
                          onChange={(e) => onUpdateColorField(idx, { name: e.target.value })}
                          className="w-full rounded border border-[var(--line-strong)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)]"
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={swatch.role}
                            onChange={(e) => onUpdateColorField(idx, { role: e.target.value })}
                            className="w-2/3 rounded border border-[var(--line-strong)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                          />
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={swatch.usagePercent}
                            onChange={(e) =>
                              onUpdateColorField(idx, { usagePercent: Number(e.target.value) || 0 })
                            }
                            className="w-1/3 rounded border border-[var(--line-strong)] px-1.5 py-0.5 text-[11px] font-mono tabular-nums"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-[var(--ink)] truncate">{swatch.name}</p>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {swatch.role} · <span className="tabular-nums">{swatch.usagePercent}%</span>
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="md:col-span-4 text-xs text-[var(--ink-secondary)] leading-relaxed space-y-1">
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        value={swatch.psychology}
                        onChange={(e) => onUpdateColorField(idx, { psychology: e.target.value })}
                        placeholder="Psikologi warna"
                        className="w-full rounded border border-[var(--line-strong)] px-2 py-1 text-xs text-[var(--ink)]"
                      />
                      <input
                        type="text"
                        value={swatch.usageGuide}
                        onChange={(e) => onUpdateColorField(idx, { usageGuide: e.target.value })}
                        placeholder="Panduan penggunaan"
                        className="w-full rounded border border-[var(--line-strong)] px-2 py-1 text-xs text-[var(--ink-secondary)]"
                      />
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-[var(--ink)]">{swatch.psychology}</p>
                      <p className="text-[var(--ink-muted)]">{swatch.usageGuide}</p>
                    </>
                  )}
                </div>

                <div className="md:col-span-4 flex flex-col items-start md:items-end gap-1 font-mono text-xs tabular-nums">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[var(--ink)]">{hex}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(hex, `hex-${idx}`)}
                      className="flex items-center gap-1 text-[11px] font-sans text-[var(--accent)] hover:underline"
                    >
                      {copiedKey === `hex-${idx}` ? (
                        <>
                          <Check className="h-3 w-3" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)]">RGB {hexToRgbString(hex)}</p>
                  <p className="text-[11px] text-[var(--ink-muted)]">CMYK {hexToCmykString(hex)}</p>
                  <p className="text-[11px] text-[var(--ink-secondary)] font-sans">
                    Kontras {bestRatio}:1 {bestBgLabel} · {grade}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 03: Typography */}
      <section className="space-y-5 border-t border-[var(--line)] pt-8">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
          03. Sistem Tipografi
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-stretch">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Font Wordmark &amp; Display</p>
              <p
                className="mt-2 text-3xl text-[var(--ink)] leading-tight"
                style={{
                  fontFamily: `"${settings.fontFamily}", sans-serif`,
                  fontWeight: settings.fontWeight,
                  letterSpacing: `${settings.letterSpacingEm}em`,
                }}
              >
                {settings.fontFamily}
              </p>
              <p
                className="mt-4 text-sm text-[var(--ink-muted)]"
                style={{ fontFamily: `"${settings.fontFamily}", sans-serif` }}
              >
                ABCDEFGHIJKLMNOPQRSTUVWXYZ · 0123456789
              </p>
            </div>
            <div className="mt-5 border-t border-[var(--line)] pt-3 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              Weight {settings.fontWeight} · Tracking {settings.letterSpacingEm}em · Casing {settings.casing}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col justify-between space-y-3">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Font Teks &amp; Dokumen</p>
              <p
                className="mt-2 text-2xl font-semibold text-[var(--ink)]"
                style={{ fontFamily: `"${brand.typography.bodyFont}", sans-serif` }}
              >
                {brand.typography.bodyFont}
              </p>
              {isEditing ? (
                <textarea
                  rows={3}
                  value={brand.typography.rationale}
                  onChange={(e) => updateTypography({ rationale: e.target.value })}
                  className={`${textareaCls} mt-3`}
                />
              ) : (
                <p
                  className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed"
                  style={{ fontFamily: `"${brand.typography.bodyFont}", sans-serif` }}
                >
                  {brand.typography.rationale}
                </p>
              )}
            </div>
            {isEditing ? (
              <textarea
                rows={2}
                value={brand.typography.hierarchyNote}
                onChange={(e) => updateTypography({ hierarchyNote: e.target.value })}
                className={textareaCls}
              />
            ) : (
              <p className="border-t border-[var(--line)] pt-3 text-xs text-[var(--ink-muted)] leading-relaxed">
                {brand.typography.hierarchyNote}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 04: Designer Brief */}
      <section className="space-y-6 border-t border-[var(--line)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              04. Brief Kerja untuk Desainer
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Spesifikasi produksi, batasan penggunaan, dan daftar file handoff siap cetak maupun digital.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink)]">Tujuan Proyek</h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  value={brand.designerBrief.projectObjective}
                  onChange={(e) => updateBrief({ projectObjective: e.target.value })}
                  className={`${textareaCls} mt-1`}
                />
              ) : (
                <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {brand.designerBrief.projectObjective}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink)]">Target Audiens</h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  value={brand.designerBrief.targetAudience}
                  onChange={(e) => updateBrief({ targetAudience: e.target.value })}
                  className={`${textareaCls} mt-1`}
                />
              ) : (
                <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {brand.designerBrief.targetAudience}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink)]">Karakter Suara (Tone of Voice)</h3>
              {isEditing ? (
                <input
                  type="text"
                  value={brand.designerBrief.toneOfVoice.join(", ")}
                  onChange={(e) =>
                    updateBrief({
                      toneOfVoice: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Pisahkan dengan koma"
                  className={`${inputCls} mt-1`}
                />
              ) : (
                <p className="mt-1 text-sm text-[var(--ink)]">
                  {brand.designerBrief.toneOfVoice.join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink)]">Arah Visual</h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  value={brand.designerBrief.visualDirection}
                  onChange={(e) => updateBrief({ visualDirection: e.target.value })}
                  className={`${textareaCls} mt-1`}
                />
              ) : (
                <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {brand.designerBrief.visualDirection}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--ink)]">Grid, Proporsi &amp; Area Aman</h3>
              {isEditing ? (
                <div className="mt-1 space-y-2">
                  <textarea
                    rows={2}
                    value={brand.designerBrief.gridAndProportion}
                    onChange={(e) => updateBrief({ gridAndProportion: e.target.value })}
                    className={textareaCls}
                  />
                  <textarea
                    rows={2}
                    value={brand.designerBrief.clearSpaceRule}
                    onChange={(e) => updateBrief({ clearSpaceRule: e.target.value })}
                    className={textareaCls}
                  />
                </div>
              ) : (
                <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {brand.designerBrief.gridAndProportion} {brand.designerBrief.clearSpaceRule}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3.5">
              <div>
                <p className="text-[11px] text-[var(--ink-muted)]">Ukuran Minimum Cetak</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={brand.designerBrief.minimumSizePrint}
                    onChange={(e) => updateBrief({ minimumSizePrint: e.target.value })}
                    className="mt-1 w-full rounded border border-[var(--line-strong)] px-2 py-1 text-xs font-mono"
                  />
                ) : (
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--ink)] tabular-nums">
                    {brand.designerBrief.minimumSizePrint}
                  </p>
                )}
              </div>
              <div>
                <p className="text-[11px] text-[var(--ink-muted)]">Ukuran Minimum Digital</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={brand.designerBrief.minimumSizeDigital}
                    onChange={(e) => updateBrief({ minimumSizeDigital: e.target.value })}
                    className="mt-1 w-full rounded border border-[var(--line-strong)] px-2 py-1 text-xs font-mono"
                  />
                ) : (
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--ink)] tabular-nums">
                    {brand.designerBrief.minimumSizeDigital}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Do's and Don'ts */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-300" style={{ color: "inherit" }}>Do · Dianjurkan</h3>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => updateBrief({ dos: [...brand.designerBrief.dos, "Panduan baru..."] })}
                  className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                >
                  + Tambah
                </button>
              )}
            </div>
            <ul className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {brand.designerBrief.dos.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-emerald-500 shrink-0">+</span>
                  {isEditing ? (
                    <div className="flex flex-1 gap-1.5">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...brand.designerBrief.dos];
                          next[i] = e.target.value;
                          updateBrief({ dos: next });
                        }}
                        className="flex-1 rounded border border-emerald-500/40 bg-[var(--input-bg)] px-2 py-1 text-xs text-[var(--ink)]"
                      />
                      <button
                        type="button"
                        onClick={() => updateBrief({ dos: brand.designerBrief.dos.filter((_, idx) => idx !== i) })}
                        className="p-1 text-[var(--ink-muted)] hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span>{item}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold" style={{ color: "inherit" }}>Don&apos;t · Hindari</h3>
              {isEditing && (
                <button
                  type="button"
                  onClick={() =>
                    updateBrief({ donts: [...brand.designerBrief.donts, "Batasan baru..."] })
                  }
                  className="text-[11px] font-semibold text-red-500 hover:underline"
                >
                  + Tambah
                </button>
              )}
            </div>
            <ul className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {brand.designerBrief.donts.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-red-500 shrink-0">×</span>
                  {isEditing ? (
                    <div className="flex flex-1 gap-1.5">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...brand.designerBrief.donts];
                          next[i] = e.target.value;
                          updateBrief({ donts: next });
                        }}
                        className="flex-1 rounded border border-red-500/40 bg-[var(--input-bg)] px-2 py-1 text-xs text-[var(--ink)]"
                      />
                      <button
                        type="button"
                        onClick={() => updateBrief({ donts: brand.designerBrief.donts.filter((_, idx) => idx !== i) })}
                        className="p-1 text-[var(--ink-muted)] hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span>{item}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Deliverables Table */}
        <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <div className="border-b border-[var(--line)] bg-[var(--input-bg)] px-5 py-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">Daftar Deliverable &amp; Handoff</h3>
            {isEditing ? (
              <button
                type="button"
                onClick={() =>
                  updateBrief({
                    deliverables: [
                      ...brand.designerBrief.deliverables,
                      { category: "Kategori", items: "Cakupan file", format: "SVG · PDF" },
                    ],
                  })
                }
                className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Deliverable
              </button>
            ) : (
              <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                {brand.designerBrief.deliverables.length} kategori
              </span>
            )}
          </div>
          <div className="divide-y divide-[var(--line)]">
            {brand.designerBrief.deliverables.map((deliv, i) => (
              <div
                key={`deliv-${i}`}
                className="grid grid-cols-1 gap-2 px-5 py-3.5 md:grid-cols-12 md:items-center md:gap-4"
              >
                {isEditing ? (
                  <>
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={deliv.category}
                        onChange={(e) => {
                          const next = [...brand.designerBrief.deliverables];
                          next[i] = { ...deliv, category: e.target.value };
                          updateBrief({ deliverables: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="md:col-span-5">
                      <input
                        type="text"
                        value={deliv.items}
                        onChange={(e) => {
                          const next = [...brand.designerBrief.deliverables];
                          next[i] = { ...deliv, items: e.target.value };
                          updateBrief({ deliverables: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={deliv.format}
                        onChange={(e) => {
                          const next = [...brand.designerBrief.deliverables];
                          next[i] = { ...deliv, format: e.target.value };
                          updateBrief({ deliverables: next });
                        }}
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateBrief({
                            deliverables: brand.designerBrief.deliverables.filter((_, idx) => idx !== i),
                          })
                        }
                        className="rounded p-1.5 text-[var(--ink-muted)] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="md:col-span-3 text-sm font-semibold text-[var(--ink)]">
                      {deliv.category}
                    </div>
                    <div className="md:col-span-6 text-sm text-[var(--ink-secondary)]">{deliv.items}</div>
                    <div
                      className="md:col-span-3 md:text-right font-mono text-xs font-medium"
                      style={{ color: palette.secondary }}
                    >
                      {deliv.format}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Production Note */}
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-4">
          <p className="text-xs font-semibold text-[var(--ink)]">Catatan Produksi &amp; Cetak</p>
          {isEditing ? (
            <textarea
              rows={3}
              value={brand.designerBrief.productionNotes}
              onChange={(e) => updateBrief({ productionNotes: e.target.value })}
              className={`${textareaCls} mt-1.5`}
            />
          ) : (
            <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {brand.designerBrief.productionNotes}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

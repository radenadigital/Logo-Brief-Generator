import { Download, FileJson, Image as ImageIcon, Loader2, X } from "lucide-react";
import type { BrandSystem, PdfCoverStyle, PdfExportOptions, PdfSectionsConfig } from "../types/brand";
import { countSelectedPdfPages } from "../utils/exportStudio";
import { getPaletteRoles } from "../utils/colorMath";

interface PdfExportModalProps {
  open: boolean;
  onClose: () => void;
  brand: BrandSystem;
  options: PdfExportOptions;
  onChange: (next: PdfExportOptions) => void;
  onExportPdf: () => Promise<void>;
  onDownloadSvg: () => void;
  onDownloadPng: () => void;
  onDownloadJson: () => void;
  isExporting: boolean;
}

const SECTION_LABELS: Array<{ key: keyof PdfSectionsConfig; title: string; desc: string }> = [
  { key: "cover", title: "Sampul & Varian Lockup", desc: "Logo utama, mode gelap, warna primer, dan monokrom" },
  { key: "philosophy", title: "Filosofi & Area Aman", desc: "Narasi, bedah elemen simbol, dan diagram clear space 1x" },
  { key: "colors", title: "Palet Warna", desc: "HEX, RGB, CMYK, rasio proporsi, dan kontras WCAG" },
  { key: "typography", title: "Sistem Tipografi", desc: "Spesimen font display/body, tracking, dan catatan hierarki" },
  { key: "brief", title: "Brief Desainer", desc: "Tujuan, audiens, Do/Don't, deliverable, dan catatan cetak" },
  { key: "socialKit", title: "Kartu Nama & Social Kit", desc: "Simulasi kartu nama, banner sosmed, dan metadata kontak" },
];

export function PdfExportModal({
  open,
  onClose,
  brand,
  options,
  onChange,
  onExportPdf,
  onDownloadSvg,
  onDownloadPng,
  onDownloadJson,
  isExporting,
}: PdfExportModalProps) {
  if (!open) return null;

  const palette = getPaletteRoles(brand.colorPalette);
  const pageCount = countSelectedPdfPages(options);

  const coverStyles: Array<{ id: PdfCoverStyle; label: string; bg: string; text: string }> = [
    { id: "minimal", label: "Minimal Terang", bg: "#FFFFFF", text: "#0F172A" },
    { id: "dark", label: "Editorial Gelap", bg: palette.neutralDark, text: "#FFFFFF" },
    { id: "brand", label: "Warna Brand", bg: palette.primary, text: "#FFFFFF" },
  ];

  const toggleSection = (key: keyof PdfSectionsConfig) => {
    const nextSections = { ...options.sections, [key]: !options.sections[key] };
    // Ensure at least one section stays selected
    if (!Object.values(nextSections).some(Boolean)) return;
    onChange({ ...options, sections: nextSections });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-export-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div>
            <h2 id="pdf-export-title" className="font-display text-lg font-bold text-[var(--ink)]">
              Kustomisasi Brand Book PDF
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              {pageCount} halaman A4 siap diekspor · {brand.brandName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela ekspor"
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="studio-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Cover Theme Picker */}
          <div>
            <p className="text-xs font-semibold text-[var(--ink)] mb-2.5">Gaya Sampul</p>
            <div className="grid grid-cols-3 gap-3">
              {coverStyles.map((style) => {
                const active = options.coverStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChange({ ...options, coverStyle: style.id })}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? "border-[var(--accent)] ring-2 ring-blue-600/15"
                        : "border-[var(--line)] hover:border-[var(--line-strong)]"
                    }`}
                  >
                    <div
                      className="h-12 w-full rounded border border-[var(--line)]/80 p-2 flex flex-col justify-between"
                      style={{ backgroundColor: style.bg }}
                    >
                      <span
                        className="h-1 w-8 rounded-full"
                        style={{ backgroundColor: style.id === "minimal" ? palette.primary : "#FFFFFF" }}
                      />
                      <span
                        className="text-[9px] font-bold truncate"
                        style={{ color: style.text }}
                      >
                        {brand.brandName.slice(0, 12)}
                      </span>
                    </div>
                    <span className="mt-2 text-xs font-semibold text-[var(--ink)]">
                      {style.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Credits & Metadata */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pdf-agency" className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                Kredit Agensi / Desainer
              </label>
              <input
                id="pdf-agency"
                type="text"
                value={options.agencyName}
                onChange={(e) => onChange({ ...options, agencyName: e.target.value })}
                placeholder="Bentuk Studio"
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pdf-client" className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                Nama Klien
              </label>
              <input
                id="pdf-client"
                type="text"
                value={options.clientName}
                onChange={(e) => onChange({ ...options, clientName: e.target.value })}
                placeholder={brand.brandName}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pdf-version" className="block text-[11px] font-semibold text-[var(--ink-secondary)] mb-1">
                Label Versi
              </label>
              <input
                id="pdf-version"
                type="text"
                value={options.versionLabel}
                onChange={(e) => onChange({ ...options, versionLabel: e.target.value })}
                placeholder="v1.0 — Final"
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
              />
            </div>
          </div>

          {/* Section Toggles */}
          <div>
            <p className="text-xs font-semibold text-[var(--ink)] mb-2.5">Bagian yang Disertakan</p>
            <div className="divide-y divide-[var(--line)] rounded-lg border border-[var(--line)] bg-[var(--surface)]">
              {SECTION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3 hover:bg-[var(--input-bg)] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--ink)]">{item.title}</p>
                    <p className="text-[11px] text-[var(--ink-muted)]">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={options.sections[item.key]}
                    onChange={() => toggleSection(item.key)}
                    className="h-4 w-4 shrink-0 rounded border-[var(--line-strong)] text-[var(--accent)] focus:ring-blue-600"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Direct File Exports */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4">
            <span className="text-xs font-medium text-[var(--ink-muted)] mr-1">Ekspor file satuan:</span>
            <button
              type="button"
              onClick={onDownloadSvg}
              className="flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
            >
              <Download className="h-3.5 w-3.5" />
              SVG
            </button>
            <button
              type="button"
              onClick={onDownloadPng}
              className="flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              PNG
            </button>
            <button
              type="button"
              onClick={onDownloadJson}
              className="flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
            >
              <FileJson className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--line)] bg-[var(--input-bg)] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExporting}
            className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 whitespace-nowrap"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Menyusun PDF...
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                Unduh PDF ({pageCount} Hal)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

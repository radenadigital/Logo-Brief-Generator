import { useRef, useState } from "react";
import {
  Cloud,
  Crop,
  Eraser,
  ImagePlus,
  Loader2,
  LogIn,
  LogOut,
  Palette,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { User } from "firebase/auth";
import { STUDIO_THEMES } from "../data/themePresets";
import {
  LOGO_STYLES,
  PALETTE_MOODS,
  type BrandSystem,
  type GeneratorFormInput,
  type StudioTheme,
} from "../types/brand";
import { formatBytes, processReferenceImage } from "../utils/imageUpload";
import {
  ReferenceImageEditorModal,
  type EditorTabMode,
} from "./ReferenceImageEditorModal";

interface GeneratorPanelProps {
  form: GeneratorFormInput;
  onChange: (patch: Partial<GeneratorFormInput>) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  templates: BrandSystem[];
  activeBrandId: string;
  onSelectTemplate: (tpl: BrandSystem) => void;
  studioTheme: StudioTheme;
  onSelectTheme: (theme: StudioTheme, applyPaletteToLogo: boolean) => void;
  user: User | null;
  authReady: boolean;
  isSyncing: boolean;
  activeBrandSynced: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveToCloud: () => void;
}

export function GeneratorPanel({
  form,
  onChange,
  onSubmit,
  isGenerating,
  errorMessage,
  templates,
  activeBrandId,
  onSelectTemplate,
  studioTheme,
  onSelectTheme,
  user,
  authReady,
  isSyncing,
  activeBrandSynced,
  onSignIn,
  onSignOut,
  onSaveToCloud,
}: GeneratorPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTabMode>("crop");

  const openEditor = (tab: EditorTabMode) => {
    setEditorTab(tab);
    setEditorOpen(true);
  };

  const handleReferenceFile = async (file: File | null) => {
    if (!file) return;
    setUploadError(null);
    setIsProcessingImage(true);
    try {
      const processed = await processReferenceImage(file);
      onChange({ referenceImage: processed });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal memproses file gambar.";
      setUploadError(msg);
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <aside className="sidebar-themed flex flex-col border-r border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] lg:w-[372px] lg:shrink-0 transition-colors">
      {/* Theme Switcher Block */}
      <div className="border-b border-[var(--line)] px-5 py-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
            <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
            Tema Studio
          </span>
          <button
            type="button"
            onClick={() => onSelectTheme(studioTheme, true)}
            className="text-[11px] font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            Terapkan ke Logo
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Pilih tema header, footer, dan panel kiri">
          {STUDIO_THEMES.map((t) => {
            const active = studioTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTheme(t.id, false)}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                    : "border-[var(--line)] bg-[var(--input-bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: t.swatchPrimary }}
                />
                {t.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-b border-[var(--line)] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--ink)]">
            <SlidersHorizontal className="h-4 w-4 text-[var(--ink-muted)]" />
            Brief Generator
          </h2>
          <div
            className="flex items-center rounded-md bg-[var(--surface-muted)] p-0.5 text-xs font-medium"
            role="group"
            aria-label="Bahasa output"
          >
            <button
              type="button"
              onClick={() => onChange({ language: "id" })}
              className={`rounded px-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                form.language === "id"
                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onChange({ language: "en" })}
              className={`rounded px-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                form.language === "en"
                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              EN
            </button>
          </div>
        </div>
        <p className="mt-1 text-xs text-[var(--ink-muted)] leading-relaxed">
          Isi detail brand untuk menyusun 3 konsep logo vektor, filosofi, palet warna, dan brief desainer.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="studio-scroll flex-1 overflow-y-auto px-5 py-5 space-y-4">
        <div>
          <label htmlFor="brandName" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Nama Brand *
          </label>
          <input
            id="brandName"
            type="text"
            required
            value={form.brandName}
            onChange={(e) => onChange({ brandName: e.target.value })}
            placeholder="Contoh: Niskala Studio"
            className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
          />
        </div>

        <div>
          <label htmlFor="tagline" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Tagline <span className="font-normal text-[var(--ink-muted)]">(opsional)</span>
          </label>
          <input
            id="tagline"
            type="text"
            value={form.tagline}
            onChange={(e) => onChange({ tagline: e.target.value })}
            placeholder="Kosongkan agar dibuatkan rekomendasi"
            className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
          />
        </div>

        <div>
          <label htmlFor="industry" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Industri / Bidang Usaha
          </label>
          <input
            id="industry"
            type="text"
            value={form.industry}
            onChange={(e) => onChange({ industry: e.target.value })}
            placeholder="Contoh: F&B, Teknologi, Arsitektur, Fashion"
            className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
          />
        </div>

        <div>
          <label htmlFor="values" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Nilai Inti &amp; Kata Kunci
          </label>
          <input
            id="values"
            type="text"
            value={form.values}
            onChange={(e) => onChange({ values: e.target.value })}
            placeholder="Contoh: Presisi, Lokal, Tenang, Visioner"
            className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
          />
        </div>

        <div>
          <label htmlFor="audience" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Target Audiens
          </label>
          <input
            id="audience"
            type="text"
            value={form.audience}
            onChange={(e) => onChange({ audience: e.target.value })}
            placeholder="Contoh: Profesional muda 25–40 tahun"
            className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <label htmlFor="logoStyle" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
              Arah Bentuk Logo
            </label>
            <select
              id="logoStyle"
              value={form.logoStyle}
              onChange={(e) => onChange({ logoStyle: e.target.value })}
              className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
            >
              {LOGO_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="paletteMood" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
              Suasana Palet Warna
            </label>
            <select
              id="paletteMood"
              value={form.paletteMood}
              onChange={(e) => onChange({ paletteMood: e.target.value })}
              className="w-full rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
            >
              {PALETTE_MOODS.map((mood) => (
                <option key={mood} value={mood}>
                  {mood}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Upload Sketsa / Bahan Logo (Opsional) */}
        <div>
          <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Sketsa / Bahan Logo <span className="font-normal text-[var(--ink-muted)]">(opsional)</span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              void handleReferenceFile(file);
            }}
          />

          {form.referenceImage ? (
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-900 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="bg-checkerboard flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200">
                  <img
                    src={form.referenceImage.dataUrl}
                    alt={form.referenceImage.fileName}
                    className="h-full w-full object-contain p-0.5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {form.referenceImage.fileName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {form.referenceImage.width}×{form.referenceImage.height} ·{" "}
                    {formatBytes(form.referenceImage.sizeBytes)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-800 hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadError(null);
                        onChange({ referenceImage: null });
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={() => openEditor("crop")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-slate-400 hover:bg-slate-100 transition-colors"
                >
                  <Crop className="h-3.5 w-3.5" />
                  Crop
                </button>
                <button
                  type="button"
                  onClick={() => openEditor("bg-remove")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-slate-400 hover:bg-slate-100 transition-colors"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Hapus BG
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-500 leading-snug">
                Sketsa/gambar ini akan dianalisis sebagai acuan bentuk utama logo.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0] ?? null;
                void handleReferenceFile(file);
              }}
              disabled={isProcessingImage}
              className={`flex w-full flex-col items-center justify-center rounded-lg border border-dashed px-3 py-4 text-center transition-colors disabled:opacity-60 ${
                isDragging
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--line-strong)] bg-[var(--input-bg)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
              }`}
            >
              {isProcessingImage ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--ink)]" />
                  <span className="mt-1.5 text-xs font-medium text-[var(--ink)]">
                    Memproses gambar...
                  </span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-5 w-5 text-[var(--ink)]" />
                  <span className="mt-1.5 text-xs font-semibold text-[var(--ink)]">
                    Unggah atau tarik sketsa logo
                  </span>
                  <span className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                    PNG, JPG, WEBP · maks 10 MB
                  </span>
                </>
              )}
            </button>
          )}

          {uploadError && (
            <p
              role="alert"
              className="mt-1.5 rounded-md bg-white px-2.5 py-1.5 text-[11px] font-medium text-red-700"
            >
              {uploadError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="notes" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
            Catatan untuk Desainer <span className="font-normal text-[var(--ink-muted)]">(opsional)</span>
          </label>
          <textarea
            id="notes"
            rows={2}
            value={form.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Hindari warna merah, inspirasi garis tajam, dll."
            className="w-full resize-none rounded-lg border border-[var(--side-field-border)] bg-[var(--side-field-bg)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] transition-colors"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-white px-3.5 py-2.5 text-xs font-medium text-red-700 leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isGenerating || form.brandName.trim().length < 2}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menyusun Identitas...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Susun Identitas Brand
            </>
          )}
        </button>

        <div className="border-t border-[var(--line)] pt-4">
          <p className="text-xs font-medium text-[var(--ink-muted)] mb-2.5">Template Awal</p>
          <div className="space-y-1.5">
            {templates.map((tpl) => {
              const isSelected = activeBrandId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                      : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--line-strong)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-semibold truncate">{tpl.brandName}</div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">{tpl.industry}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                    {tpl.colorPalette.slice(0, 3).map((c) => (
                      <span
                        key={c.hex}
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* Cloud Account Footer inside Sidebar */}
      <div className="border-t border-[var(--line)] bg-[var(--surface-muted)] px-5 py-3.5">
        {!authReady ? (
          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Memeriksa akun cloud...
          </div>
        ) : user ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--ink)] truncate">
                  {user.displayName || user.email}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)] truncate">
                  {isSyncing
                    ? "Menyinkronkan..."
                    : activeBrandSynced
                    ? "Tersimpan di cloud"
                    : "Perubahan lokal"}
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                title="Keluar akun"
                className="rounded-md p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] transition-colors shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={onSaveToCloud}
              disabled={isSyncing}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--accent-soft)] disabled:opacity-60 transition-colors"
            >
              {isSyncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-[var(--accent)]" />
              )}
              {activeBrandSynced ? "Perbarui di Cloud" : "Simpan ke Cloud"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--accent-soft)] transition-colors"
          >
            <LogIn className="h-3.5 w-3.5" />
            Masuk Google untuk Cloud Sync
          </button>
        )}
      </div>

      <ReferenceImageEditorModal
        open={editorOpen}
        initialTab={editorTab}
        asset={form.referenceImage ?? null}
        onClose={() => setEditorOpen(false)}
        onApply={(updated) => {
          onChange({ referenceImage: updated });
        }}
      />
    </aside>
  );
}

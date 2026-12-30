import { useState } from "react";
import { Download, Edit3, Image as ImageIcon } from "lucide-react";
import type { BrandSystem, MockupProfile, PreviewSettings } from "../types/brand";
import { formatBrandText, getPaletteRoles, isLightColor } from "../utils/colorMath";
import { LogoLockup, LogoMark } from "./LogoRenderer";

interface MockupPreviewViewProps {
  brand: BrandSystem;
  settings: PreviewSettings;
  profile: MockupProfile;
  onProfileChange: (patch: Partial<MockupProfile>) => void;
  onOpenExportModal: () => void;
  onDownloadAvatar: () => void;
  onDownloadBanner: () => void;
}

export function MockupPreviewView({
  brand,
  settings,
  profile,
  onProfileChange,
  onOpenExportModal,
  onDownloadAvatar,
  onDownloadBanner,
}: MockupPreviewViewProps) {
  const [showEditor, setShowEditor] = useState(true);
  const concept = brand.concepts[settings.conceptIndex] ?? brand.concepts[0];
  const palette = getPaletteRoles(brand.colorPalette);
  const displayName = formatBrandText(brand.brandName, settings.casing);
  const primaryTextOnBrand = isLightColor(palette.primary) ? "#0F172A" : "#FFFFFF";
  const secondaryTextOnBrand = isLightColor(palette.primary)
    ? "rgba(15,23,42,0.72)"
    : "rgba(255,255,255,0.76)";

  const transforms = {
    rotationDeg: settings.rotationDeg,
    strokeScale: settings.strokeScale,
    markPadding: settings.markPadding,
    flipX: settings.flipX,
  };

  return (
    <div className="mx-auto max-w-[1220px] space-y-8 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <p className="text-xs text-[var(--ink-muted)]">
            Pratinjau Aplikasi Nyata · {concept.title} · {brand.industry}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
            Simulasi Media &amp; Social Kit
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] whitespace-nowrap"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {showEditor ? "Tutup Editor Kontak" : "Edit Kontak Mockup"}
          </button>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Export Brand Book PDF
          </button>
        </div>
      </div>

      {/* Inline Editable Mockup Contact Bar */}
      {showEditor && (
        <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-xs font-semibold text-[var(--ink)]">
              Data Kontak &amp; Akun Media Sosial (Live Update)
            </h2>
            <span className="text-[11px] text-[var(--ink-muted)]">
              Otomatis diterapkan ke kartu nama, kop surat, banner, dan PDF
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Nama Kontak</label>
              <input
                type="text"
                value={profile.contactName}
                onChange={(e) => onProfileChange({ contactName: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Jabatan / Peran</label>
              <input
                type="text"
                value={profile.contactRole}
                onChange={(e) => onProfileChange({ contactRole: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Email</label>
              <input
                type="email"
                value={profile.contactEmail}
                onChange={(e) => onProfileChange({ contactEmail: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Telepon</label>
              <input
                type="text"
                value={profile.contactPhone}
                onChange={(e) => onProfileChange({ contactPhone: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Website</label>
              <input
                type="text"
                value={profile.contactWebsite}
                onChange={(e) => onProfileChange({ contactWebsite: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Kota / Lokasi</label>
              <input
                type="text"
                value={profile.contactCity}
                onChange={(e) => onProfileChange({ contactCity: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Handle Sosmed</label>
              <input
                type="text"
                value={profile.socialHandle}
                onChange={(e) => onProfileChange({ socialHandle: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Bio Sosmed</label>
              <input
                type="text"
                value={profile.socialBio}
                onChange={(e) => onProfileChange({ socialBio: e.target.value })}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        </section>
      )}

      {/* Row 1: Business Card Pair + App Icons & Favicon Scale */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <section className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="text-sm font-semibold text-[var(--ink)]">01. Kartu Nama (85 × 55 mm)</h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">350 gsm · Matte</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              className="aspect-[1.58/1] flex flex-col items-center justify-center rounded-lg p-6 transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                backgroundColor: palette.primary,
                color: primaryTextOnBrand,
              }}
            >
              <LogoMark
                rawMarkup={concept.svgInnerMarkup}
                brand={brand}
                size={46}
                variant={isLightColor(palette.primary) ? "mono-dark" : "mono-light"}
                bgOverride={palette.primary}
                transforms={transforms}
              />
              <span
                className="mt-3 text-sm tracking-wider"
                style={{
                  fontFamily: `"${settings.fontFamily}", sans-serif`,
                  fontWeight: settings.fontWeight,
                  letterSpacing: `${settings.letterSpacingEm}em`,
                }}
              >
                {displayName}
              </span>
              {brand.tagline && (
                <span
                  className="mt-1 text-[9px] text-center truncate max-w-full"
                  style={{ color: secondaryTextOnBrand }}
                >
                  {brand.tagline}
                </span>
              )}
            </div>

            <div className="aspect-[1.58/1] flex flex-col justify-between rounded-lg border border-slate-200 bg-[#FCFBF8] p-5 text-slate-900">
              <div className="flex items-center justify-between">
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={24}
                  variant="color"
                  bgOverride="#FCFBF8"
                  transforms={transforms}
                />
                <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider truncate max-w-[100px]">
                  {profile.contactCity}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 truncate">{profile.contactName}</p>
                <p className="text-[10px] text-slate-500 truncate">{profile.contactRole}</p>
                <div className="mt-2.5 border-t border-slate-200 pt-2 space-y-0.5 font-mono text-[9.5px] text-slate-600 tabular-nums">
                  <p className="truncate">{profile.contactEmail}</p>
                  <p className="truncate">{profile.contactPhone}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="text-sm font-semibold text-[var(--ink)]">02. Ikon Aplikasi &amp; Favicon</h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">16px – 64px</span>
          </div>

          <div className="grid grid-cols-3 gap-4 items-end">
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-[20px]"
                style={{ backgroundColor: palette.primary }}
              >
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={44}
                  variant={isLightColor(palette.primary) ? "mono-dark" : "mono-light"}
                  bgOverride={palette.primary}
                  transforms={transforms}
                />
              </div>
              <span className="text-[11px] text-[var(--ink-muted)]">iOS Primer</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-[20px]"
                style={{ backgroundColor: palette.neutralDark }}
              >
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={44}
                  variant="mono-light"
                  bgOverride={palette.neutralDark}
                  transforms={transforms}
                />
              </div>
              <span className="text-[11px] text-[var(--ink-muted)]">Mode Gelap</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex h-20 w-20 items-center justify-center rounded-[20px] border border-slate-200 bg-white">
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={44}
                  variant="color"
                  bgOverride="#FFFFFF"
                  transforms={transforms}
                />
              </div>
              <span className="text-[11px] text-[var(--ink-muted)]">Latar Terang</span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <span className="text-xs text-[var(--ink-muted)]">Uji Skala Kecil</span>
            <div className="flex items-end gap-4">
              {[40, 28, 20, 16].map((sz) => (
                <div key={sz} className="flex flex-col items-center gap-1">
                  <div className="flex h-10 items-center justify-center">
                    <LogoMark
                      rawMarkup={concept.svgInnerMarkup}
                      brand={brand}
                      size={sz}
                      variant="color"
                      bgOverride="#FFFFFF"
                      transforms={transforms}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">{sz}px</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Live Social Media Kit (Instagram + LinkedIn/X Banner) */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">03. Live Social Media Kit</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Profil Instagram &amp; Banner Header LinkedIn / X siap diunduh sebagai PNG.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownloadAvatar}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] whitespace-nowrap"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Avatar 1080px
            </button>
            <button
              type="button"
              onClick={onDownloadBanner}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Banner 1500×500
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* Instagram Profile Card */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-[#FAFAFA] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full ring-2 ring-offset-2"
                  style={{
                    backgroundColor: palette.primary,
                    borderColor: palette.accent,
                  }}
                >
                  <LogoMark
                    rawMarkup={concept.svgInnerMarkup}
                    brand={brand}
                    size={34}
                    variant={isLightColor(palette.primary) ? "mono-dark" : "mono-light"}
                    bgOverride={palette.primary}
                    transforms={transforms}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{profile.socialHandle}</p>
                  <div className="mt-1 flex items-center gap-3 text-[10px] text-slate-600 tabular-nums">
                    <span><strong className="text-slate-900">48</strong> post</span>
                    <span><strong className="text-slate-900">12,4K</strong> pengikut</span>
                  </div>
                </div>
              </div>
              <div className="mt-3.5 space-y-0.5">
                <p className="text-xs font-semibold text-[var(--ink)]">{brand.brandName}</p>
                <p className="text-[11px] text-slate-600 leading-relaxed">{profile.socialBio}</p>
                <p className="font-mono text-[10.5px] text-blue-700 truncate">{profile.contactWebsite}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1.5">
              <div
                className="aspect-square rounded flex items-center justify-center"
                style={{ backgroundColor: palette.primary }}
              >
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={28}
                  variant={isLightColor(palette.primary) ? "mono-dark" : "mono-light"}
                  bgOverride={palette.primary}
                  transforms={transforms}
                />
              </div>
              <div
                className="aspect-square rounded flex items-center justify-center p-2 text-center"
                style={{ backgroundColor: palette.neutralLight }}
              >
                <span
                  className="text-[9px] font-bold leading-tight"
                  style={{
                    color: palette.neutralDark,
                    fontFamily: `"${settings.fontFamily}", sans-serif`,
                  }}
                >
                  {displayName}
                </span>
              </div>
              <div
                className="aspect-square rounded flex items-center justify-center"
                style={{ backgroundColor: palette.neutralDark }}
              >
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={26}
                  variant="mono-light"
                  bgOverride={palette.neutralDark}
                  transforms={transforms}
                />
              </div>
            </div>
          </div>

          {/* LinkedIn / X Wide Banner Card */}
          <div className="lg:col-span-8 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
              className="relative flex flex-1 min-h-[170px] items-center justify-between overflow-hidden px-8 py-6"
              style={{ backgroundColor: palette.neutralDark }}
            >
              <div
                className="absolute inset-x-0 top-0 h-2"
                style={{ backgroundColor: palette.primary }}
              />
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full opacity-20"
                style={{ backgroundColor: palette.primary }}
              />
              <div className="relative flex items-center gap-5">
                <LogoMark
                  rawMarkup={concept.svgInnerMarkup}
                  brand={brand}
                  size={56}
                  variant="mono-light"
                  bgOverride={palette.neutralDark}
                  transforms={transforms}
                  className="shrink-0"
                />
                <div>
                  <p
                    className="text-xl sm:text-2xl text-white"
                    style={{
                      fontFamily: `"${settings.fontFamily}", sans-serif`,
                      fontWeight: settings.fontWeight,
                      letterSpacing: `${settings.letterSpacingEm}em`,
                    }}
                  >
                    {displayName}
                  </p>
                  <p className="mt-1 text-xs text-slate-300 max-w-md">{brand.tagline}</p>
                  <p
                    className="mt-2 font-mono text-[11px]"
                    style={{ color: palette.accent }}
                  >
                    {profile.socialHandle} · {profile.contactWebsite}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4 px-6 pb-4 pt-3">
              <div className="flex items-end gap-3.5">
                <div
                  className="-mt-10 relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-4 border-white"
                  style={{ backgroundColor: palette.primary }}
                >
                  <LogoMark
                    rawMarkup={concept.svgInnerMarkup}
                    brand={brand}
                    size={32}
                    variant={isLightColor(palette.primary) ? "mono-dark" : "mono-light"}
                    bgOverride={palette.primary}
                    transforms={transforms}
                  />
                </div>
                <div className="pb-0.5">
                  <p className="text-sm font-bold text-slate-900">{brand.brandName}</p>
                  <p className="text-xs text-[var(--ink-muted)]">{brand.industry} · {profile.contactCity}</p>
                </div>
              </div>
              <span className="hidden sm:inline-block rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                {profile.contactEmail}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Row 3: Website Header Live Preview */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-sm font-semibold text-[var(--ink)]">04. Header Situs Web &amp; Navigasi</h2>
          <span className="font-mono text-xs text-slate-400">{profile.contactWebsite}</span>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <div className="ml-3 flex-1 max-w-xs rounded bg-white px-2.5 py-0.5 font-mono text-[11px] text-slate-500 truncate">
              https://{profile.contactWebsite}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-6 bg-white px-6 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <LogoMark
                rawMarkup={concept.svgInnerMarkup}
                brand={brand}
                size={28}
                variant="color"
                bgOverride="#FFFFFF"
                transforms={transforms}
              />
              <span
                className="text-base text-slate-900 whitespace-nowrap"
                style={{
                  fontFamily: `"${settings.fontFamily}", sans-serif`,
                  fontWeight: settings.fontWeight,
                  letterSpacing: `${settings.letterSpacingEm}em`,
                }}
              >
                {displayName}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-6 text-xs font-medium text-slate-600">
              <span>Tentang</span>
              <span>Karya</span>
              <span>Layanan</span>
              <span>Jurnal</span>
            </div>
            <span
              className="rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: palette.primary,
                color: primaryTextOnBrand,
              }}
            >
              Hubungi Kami
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 px-6 py-10 bg-white">
            <div className="md:col-span-7 flex flex-col justify-center">
              <p className="text-xs text-slate-500 mb-2">{brand.brandArchetype}</p>
              <h3
                className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight"
                style={{
                  fontFamily: `"${settings.fontFamily}", sans-serif`,
                  textWrap: "balance",
                }}
              >
                {brand.philosophy.headline}
              </h3>
              <p className="mt-3 text-sm text-slate-600 max-w-xl leading-relaxed">
                {brand.positioningStatement}
              </p>
            </div>
            <div
              className="md:col-span-5 flex items-center justify-center rounded-lg p-8 min-h-[160px]"
              style={{ backgroundColor: palette.neutralLight }}
            >
              <LogoLockup
                brand={brand}
                settings={{ ...settings, showTagline: true }}
                lockupOverride="stacked"
                scaleFactor={0.78}
                bgOverride={palette.neutralLight}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Row 4: Letterhead + Packaging Label & Monochrome */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <section className="lg:col-span-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--ink)]">05. Kop Surat Resmi (A4)</h2>
            <span className="font-mono text-xs text-slate-400">210 × 297 mm</span>
          </div>
          <div className="flex-1 rounded-lg border border-slate-200 bg-[#FFFFFF] p-6 flex flex-col justify-between min-h-[250px]">
            <div>
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <LogoMark
                    rawMarkup={concept.svgInnerMarkup}
                    brand={brand}
                    size={28}
                    variant="color"
                    bgOverride="#FFFFFF"
                    transforms={transforms}
                  />
                  <div>
                    <p
                      className="text-xs font-bold text-slate-900"
                      style={{
                        fontFamily: `"${settings.fontFamily}", sans-serif`,
                        letterSpacing: `${settings.letterSpacingEm}em`,
                      }}
                    >
                      {displayName}
                    </p>
                    <p className="text-[10px] text-slate-500">{brand.industry}</p>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-slate-400 tabular-nums">No. 014 / XII / 2026</span>
              </div>
              <div className="mt-5 space-y-2.5">
                <div className="h-2.5 w-1/3 rounded bg-slate-200" />
                <div className="h-2 w-full rounded bg-slate-100" />
                <div className="h-2 w-11/12 rounded bg-slate-100" />
                <div className="h-2 w-4/5 rounded bg-slate-100" />
                <div className="pt-2 h-2 w-full rounded bg-slate-100" />
                <div className="h-2 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
              <span className="truncate">{profile.contactWebsite} · {profile.contactEmail}</span>
              <span className="shrink-0 ml-2">{profile.contactCity}</span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--ink)]">06. Label Kemasan &amp; Monokrom</h2>
            <span className="font-mono text-xs text-slate-400">Uji Kontras</span>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-4 min-h-[250px]">
            <div className="rounded-lg border border-slate-200 bg-paper-grain p-5 flex flex-col items-center justify-between text-center">
              <span className="font-mono text-[9.5px] tracking-widest text-slate-400 uppercase">
                Edisi Utama
              </span>
              <LogoLockup
                brand={brand}
                settings={{ ...settings, showTagline: false }}
                lockupOverride="emblem"
                variant="mono-dark"
                scaleFactor={0.6}
                bgOverride="#f7f4ee"
              />
              <span className="text-[10px] text-slate-500">Kertas Katun · Cetak Blind</span>
            </div>

            <div className="flex flex-col gap-3">
              <div
                className="flex-1 rounded-lg flex flex-col items-center justify-center p-4"
                style={{ backgroundColor: palette.neutralDark }}
              >
                <LogoLockup
                  brand={brand}
                  settings={{ ...settings, showTagline: false }}
                  lockupOverride="stacked"
                  variant="mono-light"
                  scaleFactor={0.54}
                  bgOverride={palette.neutralDark}
                />
                <span className="mt-2 font-mono text-[9.5px] text-slate-300">Invert Putih</span>
              </div>
              <div className="flex-1 rounded-lg flex flex-col items-center justify-center p-4 border border-slate-200 bg-white">
                <LogoLockup
                  brand={brand}
                  settings={{ ...settings, showTagline: false }}
                  lockupOverride="horizontal"
                  variant="mono-dark"
                  scaleFactor={0.5}
                  bgOverride="#FFFFFF"
                />
                <span className="mt-2 font-mono text-[9.5px] text-slate-400">Satu Warna Hitam</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

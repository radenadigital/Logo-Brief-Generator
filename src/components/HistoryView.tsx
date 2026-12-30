import { useMemo, useState } from "react";
import { ArrowUpRight, CloudUpload, LogIn, Search, Trash2 } from "lucide-react";
import type { User } from "firebase/auth";
import type { BrandSystem } from "../types/brand";
import { formatDateId } from "../utils/colorMath";
import { LogoMark } from "./LogoRenderer";

interface HistoryViewProps {
  records: BrandSystem[];
  activeBrandId: string;
  user: User | null;
  isSyncing: boolean;
  localUnsyncedCount: number;
  onSignIn: () => void;
  onImportLocalToCloud: () => void;
  onOpenRecord: (record: BrandSystem) => void;
  onDeleteRecord: (record: BrandSystem) => void;
  onGoToStudio: () => void;
}

export function HistoryView({
  records,
  activeBrandId,
  user,
  isSyncing,
  localUnsyncedCount,
  onSignIn,
  onImportLocalToCloud,
  onOpenRecord,
  onDeleteRecord,
  onGoToStudio,
}: HistoryViewProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.brandName.toLowerCase().includes(q) ||
        r.industry.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q)
    );
  }, [records, query]);

  return (
    <div className="mx-auto max-w-[1140px] px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <p className="text-xs text-[var(--ink-muted)]">
            {user ? `Sinkron Cloud · ${user.email}` : "Penyimpanan Lokal Browser"} ·{" "}
            <span className="tabular-nums">{records.length}</span> identitas tersimpan
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
            Riwayat Brand &amp; Konsep
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {user && localUnsyncedCount > 0 && (
            <button
              type="button"
              onClick={onImportLocalToCloud}
              disabled={isSyncing}
              className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              Sinkronkan {localUnsyncedCount} Arsip Lokal
            </button>
          )}
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau industri..."
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </div>
        </div>
      </div>

      {/* Sign-in Prompt Banner (Only when signed out) */}
      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">
              Sinkronkan semua brand kit lintas perangkat
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Masuk dengan akun Google untuk menyimpan revisi logo, brief, dan pengaturan PDF di cloud secara privat.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
          >
            <LogIn className="h-3.5 w-3.5" />
            Masuk dengan Google
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-[var(--ink)]">
            {records.length === 0 ? "Belum ada identitas brand tersimpan" : "Pencarian tidak ditemukan"}
          </p>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            {records.length === 0
              ? "Setiap brand yang Anda buat lewat generator akan tersimpan otomatis agar mudah dibuka kembali dan diekspor ulang."
              : "Coba gunakan kata kunci nama brand atau sektor industri lain."}
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="mt-5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors"
          >
            Buat Identitas Baru
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((record) => {
            const isActive = record.id === activeBrandId;
            const firstConcept = record.concepts[0];
            return (
              <article
                key={record.id}
                className={`flex flex-col rounded-xl border bg-[var(--surface)] p-5 transition-colors ${
                  isActive ? "border-[var(--accent)]/50" : "border-[var(--line)] hover:border-[var(--line-strong)]"
                }`}
              >
                <div className="flex h-28 items-center justify-center rounded-lg bg-[var(--surface-muted)] bg-drafting-grid">
                  {firstConcept && (
                    <LogoMark
                      rawMarkup={firstConcept.svgInnerMarkup}
                      brand={record}
                      size={72}
                      variant="color"
                      bgOverride="#F8FAFC"
                    />
                  )}
                </div>
                <div className="mt-4 flex-1">
                  <p className="text-xs text-[var(--ink-muted)]">
                    {record.syncedToCloud ? "Cloud" : "Lokal"} ·{" "}
                    {record.source === "ai" ? "Buatan AI" : "Template"} ·{" "}
                    {formatDateId(record.createdAt)}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[var(--ink)] truncate">
                    {record.brandName}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)] truncate">{record.industry}</p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {record.colorPalette.map((c) => (
                      <span
                        key={c.hex}
                        className="h-4 w-4 rounded-sm border border-slate-900/10"
                        style={{ backgroundColor: c.hex }}
                        title={`${c.name} ${c.hex}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(record)}
                    className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap"
                  >
                    {isActive ? "Sedang Dibuka" : "Buka Studio"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(record)}
                    aria-label={`Hapus ${record.brandName}`}
                    className="rounded p-1.5 text-[var(--ink-muted)] hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

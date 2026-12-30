import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { BriefDocumentView } from "./components/BriefDocumentView";
import { GeneratorPanel } from "./components/GeneratorPanel";
import { HistoryView } from "./components/HistoryView";
import { MockupPreviewView } from "./components/MockupPreviewView";
import { PdfExportModal } from "./components/PdfExportModal";
import { StudioCanvas } from "./components/StudioCanvas";
import { STARTER_TEMPLATES } from "./data/starterTemplates";
import { STUDIO_THEMES } from "./data/themePresets";
import {
  deleteCloudBrandKit,
  listCloudBrandKits,
  saveCloudBrandKit,
} from "./lib/cloudStore";
import { auth, googleProvider } from "./lib/firebase";
import {
  AVAILABLE_LOGO_FONTS,
  createDefaultMockupProfile,
  createDefaultPdfOptions,
  LOGO_STYLES,
  PALETTE_MOODS,
  type BrandSystem,
  type GeneratorFormInput,
  type MockupProfile,
  type PdfExportOptions,
  type PreviewSettings,
  type StudioTab,
  type StudioTheme,
} from "./types/brand";
import {
  downloadBrandJson,
  downloadPngLogo,
  downloadSocialAvatarPng,
  downloadSocialBannerPng,
  downloadSvgLogo,
  exportBrandBookPdf,
} from "./utils/exportStudio";

const STORAGE_KEY_HISTORY = "bentuk_brand_history_v1";
const STORAGE_KEY_THEME = "bentuk_studio_theme_v1";

function loadStudioTheme(): StudioTheme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_THEME);
    if (raw === "light" || raw === "wolverine" || raw === "lantern" || raw === "yellow") return raw;
  } catch {
    // ignore
  }
  return "wolverine";
}

function deriveSettingsFromBrand(brand: BrandSystem): PreviewSettings {
  if (brand.previewSettings) {
    return {
      ...brand.previewSettings,
      rotationDeg: brand.previewSettings.rotationDeg ?? 0,
      strokeScale: brand.previewSettings.strokeScale ?? 1,
      markPadding: brand.previewSettings.markPadding ?? 0,
      flipX: Boolean(brand.previewSettings.flipX),
    };
  }

  const allowedFont = AVAILABLE_LOGO_FONTS.some(
    (f) => f.name.toLowerCase() === brand.typography.displayFont.toLowerCase()
  )
    ? AVAILABLE_LOGO_FONTS.find(
        (f) => f.name.toLowerCase() === brand.typography.displayFont.toLowerCase()
      )!.name
    : "Bricolage Grotesque";

  const weightNum = parseInt(brand.typography.displayWeight, 10);
  const trackingNum = parseFloat(brand.typography.letterSpacing);
  const firstLockup = brand.concepts[0]?.recommendedLockup ?? "horizontal";

  return {
    conceptIndex: 0,
    lockup: ["horizontal", "stacked", "emblem", "mark", "wordmark"].includes(firstLockup)
      ? firstLockup
      : "horizontal",
    surface: "light",
    showGrid: false,
    showTagline: Boolean(brand.tagline),
    fontFamily: allowedFont,
    fontWeight: Number.isFinite(weightNum) ? weightNum : 700,
    letterSpacingEm: Number.isFinite(trackingNum)
      ? Math.max(-0.05, Math.min(0.22, trackingNum))
      : 0.04,
    casing:
      brand.typography.casing === "uppercase" || brand.typography.casing === "lowercase"
        ? brand.typography.casing
        : "original",
    iconScale: 1,
    gapPx: 20,
    monochrome: false,
    rotationDeg: 0,
    strokeScale: 1,
    markPadding: 0,
    flipX: false,
  };
}

function loadLocalHistory(): BrandSystem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>("studio");
  const [studioTheme, setStudioTheme] = useState<StudioTheme>(() => loadStudioTheme());
  const [localHistory, setLocalHistory] = useState<BrandSystem[]>(() => loadLocalHistory());
  const [cloudHistory, setCloudHistory] = useState<BrandSystem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const [activeBrand, setActiveBrand] = useState<BrandSystem>(() => STARTER_TEMPLATES[0]);
  const [settings, setSettings] = useState<PreviewSettings>(() =>
    deriveSettingsFromBrand(STARTER_TEMPLATES[0])
  );
  const [mockupProfile, setMockupProfile] = useState<MockupProfile>(() =>
    createDefaultMockupProfile(STARTER_TEMPLATES[0])
  );
  const [pdfOptions, setPdfOptions] = useState<PdfExportOptions>(() =>
    createDefaultPdfOptions(STARTER_TEMPLATES[0].brandName)
  );
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  const [form, setForm] = useState<GeneratorFormInput>({
    brandName: "",
    tagline: "",
    industry: "",
    values: "",
    audience: "",
    logoStyle: LOGO_STYLES[0],
    paletteMood: PALETTE_MOODS[0],
    language: "id",
    notes: "",
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const dirtyRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Apply studio theme attribute cleanly
  useEffect(() => {
    if (studioTheme === "light") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", studioTheme);
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, studioTheme);
    } catch {
      // ignore
    }
  }, [studioTheme]);

  // Persist local history
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(localHistory.slice(0, 20)));
    } catch {
      // Ignore storage quota errors
    }
  }, [localHistory]);

  // Auth listener + initial cloud fetch
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setIsSyncing(true);
        try {
          const kits = await listCloudBrandKits(nextUser.uid);
          setCloudHistory(kits);
        } catch (err) {
          console.error(err);
          showToast("Gagal memuat arsip cloud. Periksa koneksi Anda.");
        } finally {
          setIsSyncing(false);
        }
      } else {
        setCloudHistory([]);
      }
    });
    return unsub;
  }, [showToast]);

  // Merged history view (Cloud prioritized by id over local)
  const combinedHistory = useMemo(() => {
    const map = new Map<string, BrandSystem>();
    cloudHistory.forEach((c) => map.set(c.id, { ...c, syncedToCloud: true }));
    localHistory.forEach((l) => {
      if (!map.has(l.id)) {
        map.set(l.id, { ...l, syncedToCloud: false });
      }
    });
    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
    );
  }, [cloudHistory, localHistory]);

  const localUnsyncedCount = useMemo(() => {
    const cloudIds = new Set(cloudHistory.map((c) => c.id));
    return localHistory.filter((l) => !cloudIds.has(l.id)).length;
  }, [cloudHistory, localHistory]);

  const isActiveBrandSynced = useMemo(
    () => Boolean(user && cloudHistory.some((c) => c.id === activeBrand.id)),
    [user, cloudHistory, activeBrand.id]
  );

  // Debounced auto-save for already-cloud-synced documents only (respects quota)
  useEffect(() => {
    if (!user || !isActiveBrandSynced || !dirtyRef.current) return;
    const timer = setTimeout(async () => {
      dirtyRef.current = false;
      setIsSyncing(true);
      try {
        await saveCloudBrandKit(activeBrand, settings, mockupProfile, pdfOptions, false);
        setCloudHistory((prev) =>
          prev.map((c) =>
            c.id === activeBrand.id
              ? {
                  ...activeBrand,
                  previewSettings: settings,
                  mockupProfile,
                  pdfOptions,
                  syncedToCloud: true,
                  updatedAt: new Date().toISOString(),
                }
              : c
          )
        );
      } catch (err) {
        console.error(err);
      } finally {
        setIsSyncing(false);
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, [user, isActiveBrandSynced, activeBrand, settings, mockupProfile, pdfOptions]);

  const syncLocalHistoryUpdate = useCallback((updated: BrandSystem) => {
    setLocalHistory((prev) => {
      const idx = prev.findIndex((r) => r.id === updated.id);
      if (idx === -1) return prev;
      const copy = [...prev];
      copy[idx] = updated;
      return copy;
    });
  }, []);

  const handleSettingsChange = useCallback((patch: Partial<PreviewSettings>) => {
    dirtyRef.current = true;
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleProfileChange = useCallback((patch: Partial<MockupProfile>) => {
    dirtyRef.current = true;
    setMockupProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const handlePdfOptionsChange = useCallback((next: PdfExportOptions) => {
    dirtyRef.current = true;
    setPdfOptions(next);
  }, []);

  const handleUpdateColor = useCallback(
    (index: number, hex: string) => {
      dirtyRef.current = true;
      setActiveBrand((prev) => {
        const nextPalette = prev.colorPalette.map((item, i) =>
          i === index ? { ...item, hex } : item
        );
        const updated = { ...prev, colorPalette: nextPalette };
        syncLocalHistoryUpdate(updated);
        return updated;
      });
    },
    [syncLocalHistoryUpdate]
  );

  const handleUpdateColorField = useCallback(
    (index: number, patch: Partial<BrandSystem["colorPalette"][number]>) => {
      dirtyRef.current = true;
      setActiveBrand((prev) => {
        const nextPalette = prev.colorPalette.map((item, i) =>
          i === index ? { ...item, ...patch } : item
        );
        const updated = { ...prev, colorPalette: nextPalette };
        syncLocalHistoryUpdate(updated);
        return updated;
      });
    },
    [syncLocalHistoryUpdate]
  );

  const handleUpdateBrandField = useCallback(
    (patch: Partial<BrandSystem>) => {
      dirtyRef.current = true;
      setActiveBrand((prev) => {
        const updated = { ...prev, ...patch };
        syncLocalHistoryUpdate(updated);
        return updated;
      });
    },
    [syncLocalHistoryUpdate]
  );

  const loadBrandIntoStudio = useCallback((brand: BrandSystem) => {
    dirtyRef.current = false;
    setActiveBrand(brand);
    setSettings(deriveSettingsFromBrand(brand));
    setMockupProfile(brand.mockupProfile || createDefaultMockupProfile(brand));
    setPdfOptions(brand.pdfOptions || createDefaultPdfOptions(brand.brandName));
    setGenError(null);
    setRefineError(null);
    setActiveTab("studio");
  }, []);

  const handleSelectTemplate = useCallback(
    (tpl: BrandSystem) => {
      loadBrandIntoStudio(tpl);
      showToast(`Template "${tpl.brandName}" dimuat.`);
    },
    [loadBrandIntoStudio, showToast]
  );

  const handleSelectTheme = useCallback(
    (theme: StudioTheme, applyPaletteToLogo: boolean) => {
      setStudioTheme(theme);
      const preset = STUDIO_THEMES.find((t) => t.id === theme);
      if (preset) {
        if (applyPaletteToLogo) {
          setForm((prev) => ({ ...prev, paletteMood: preset.paletteMood }));
          dirtyRef.current = true;
          setActiveBrand((prev) => {
            const updated = {
              ...prev,
              colorPalette: preset.brandPalette.map((s) => ({ ...s })),
            };
            syncLocalHistoryUpdate(updated);
            return updated;
          });
          showToast(`Palet ${preset.label} diterapkan ke logo.`);
          return;
        }
        showToast(`Tema header & footer ${preset.label} aktif.`);
      }
    },
    [showToast, syncLocalHistoryUpdate]
  );

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast("Berhasil masuk dengan akun Google.");
    } catch (err) {
      console.error(err);
      showToast("Login Google dibatalkan atau gagal.");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast("Berhasil keluar dari akun cloud.");
    } catch {
      showToast("Gagal keluar akun.");
    }
  };

  const handleSaveToCloud = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    setIsSyncing(true);
    try {
      const targetId = isActiveBrandSynced
        ? activeBrand.id
        : activeBrand.source === "template"
        ? `brand-${Date.now()}`
        : activeBrand.id;
      const toSave: BrandSystem = {
        ...activeBrand,
        id: targetId,
        ownerId: user.uid,
        syncedToCloud: true,
        updatedAt: new Date().toISOString(),
      };
      const isNew = !cloudHistory.some((c) => c.id === targetId);
      const savedId = await saveCloudBrandKit(toSave, settings, mockupProfile, pdfOptions, isNew);
      const finalized: BrandSystem = {
        ...toSave,
        id: savedId,
        previewSettings: settings,
        mockupProfile,
        pdfOptions,
        syncedToCloud: true,
      };
      dirtyRef.current = false;
      setActiveBrand(finalized);
      setCloudHistory((prev) => {
        const filtered = prev.filter((c) => c.id !== savedId);
        return [finalized, ...filtered];
      });
      showToast(`"${finalized.brandName}" tersimpan di cloud.`);
    } catch (err) {
      console.error(err);
      showToast("Gagal menyimpan ke cloud. Silakan coba lagi.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleImportLocalToCloud = async () => {
    if (!user) return;
    const cloudIds = new Set(cloudHistory.map((c) => c.id));
    const toImport = localHistory.filter((l) => !cloudIds.has(l.id));
    if (toImport.length === 0) return;
    setIsSyncing(true);
    try {
      const imported: BrandSystem[] = [];
      for (const item of toImport.slice(0, 10)) {
        const ps = deriveSettingsFromBrand(item);
        const mp = item.mockupProfile || createDefaultMockupProfile(item);
        const po = item.pdfOptions || createDefaultPdfOptions(item.brandName);
        const savedId = await saveCloudBrandKit(item, ps, mp, po, true);
        imported.push({
          ...item,
          id: savedId,
          ownerId: user.uid,
          syncedToCloud: true,
          previewSettings: ps,
          mockupProfile: mp,
          pdfOptions: po,
        });
      }
      setCloudHistory((prev) => [...imported, ...prev]);
      showToast(`${imported.length} arsip lokal disinkronkan ke cloud.`);
    } catch (err) {
      console.error(err);
      showToast("Gagal menyinkronkan sebagian arsip lokal.");
    } finally {
      setIsSyncing(false);
    }
  };

  const safeParseJsonResponse = async (res: Response, fallbackError: string) => {
    const raw = await res.text();
    try {
      return raw ? JSON.parse(raw) : {};
    } catch {
      if (res.status === 413) {
        throw new Error(
          "Ukuran gambar sketsa terlalu besar untuk dikirim. Coba Crop atau gunakan file lebih kecil."
        );
      }
      if (res.status === 504 || res.status === 408) {
        throw new Error(
          "Permintaan melebihi batas waktu server. Silakan coba lagi."
        );
      }
      throw new Error(
        raw.trim().startsWith("<")
          ? `${fallbackError} (server mengembalikan HTTP ${res.status}). Silakan coba lagi.`
          : fallbackError
      );
    }
  };

  const handleGenerate = async () => {
    setGenError(null);
    setIsGenerating(true);
    try {
      const { referenceImage, ...textFields } = form;
      const payload = {
        ...textFields,
        referenceImage: referenceImage
          ? {
              mimeType: referenceImage.mimeType,
              data: referenceImage.base64Data,
              fileName: referenceImage.fileName,
            }
          : null,
      };
      const res = await fetch("/api/generate-brand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await safeParseJsonResponse(
        res,
        "Gagal menghubungi server generator."
      );
      if (!res.ok) {
        throw new Error(data?.error || "Gagal menghubungi server generator.");
      }

      const newBrand: BrandSystem = {
        ...data,
        id: `brand-${Date.now()}`,
        createdAt: new Date().toISOString(),
        source: "ai",
        language: form.language,
      };
      const nextSettings = deriveSettingsFromBrand(newBrand);
      const nextProfile = createDefaultMockupProfile(newBrand);
      const nextPdf = createDefaultPdfOptions(newBrand.brandName);

      dirtyRef.current = false;
      setActiveBrand(newBrand);
      setSettings(nextSettings);
      setMockupProfile(nextProfile);
      setPdfOptions(nextPdf);
      setLocalHistory((prev) => [newBrand, ...prev]);
      setActiveTab("studio");

      if (user) {
        try {
          await saveCloudBrandKit(newBrand, nextSettings, nextProfile, nextPdf, true);
          const synced = {
            ...newBrand,
            ownerId: user.uid,
            syncedToCloud: true,
            previewSettings: nextSettings,
            mockupProfile: nextProfile,
            pdfOptions: nextPdf,
          };
          setActiveBrand(synced);
          setCloudHistory((prev) => [synced, ...prev]);
          showToast(`Identitas "${newBrand.brandName}" disusun & disimpan ke cloud.`);
          return;
        } catch {
          // Still keep local copy
        }
      }

      showToast(`Identitas "${newBrand.brandName}" berhasil disusun.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat menyusun identitas.";
      setGenError(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefineConcept = async (instruction: string) => {
    setRefineError(null);
    setIsRefining(true);
    try {
      const currentConcept =
        activeBrand.concepts[settings.conceptIndex] ?? activeBrand.concepts[0];
      const res = await fetch("/api/refine-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: activeBrand.brandName,
          industry: activeBrand.industry,
          currentTitle: currentConcept.title,
          currentSvg: currentConcept.svgInnerMarkup,
          instruction,
          language: activeBrand.language,
        }),
      });
      const data = await safeParseJsonResponse(
        res,
        "Gagal merevisi simbol logo."
      );
      if (!res.ok) {
        throw new Error(data?.error || "Gagal merevisi simbol logo.");
      }

      dirtyRef.current = true;
      setActiveBrand((prev) => {
        const nextConcepts = prev.concepts.map((c, i) =>
          i === settings.conceptIndex
            ? {
                ...c,
                title: data.title || c.title,
                styleLabel: data.styleLabel || c.styleLabel,
                svgInnerMarkup: data.svgInnerMarkup || c.svgInnerMarkup,
                summary: data.summary || c.summary,
                geometryRationale: data.geometryRationale || c.geometryRationale,
                keyTraits: Array.isArray(data.keyTraits) ? data.keyTraits : c.keyTraits,
              }
            : c
        );
        const updated = { ...prev, concepts: nextConcepts };
        syncLocalHistoryUpdate(updated);
        return updated;
      });
      showToast("Simbol logo berhasil direvisi.");
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : "Gagal merevisi simbol.");
    } finally {
      setIsRefining(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportBrandBookPdf(activeBrand, settings, pdfOptions, mockupProfile);
      setPdfModalOpen(false);
      showToast(`Brand Book PDF "${activeBrand.brandName}" berhasil diunduh.`);
    } catch (err) {
      console.error(err);
      showToast("Gagal membuat file PDF. Coba lagi beberapa saat.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadSvg = () => {
    downloadSvgLogo(activeBrand, settings);
    showToast("File vektor SVG diunduh.");
  };

  const handleDownloadPng = async () => {
    try {
      await downloadPngLogo(activeBrand, settings);
      showToast("Gambar PNG resolusi tinggi diunduh.");
    } catch {
      showToast("Gagal mengekspor PNG.");
    }
  };

  const handleDownloadAvatar = async () => {
    try {
      await downloadSocialAvatarPng(activeBrand, settings);
      showToast("Avatar sosial 1080×1080 PNG diunduh.");
    } catch {
      showToast("Gagal mengekspor avatar.");
    }
  };

  const handleDownloadBanner = async () => {
    try {
      await downloadSocialBannerPng(activeBrand, settings, mockupProfile);
      showToast("Banner sosial 1500×500 PNG diunduh.");
    } catch {
      showToast("Gagal mengekspor banner.");
    }
  };

  const handleExportJson = () => {
    downloadBrandJson({
      ...activeBrand,
      previewSettings: settings,
      mockupProfile,
      pdfOptions,
    });
    showToast("Brief JSON berhasil diunduh.");
  };

  const handleDeleteRecord = async (record: BrandSystem) => {
    setLocalHistory((prev) => prev.filter((item) => item.id !== record.id));
    if (user && record.syncedToCloud) {
      try {
        await deleteCloudBrandKit(record.id);
        setCloudHistory((prev) => prev.filter((item) => item.id !== record.id));
      } catch (err) {
        console.error(err);
        showToast("Gagal menghapus dari cloud.");
        return;
      }
    }
    showToast("Arsip brand dihapus.");
  };

  const navItems: Array<{ id: StudioTab; label: string }> = [
    { id: "studio", label: "Studio" },
    { id: "preview", label: "Pratinjau" },
    { id: "brief", label: "Brief" },
    { id: "history", label: "Riwayat" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)]">
      {/* Strict 3-Zone Top Bar Contract — Themed Chrome */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 sm:gap-8 border-b border-[var(--chrome-line)] bg-[var(--chrome-bg)] px-4 sm:px-6 backdrop-blur-xs transition-colors">
        <button
          type="button"
          onClick={() => setActiveTab("studio")}
          className="flex items-center gap-3 shrink-0"
          aria-label="Logo & Brand Generator"
        >
          <img
            src="/assets/aistudio/logo-radena-header.png"
            alt="Radena Digital"
            className="header-brand-logo h-7 sm:h-8 w-auto object-contain shrink-0 transition-[filter]"
          />
          <span
            className="hidden md:block h-5 w-px bg-[var(--chrome-line)]"
            aria-hidden="true"
          />
          <span className="hidden md:inline font-display text-base font-bold tracking-tight text-[var(--chrome-ink)] whitespace-nowrap">
            Logo &amp; Brand Generator
          </span>
        </button>

        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-4 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "text-[var(--chrome-ink)]"
                    : "text-[var(--chrome-muted)] hover:text-[var(--chrome-ink)]"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--chrome-accent)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setPdfModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-[var(--chrome-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--chrome-accent-ink)] transition-colors hover:bg-[var(--chrome-accent-hover)] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export PDF
        </button>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col">
        {activeTab === "studio" && (
          <div className="flex flex-1 flex-col lg:flex-row">
            <GeneratorPanel
              form={form}
              onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
              onSubmit={handleGenerate}
              isGenerating={isGenerating}
              errorMessage={genError}
              templates={STARTER_TEMPLATES}
              activeBrandId={activeBrand.id}
              onSelectTemplate={handleSelectTemplate}
              studioTheme={studioTheme}
              onSelectTheme={handleSelectTheme}
              user={user}
              authReady={authReady}
              isSyncing={isSyncing}
              activeBrandSynced={isActiveBrandSynced}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onSaveToCloud={handleSaveToCloud}
            />
            <StudioCanvas
              brand={activeBrand}
              settings={settings}
              onSettingsChange={handleSettingsChange}
              onUpdateColor={handleUpdateColor}
              onUpdateBrandField={handleUpdateBrandField}
              onRefineConcept={handleRefineConcept}
              isRefining={isRefining}
              refineError={refineError}
              onDownloadSvg={handleDownloadSvg}
              onDownloadPng={handleDownloadPng}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          </div>
        )}

        {activeTab === "preview" && (
          <MockupPreviewView
            brand={activeBrand}
            settings={settings}
            profile={mockupProfile}
            onProfileChange={handleProfileChange}
            onOpenExportModal={() => setPdfModalOpen(true)}
            onDownloadAvatar={handleDownloadAvatar}
            onDownloadBanner={handleDownloadBanner}
          />
        )}

        {activeTab === "brief" && (
          <BriefDocumentView
            brand={activeBrand}
            settings={settings}
            onUpdateColor={handleUpdateColor}
            onUpdateColorField={handleUpdateColorField}
            onUpdateBrandField={handleUpdateBrandField}
            onOpenExportModal={() => setPdfModalOpen(true)}
            onExportJson={handleExportJson}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            records={combinedHistory}
            activeBrandId={activeBrand.id}
            user={user}
            isSyncing={isSyncing}
            localUnsyncedCount={localUnsyncedCount}
            onSignIn={handleSignIn}
            onImportLocalToCloud={handleImportLocalToCloud}
            onOpenRecord={(record) => {
              loadBrandIntoStudio(record);
              showToast(`Membuka kembali "${record.brandName}".`);
            }}
            onDeleteRecord={handleDeleteRecord}
            onGoToStudio={() => setActiveTab("studio")}
          />
        )}
      </main>

      {/* Themed Footer matching Header Chrome */}
      <footer className="border-t border-[var(--chrome-line)] bg-[var(--chrome-bg)] px-6 py-4 text-xs transition-colors">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--chrome-muted)]">
            <span className="font-display font-semibold text-[var(--chrome-ink)]">
              Logo &amp; Brand Generator
            </span>
            <span aria-hidden="true">·</span>
            <span>Filosofi, Palet Warna &amp; Brief Desainer</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://mesindigital.web.id"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--chrome-ink)] underline decoration-[var(--chrome-line)] underline-offset-4 transition-colors hover:text-[var(--chrome-accent)] hover:decoration-[var(--chrome-accent)]"
            >
              mesindigital.web.id
            </a>
          </div>
          <div className="flex items-center gap-3">
            {STUDIO_THEMES.map((t) => {
              const active = studioTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTheme(t.id, false)}
                  className={`flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active
                      ? "font-semibold text-[var(--chrome-accent)]"
                      : "text-[var(--chrome-muted)] hover:text-[var(--chrome-ink)]"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20 ring-1 ring-white/25"
                    style={{ backgroundColor: t.swatchPrimary }}
                  />
                  {t.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </footer>

      <PdfExportModal
        open={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        brand={activeBrand}
        options={pdfOptions}
        onChange={handlePdfOptionsChange}
        onExportPdf={handleExportPdf}
        onDownloadSvg={handleDownloadSvg}
        onDownloadPng={handleDownloadPng}
        onDownloadJson={handleExportJson}
        isExporting={isExportingPdf}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

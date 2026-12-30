import { useEffect, useRef, useState } from "react";
import {
  Check,
  Crop,
  Eraser,
  Loader2,
  Pipette,
  RotateCcw,
  X,
} from "lucide-react";
import type { ReferenceImageAsset } from "../types/brand";
import {
  cropImageAsset,
  detectBackgroundColorFromUrl,
  formatBytes,
  removeBackgroundAsset,
  removeBackgroundCanvas,
  rgbToHex,
  sampleColorAtNormalizedPoint,
  type CropRectNorm,
  type RgbColor,
} from "../utils/imageUpload";

export type EditorTabMode = "crop" | "bg-remove";

interface ReferenceImageEditorModalProps {
  open: boolean;
  initialTab: EditorTabMode;
  asset: ReferenceImageAsset | null;
  onClose: () => void;
  onApply: (updated: ReferenceImageAsset) => void;
}

const DEFAULT_CROP: CropRectNorm = { x: 0.08, y: 0.08, width: 0.84, height: 0.84 };
const MIN_CROP_SIZE = 0.1;

type DragMode = "move" | "nw" | "ne" | "sw" | "se" | null;

export function ReferenceImageEditorModal({
  open,
  initialTab,
  asset,
  onClose,
  onApply,
}: ReferenceImageEditorModalProps) {
  const [tab, setTab] = useState<EditorTabMode>(initialTab);
  const [workingAsset, setWorkingAsset] = useState<ReferenceImageAsset | null>(asset);
  const [crop, setCrop] = useState<CropRectNorm>(DEFAULT_CROP);
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const [bgColor, setBgColor] = useState<RgbColor>({ r: 255, g: 255, b: 255 });
  const [tolerance, setTolerance] = useState<number>(28);
  const [removeInterior, setRemoveInterior] = useState<boolean>(false);
  const [trimTransparent, setTrimTransparent] = useState<boolean>(true);
  const [bgPreviewUrl, setBgPreviewUrl] = useState<string | null>(null);
  const [bgPreviewSize, setBgPreviewSize] = useState<{ w: number; h: number } | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [pickingColor, setPickingColor] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const cropStageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startCrop: CropRectNorm;
  } | null>(null);

  useEffect(() => {
    if (!open || !asset) return;
    setTab(initialTab);
    setWorkingAsset(asset);
    setCrop(DEFAULT_CROP);
    setAspectRatio(null);
    setTolerance(28);
    setRemoveInterior(false);
    setTrimTransparent(true);
    setPickingColor(false);
    setErrorMsg(null);
    setStatusNote(null);
    setBgPreviewUrl(null);
    setBgPreviewSize(null);

    void detectBackgroundColorFromUrl(asset.dataUrl).then((detected) => {
      setBgColor(detected);
    });
  }, [open, asset, initialTab]);

  // Update live preview for Background Removal tab
  useEffect(() => {
    if (!open || !workingAsset || tab !== "bg-remove") return;
    let cancelled = false;
    setIsPreviewLoading(true);
    const timer = window.setTimeout(() => {
      void removeBackgroundCanvas(workingAsset.dataUrl, {
        targetColor: bgColor,
        tolerance,
        removeInterior,
        trimTransparent,
      })
        .then((canvas) => {
          if (cancelled) return;
          setBgPreviewUrl(canvas.toDataURL("image/png"));
          setBgPreviewSize({ w: canvas.width, h: canvas.height });
        })
        .catch((err) => {
          if (cancelled) return;
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memproses pratinjau."
          );
        })
        .finally(() => {
          if (!cancelled) setIsPreviewLoading(false);
        });
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, workingAsset, tab, bgColor, tolerance, removeInterior, trimTransparent]);

  if (!open || !workingAsset || !asset) return null;

  const isDirtyFromOriginal = workingAsset.dataUrl !== asset.dataUrl;

  const applyAspectPreset = (ratio: number | null) => {
    setAspectRatio(ratio);
    if (!ratio) {
      setCrop(DEFAULT_CROP);
      return;
    }
    const imgRatio = workingAsset.width / Math.max(1, workingAsset.height);
    // Normalized crop box ratio relative to image box
    const normRatio = ratio / imgRatio;
    let w = 0.84;
    let h = w / normRatio;
    if (h > 0.88) {
      h = 0.88;
      w = h * normRatio;
    }
    if (w > 0.92) {
      w = 0.92;
      h = w / normRatio;
    }
    setCrop({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      width: Math.max(MIN_CROP_SIZE, Math.min(1, w)),
      height: Math.max(MIN_CROP_SIZE, Math.min(1, h)),
    });
  };

  const handleCropPointerDown = (
    e: React.PointerEvent,
    mode: DragMode
  ) => {
    if (!mode) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const handleCropPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const stage = cropStageRef.current;
    if (!drag || !stage) return;

    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dx = (e.clientX - drag.startX) / rect.width;
    const dy = (e.clientY - drag.startY) / rect.height;
    const s = drag.startCrop;
    const imgRatio = workingAsset.width / Math.max(1, workingAsset.height);
    const normRatio = aspectRatio ? aspectRatio / imgRatio : null;

    let next: CropRectNorm = { ...s };

    if (drag.mode === "move") {
      next.x = Math.max(0, Math.min(1 - s.width, s.x + dx));
      next.y = Math.max(0, Math.min(1 - s.height, s.y + dy));
    } else if (drag.mode === "se") {
      let w = Math.max(MIN_CROP_SIZE, Math.min(1 - s.x, s.width + dx));
      let h = normRatio ? w / normRatio : Math.max(MIN_CROP_SIZE, Math.min(1 - s.y, s.height + dy));
      if (s.y + h > 1) {
        h = 1 - s.y;
        if (normRatio) w = h * normRatio;
      }
      if (h < MIN_CROP_SIZE) {
        h = MIN_CROP_SIZE;
        if (normRatio) w = h * normRatio;
      }
      next = { x: s.x, y: s.y, width: w, height: h };
    } else if (drag.mode === "nw") {
      const right = s.x + s.width;
      const bottom = s.y + s.height;
      let x = Math.max(0, Math.min(right - MIN_CROP_SIZE, s.x + dx));
      let w = right - x;
      let h = normRatio ? w / normRatio : Math.max(MIN_CROP_SIZE, Math.min(bottom, bottom - (s.y + dy)));
      if (bottom - h < 0) {
        h = bottom;
        if (normRatio) w = h * normRatio;
      }
      if (h < MIN_CROP_SIZE) {
        h = MIN_CROP_SIZE;
        if (normRatio) w = h * normRatio;
      }
      next = { x: right - w, y: bottom - h, width: w, height: h };
    } else if (drag.mode === "ne") {
      const bottom = s.y + s.height;
      let w = Math.max(MIN_CROP_SIZE, Math.min(1 - s.x, s.width + dx));
      let h = normRatio ? w / normRatio : Math.max(MIN_CROP_SIZE, Math.min(bottom, bottom - (s.y + dy)));
      if (bottom - h < 0) {
        h = bottom;
        if (normRatio) w = h * normRatio;
      }
      if (h < MIN_CROP_SIZE) {
        h = MIN_CROP_SIZE;
        if (normRatio) w = h * normRatio;
      }
      next = { x: s.x, y: bottom - h, width: w, height: h };
    } else if (drag.mode === "sw") {
      const right = s.x + s.width;
      let x = Math.max(0, Math.min(right - MIN_CROP_SIZE, s.x + dx));
      let w = right - x;
      let h = normRatio ? w / normRatio : Math.max(MIN_CROP_SIZE, Math.min(1 - s.y, s.height + dy));
      if (s.y + h > 1) {
        h = 1 - s.y;
        if (normRatio) w = h * normRatio;
      }
      if (h < MIN_CROP_SIZE) {
        h = MIN_CROP_SIZE;
        if (normRatio) w = h * normRatio;
      }
      next = { x: right - w, y: s.y, width: w, height: h };
    }

    setCrop(next);
  };

  const handleCropPointerUp = () => {
    dragRef.current = null;
  };

  const handleApplyCropStep = async (): Promise<ReferenceImageAsset | null> => {
    setErrorMsg(null);
    setIsSaving(true);
    try {
      const cropped = await cropImageAsset(
        workingAsset.dataUrl,
        crop,
        workingAsset.fileName
      );
      setWorkingAsset(cropped);
      setCrop({ x: 0, y: 0, width: 1, height: 1 });
      setStatusNote(`Area dipotong (${cropped.width}×${cropped.height} px).`);
      return cropped;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memotong gambar.");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyBgStep = async (): Promise<ReferenceImageAsset | null> => {
    setErrorMsg(null);
    setIsSaving(true);
    try {
      const cleaned = await removeBackgroundAsset(
        workingAsset.dataUrl,
        {
          targetColor: bgColor,
          tolerance,
          removeInterior,
          trimTransparent,
        },
        workingAsset.fileName
      );
      setWorkingAsset(cleaned);
      setStatusNote(
        `Latar dihapus (${cleaned.width}×${cleaned.height} px · transparan).`
      );
      return cleaned;
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menghapus latar belakang."
      );
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndClose = async () => {
    let result: ReferenceImageAsset | null = workingAsset;
    if (tab === "crop") {
      const cropChanged =
        crop.x > 0.005 ||
        crop.y > 0.005 ||
        crop.width < 0.995 ||
        crop.height < 0.995;
      if (cropChanged) {
        result = await handleApplyCropStep();
      }
    } else if (tab === "bg-remove") {
      result = await handleApplyBgStep();
    }
    if (result) {
      onApply(result);
      onClose();
    }
  };

  const handlePickColorClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pickingColor) return;
    const imgEl = e.currentTarget.querySelector("img");
    if (!imgEl) return;
    const rect = imgEl.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const normY = (e.clientY - rect.top) / Math.max(1, rect.height);
    if (normX < 0 || normX > 1 || normY < 0 || normY > 1) return;
    const sampled = await sampleColorAtNormalizedPoint(
      workingAsset.dataUrl,
      normX,
      normY
    );
    setBgColor(sampled);
    setPickingColor(false);
    setStatusNote(`Warna latar disampel: ${rgbToHex(sampled)}`);
  };

  const cropPxW = Math.max(1, Math.round(crop.width * workingAsset.width));
  const cropPxH = Math.max(1, Math.round(crop.height * workingAsset.height));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Editor Sketsa & Bahan Logo"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Edit Sketsa / Bahan Logo
            </h3>
            <p className="text-xs text-slate-500 truncate max-w-md">
              {workingAsset.fileName} · {workingAsset.width}×{workingAsset.height} px ·{" "}
              {formatBytes(workingAsset.sizeBytes)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5">
          <div className="flex items-center gap-5" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "crop"}
              onClick={() => {
                setTab("crop");
                setPickingColor(false);
                setErrorMsg(null);
              }}
              className={`relative flex items-center gap-1.5 py-3 text-xs font-semibold transition-colors ${
                tab === "crop"
                  ? "text-slate-900"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Crop className="h-3.5 w-3.5" />
              Crop (Potong)
              {tab === "crop" && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#7e22ce]" />
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "bg-remove"}
              onClick={() => {
                setTab("bg-remove");
                setErrorMsg(null);
              }}
              className={`relative flex items-center gap-1.5 py-3 text-xs font-semibold transition-colors ${
                tab === "bg-remove"
                  ? "text-slate-900"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              Hapus Background
              {tab === "bg-remove" && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#7e22ce]" />
              )}
            </button>
          </div>

          {isDirtyFromOriginal && (
            <button
              type="button"
              onClick={() => {
                setWorkingAsset(asset);
                setCrop(DEFAULT_CROP);
                setStatusNote("Dikembalikan ke gambar asli.");
                void detectBackgroundColorFromUrl(asset.dataUrl).then(setBgColor);
              }}
              className="flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-3 w-3" />
              Kembalikan Asli
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === "crop" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-500 mr-1">
                    Rasio:
                  </span>
                  {[
                    { label: "Bebas", val: null },
                    { label: "1:1", val: 1 },
                    { label: "4:3", val: 4 / 3 },
                    { label: "16:9", val: 16 / 9 },
                  ].map((opt) => {
                    const active = aspectRatio === opt.val;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => applyAspectPreset(opt.val)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? "border-[#7e22ce] bg-[#f5f3ff] text-[#6b21a8]"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="tabular-nums font-mono text-slate-600">
                    {cropPxW} × {cropPxH} px
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAspectRatio(null);
                      setCrop({ x: 0, y: 0, width: 1, height: 1 });
                    }}
                    className="font-medium text-slate-500 hover:text-slate-900"
                  >
                    Area Penuh
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleApplyCropStep()}
                    disabled={isSaving}
                    className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    Terapkan Crop
                  </button>
                </div>
              </div>

              <div className="bg-checkerboard flex items-center justify-center rounded-xl border border-slate-200 p-4 min-h-[280px] select-none">
                <div
                  ref={cropStageRef}
                  onPointerMove={handleCropPointerMove}
                  onPointerUp={handleCropPointerUp}
                  onPointerCancel={handleCropPointerUp}
                  className="relative inline-block max-h-[380px] touch-none"
                >
                  <img
                    src={workingAsset.dataUrl}
                    alt="Pratinjau crop"
                    draggable={false}
                    className="block max-h-[380px] max-w-full object-contain pointer-events-none"
                  />

                  {/* Dim outside area using box-shadow */}
                  <div
                    onPointerDown={(e) => handleCropPointerDown(e, "move")}
                    className="absolute cursor-move border-2 border-[#a855f7] shadow-[0_0_0_9999px_rgba(10,8,18,0.6)]"
                    style={{
                      left: `${crop.x * 100}%`,
                      top: `${crop.y * 100}%`,
                      width: `${crop.width * 100}%`,
                      height: `${crop.height * 100}%`,
                    }}
                  >
                    {/* Rule of thirds guides */}
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                      <span className="border-r border-b border-white/40" />
                      <span className="border-r border-b border-white/40" />
                      <span className="border-b border-white/40" />
                      <span className="border-r border-b border-white/40" />
                      <span className="border-r border-b border-white/40" />
                      <span className="border-b border-white/40" />
                      <span className="border-r border-white/40" />
                      <span className="border-r border-white/40" />
                      <span />
                    </div>

                    {/* Corner resize handles */}
                    {(["nw", "ne", "sw", "se"] as const).map((corner) => {
                      const posClass =
                        corner === "nw"
                          ? "-left-1.5 -top-1.5 cursor-nwse-resize"
                          : corner === "ne"
                          ? "-right-1.5 -top-1.5 cursor-nesw-resize"
                          : corner === "sw"
                          ? "-left-1.5 -bottom-1.5 cursor-nesw-resize"
                          : "-right-1.5 -bottom-1.5 cursor-nwse-resize";
                      return (
                        <button
                          key={corner}
                          type="button"
                          aria-label={`Ubah ukuran ${corner}`}
                          onPointerDown={(e) => handleCropPointerDown(e, corner)}
                          className={`absolute h-3.5 w-3.5 rounded-sm border-2 border-white bg-[#7e22ce] shadow ${posClass}`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Geser kotak untuk memindahkan area potong, atau tarik keempat sudut untuk mengubah ukuran.
              </p>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_240px]">
                {/* Live Transparent Preview */}
                <div
                  onClick={handlePickColorClick}
                  className={`bg-checkerboard relative flex min-h-[280px] items-center justify-center rounded-xl border p-4 ${
                    pickingColor
                      ? "cursor-crosshair border-[#7e22ce] ring-2 ring-[#a855f7]/30"
                      : "border-slate-200"
                  }`}
                >
                  {isPreviewLoading && (
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-xs">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Memproses...
                    </div>
                  )}
                  <img
                    src={pickingColor ? workingAsset.dataUrl : bgPreviewUrl || workingAsset.dataUrl}
                    alt="Pratinjau hapus background"
                    className="max-h-[360px] max-w-full object-contain"
                  />
                  {pickingColor && (
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md bg-slate-900 px-3 py-1 text-[11px] font-medium text-white shadow">
                      Klik warna latar pada gambar
                    </span>
                  )}
                </div>

                {/* Controls */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-slate-800">
                        Warna Latar
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {rgbToHex(bgColor)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-7 w-7 shrink-0 rounded-md border border-slate-300 shadow-inner"
                        style={{ backgroundColor: rgbToHex(bgColor) }}
                      />
                      <button
                        type="button"
                        onClick={() => setPickingColor((prev) => !prev)}
                        className={`flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                          pickingColor
                            ? "border-[#7e22ce] bg-[#7e22ce] text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Pipette className="h-3 w-3" />
                        {pickingColor ? "Pilih..." : "Pipet"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPickingColor(false);
                          void detectBackgroundColorFromUrl(
                            workingAsset.dataUrl
                          ).then((c) => {
                            setBgColor(c);
                            setStatusNote(`Warna sudut terdeteksi: ${rgbToHex(c)}`);
                          });
                        }}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Auto
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="bgTolerance" className="font-semibold text-slate-800">
                        Toleransi
                      </label>
                      <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                        {tolerance}%
                      </span>
                    </div>
                    <input
                      id="bgTolerance"
                      type="range"
                      min={5}
                      max={95}
                      value={tolerance}
                      onChange={(e) => setTolerance(Number(e.target.value))}
                      className="w-full accent-[#7e22ce]"
                    />
                    <p className="mt-1 text-[11px] text-slate-500 leading-snug">
                      Naikkan jika masih ada sisa pinggiran latar di tepi garis.
                    </p>
                  </div>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={removeInterior}
                      onChange={(e) => setRemoveInterior(e.target.checked)}
                      className="mt-0.5 accent-[#7e22ce]"
                    />
                    <span className="text-[11px] text-slate-700 leading-snug">
                      <strong>Hapus area di dalam bentuk</strong> (cocok untuk lubang huruf O, R, A).
                    </span>
                  </label>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={trimTransparent}
                      onChange={(e) => setTrimTransparent(e.target.checked)}
                      className="mt-0.5 accent-[#7e22ce]"
                    />
                    <span className="text-[11px] text-slate-700 leading-snug">
                      Pangkas ruang transparan berlebih di sekeliling logo.
                    </span>
                  </label>

                  {bgPreviewSize && (
                    <div className="border-t border-slate-200 pt-2.5 text-[11px] text-slate-500 tabular-nums">
                      Ukuran hasil: {bgPreviewSize.w} × {bgPreviewSize.h} px (PNG transparan)
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleApplyBgStep()}
                    disabled={isSaving}
                    className="w-full rounded-md bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    Terapkan ke Kanvas
                  </button>
                </div>
              </div>
            </>
          )}

          {statusNote && (
            <p className="text-xs font-medium text-emerald-700">{statusNote}</p>
          )}
          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {errorMsg}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void handleSaveAndClose()}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7e22ce] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6b21a8] disabled:opacity-60 transition-colors"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            Simpan &amp; Gunakan
          </button>
        </div>
      </div>
    </div>
  );
}

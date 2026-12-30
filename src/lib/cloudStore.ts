import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  createDefaultMockupProfile,
  createDefaultPdfOptions,
  type BrandSystem,
  type MockupProfile,
  type PdfExportOptions,
  type PreviewSettings,
} from "../types/brand";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

const COLLECTION_NAME = "brandKits";

function clampStr(val: unknown, maxLen: number): string {
  const str = typeof val === "string" ? val : "";
  return str.slice(0, maxLen);
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 100);
  return cleaned || `brand-${Date.now()}`;
}

function buildFirestorePayload(
  brand: BrandSystem,
  ownerId: string,
  previewSettings: PreviewSettings,
  mockupProfile: MockupProfile,
  pdfOptions: PdfExportOptions,
  includeCreatedAt: boolean
) {
  const concepts = brand.concepts.slice(0, 5).map((c) => ({
    id: clampStr(c.id || `c-${Date.now()}`, 64),
    title: clampStr(c.title, 120),
    styleLabel: clampStr(c.styleLabel, 80),
    svgInnerMarkup: clampStr(c.svgInnerMarkup, 12000),
    summary: clampStr(c.summary, 600),
    geometryRationale: clampStr(c.geometryRationale, 800),
    keyTraits: Array.isArray(c.keyTraits)
      ? c.keyTraits.slice(0, 8).map((t) => clampStr(t, 60))
      : [],
    recommendedLockup: clampStr(c.recommendedLockup || "horizontal", 24),
  }));

  const colorPalette = brand.colorPalette.slice(0, 8).map((swatch) => ({
    role: clampStr(swatch.role, 40),
    name: clampStr(swatch.name, 80),
    hex: clampStr(swatch.hex, 12),
    usagePercent: Number.isFinite(swatch.usagePercent) ? swatch.usagePercent : 20,
    psychology: clampStr(swatch.psychology, 300),
    usageGuide: clampStr(swatch.usageGuide, 300),
  }));

  const basePayload = {
    brandName: clampStr(brand.brandName.trim() || "Brand Baru", 120),
    tagline: clampStr(brand.tagline, 240),
    industry: clampStr(brand.industry, 160),
    positioningStatement: clampStr(brand.positioningStatement, 1500),
    brandArchetype: clampStr(brand.brandArchetype, 160),
    language: brand.language === "en" ? "en" : "id",
    concepts,
    philosophy: {
      headline: clampStr(brand.philosophy.headline, 300),
      narrative: clampStr(brand.philosophy.narrative, 2500),
      emotionalCore: clampStr(brand.philosophy.emotionalCore, 600),
      symbolBreakdown: (brand.philosophy.symbolBreakdown || []).slice(0, 10).map((row) => ({
        element: clampStr(row.element, 120),
        meaning: clampStr(row.meaning, 500),
        visualRole: clampStr(row.visualRole, 400),
      })),
      taglineSuggestions: (brand.philosophy.taglineSuggestions || [])
        .slice(0, 8)
        .map((s) => clampStr(s, 180)),
    },
    colorPalette,
    typography: {
      displayFont: clampStr(brand.typography.displayFont, 60),
      bodyFont: clampStr(brand.typography.bodyFont, 60),
      displayWeight: clampStr(brand.typography.displayWeight, 12),
      letterSpacing: clampStr(brand.typography.letterSpacing, 12),
      casing:
        brand.typography.casing === "uppercase" || brand.typography.casing === "lowercase"
          ? brand.typography.casing
          : "original",
      rationale: clampStr(brand.typography.rationale, 800),
      hierarchyNote: clampStr(brand.typography.hierarchyNote, 800),
    },
    designerBrief: {
      projectObjective: clampStr(brand.designerBrief.projectObjective, 1200),
      targetAudience: clampStr(brand.designerBrief.targetAudience, 1000),
      visualDirection: clampStr(brand.designerBrief.visualDirection, 1000),
      toneOfVoice: (brand.designerBrief.toneOfVoice || []).slice(0, 12).map((t) => clampStr(t, 60)),
      gridAndProportion: clampStr(brand.designerBrief.gridAndProportion, 1000),
      clearSpaceRule: clampStr(brand.designerBrief.clearSpaceRule, 600),
      minimumSizePrint: clampStr(brand.designerBrief.minimumSizePrint, 160),
      minimumSizeDigital: clampStr(brand.designerBrief.minimumSizeDigital, 160),
      dos: (brand.designerBrief.dos || []).slice(0, 12).map((d) => clampStr(d, 300)),
      donts: (brand.designerBrief.donts || []).slice(0, 12).map((d) => clampStr(d, 300)),
      deliverables: (brand.designerBrief.deliverables || []).slice(0, 12).map((deliv) => ({
        category: clampStr(deliv.category, 80),
        items: clampStr(deliv.items, 300),
        format: clampStr(deliv.format, 80),
      })),
      productionNotes: clampStr(brand.designerBrief.productionNotes, 1200),
    },
    previewSettings: {
      conceptIndex: Math.max(0, Math.min(4, previewSettings.conceptIndex)),
      lockup: clampStr(previewSettings.lockup, 20),
      surface: clampStr(previewSettings.surface, 20),
      showGrid: Boolean(previewSettings.showGrid),
      showTagline: Boolean(previewSettings.showTagline),
      fontFamily: clampStr(previewSettings.fontFamily, 60),
      fontWeight: previewSettings.fontWeight,
      letterSpacingEm: previewSettings.letterSpacingEm,
      casing: clampStr(previewSettings.casing, 16),
      iconScale: previewSettings.iconScale,
      gapPx: previewSettings.gapPx,
      monochrome: Boolean(previewSettings.monochrome),
      rotationDeg: previewSettings.rotationDeg,
      strokeScale: previewSettings.strokeScale,
      markPadding: previewSettings.markPadding,
      flipX: Boolean(previewSettings.flipX),
    },
    mockupProfile: {
      contactName: clampStr(mockupProfile.contactName, 120),
      contactRole: clampStr(mockupProfile.contactRole, 120),
      contactEmail: clampStr(mockupProfile.contactEmail, 160),
      contactPhone: clampStr(mockupProfile.contactPhone, 60),
      contactWebsite: clampStr(mockupProfile.contactWebsite, 160),
      contactCity: clampStr(mockupProfile.contactCity, 120),
      socialHandle: clampStr(mockupProfile.socialHandle, 80),
      socialBio: clampStr(mockupProfile.socialBio, 240),
    },
    pdfOptions: {
      coverStyle: clampStr(pdfOptions.coverStyle, 20),
      agencyName: clampStr(pdfOptions.agencyName, 120),
      clientName: clampStr(pdfOptions.clientName, 120),
      versionLabel: clampStr(pdfOptions.versionLabel, 60),
      sections: {
        cover: Boolean(pdfOptions.sections.cover),
        philosophy: Boolean(pdfOptions.sections.philosophy),
        colors: Boolean(pdfOptions.sections.colors),
        typography: Boolean(pdfOptions.sections.typography),
        brief: Boolean(pdfOptions.sections.brief),
        socialKit: Boolean(pdfOptions.sections.socialKit),
      },
    },
    updatedAt: serverTimestamp(),
  };

  if (includeCreatedAt) {
    return {
      ...basePayload,
      ownerId: clampStr(ownerId, 128),
      source: brand.source === "template" ? "template" : "ai",
      createdAt: serverTimestamp(),
    };
  }
  return {
    ...basePayload,
    ownerId: clampStr(ownerId, 128),
    source: brand.source === "template" ? "template" : "ai",
  };
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === "string") return val;
  return new Date().toISOString();
}

export async function listCloudBrandKits(uid: string): Promise<BrandSystem[]> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("ownerId", "==", uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const records: BrandSystem[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const brandName = String(data.brandName || "Untitled");
      const tagline = String(data.tagline || "");
      const industry = String(data.industry || "");
      records.push({
        id: docSnap.id,
        ownerId: String(data.ownerId || uid),
        brandName,
        tagline,
        industry,
        positioningStatement: String(data.positioningStatement || ""),
        brandArchetype: String(data.brandArchetype || ""),
        language: data.language === "en" ? "en" : "id",
        source: data.source === "template" ? "template" : "ai",
        syncedToCloud: true,
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
        concepts: Array.isArray(data.concepts) ? data.concepts : [],
        philosophy: data.philosophy || {
          headline: "",
          narrative: "",
          emotionalCore: "",
          symbolBreakdown: [],
          taglineSuggestions: [],
        },
        colorPalette: Array.isArray(data.colorPalette) ? data.colorPalette : [],
        typography: data.typography || {
          displayFont: "Bricolage Grotesque",
          bodyFont: "Plus Jakarta Sans",
          displayWeight: "700",
          letterSpacing: "0.04",
          casing: "original",
          rationale: "",
          hierarchyNote: "",
        },
        designerBrief: data.designerBrief || {
          projectObjective: "",
          targetAudience: "",
          visualDirection: "",
          toneOfVoice: [],
          gridAndProportion: "",
          clearSpaceRule: "",
          minimumSizePrint: "",
          minimumSizeDigital: "",
          dos: [],
          donts: [],
          deliverables: [],
          productionNotes: "",
        },
        previewSettings: data.previewSettings,
        mockupProfile:
          data.mockupProfile || createDefaultMockupProfile({ brandName, tagline, industry }),
        pdfOptions: data.pdfOptions || createDefaultPdfOptions(brandName),
      });
    });
    records.sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
    );
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function saveCloudBrandKit(
  brand: BrandSystem,
  previewSettings: PreviewSettings,
  mockupProfile: MockupProfile,
  pdfOptions: PdfExportOptions,
  isNewDocument: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error("Silakan masuk dengan Google untuk menyimpan ke cloud.");
  }
  const safeId = sanitizeDocId(brand.id);
  const path = `${COLLECTION_NAME}/${safeId}`;
  try {
    if (isNewDocument) {
      const payload = buildFirestorePayload(
        brand,
        uid,
        previewSettings,
        mockupProfile,
        pdfOptions,
        true
      );
      await setDoc(doc(db, COLLECTION_NAME, safeId), payload);
    } else {
      const payload = buildFirestorePayload(
        brand,
        uid,
        previewSettings,
        mockupProfile,
        pdfOptions,
        false
      );
      // Exclude immutable keys from updateDoc call
      const { ownerId: _o, source: _s, ...updatable } = payload;
      await updateDoc(doc(db, COLLECTION_NAME, safeId), updatable);
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      isNewDocument ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function deleteCloudBrandKit(brandId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(brandId);
  const path = `${COLLECTION_NAME}/${safeId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

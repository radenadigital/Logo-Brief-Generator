export type LockupMode = "horizontal" | "stacked" | "emblem" | "mark" | "wordmark";

export type CanvasSurface = "light" | "dark" | "primary" | "checker" | "paper";

export type ColorModeVariant = "color" | "mono-dark" | "mono-light";

export type StudioTab = "studio" | "preview" | "brief" | "history";

export type BrandLanguage = "id" | "en";

export type StudioTheme = "light" | "wolverine" | "lantern" | "yellow";

export type PdfCoverStyle = "minimal" | "dark" | "brand";

export interface LogoConcept {
  id: string;
  title: string;
  styleLabel: string;
  svgInnerMarkup: string;
  summary: string;
  geometryRationale: string;
  keyTraits: string[];
  recommendedLockup: LockupMode;
}

export interface SymbolBreakdownItem {
  element: string;
  meaning: string;
  visualRole: string;
}

export interface LogoPhilosophy {
  headline: string;
  narrative: string;
  emotionalCore: string;
  symbolBreakdown: SymbolBreakdownItem[];
  taglineSuggestions: string[];
}

export interface ColorSwatch {
  role: string;
  name: string;
  hex: string;
  usagePercent: number;
  psychology: string;
  usageGuide: string;
}

export interface TypographySpec {
  displayFont: string;
  bodyFont: string;
  displayWeight: string;
  letterSpacing: string;
  casing: "original" | "uppercase" | "lowercase";
  rationale: string;
  hierarchyNote: string;
}

export interface DeliverableItem {
  category: string;
  items: string;
  format: string;
}

export interface DesignerBrief {
  projectObjective: string;
  targetAudience: string;
  visualDirection: string;
  toneOfVoice: string[];
  gridAndProportion: string;
  clearSpaceRule: string;
  minimumSizePrint: string;
  minimumSizeDigital: string;
  dos: string[];
  donts: string[];
  deliverables: DeliverableItem[];
  productionNotes: string;
}

export interface MockupProfile {
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  contactWebsite: string;
  contactCity: string;
  socialHandle: string;
  socialBio: string;
}

export interface PdfSectionsConfig {
  cover: boolean;
  philosophy: boolean;
  colors: boolean;
  typography: boolean;
  brief: boolean;
  socialKit: boolean;
}

export interface PdfExportOptions {
  coverStyle: PdfCoverStyle;
  agencyName: string;
  clientName: string;
  versionLabel: string;
  sections: PdfSectionsConfig;
}

export interface PreviewSettings {
  conceptIndex: number;
  lockup: LockupMode;
  surface: CanvasSurface;
  showGrid: boolean;
  showTagline: boolean;
  fontFamily: string;
  fontWeight: number;
  letterSpacingEm: number;
  casing: "original" | "uppercase" | "lowercase";
  iconScale: number;
  gapPx: number;
  monochrome: boolean;
  rotationDeg: number;
  strokeScale: number;
  markPadding: number;
  flipX: boolean;
}

export interface BrandSystem {
  id: string;
  ownerId?: string;
  createdAt: string;
  updatedAt?: string;
  source: "template" | "ai";
  syncedToCloud?: boolean;
  language: BrandLanguage;
  brandName: string;
  tagline: string;
  industry: string;
  positioningStatement: string;
  brandArchetype: string;
  concepts: LogoConcept[];
  philosophy: LogoPhilosophy;
  colorPalette: ColorSwatch[];
  typography: TypographySpec;
  designerBrief: DesignerBrief;
  previewSettings?: PreviewSettings;
  mockupProfile?: MockupProfile;
  pdfOptions?: PdfExportOptions;
}

export interface ReferenceImageAsset {
  dataUrl: string;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  base64Data: string;
  fileName: string;
  sizeBytes: number;
  width: number;
  height: number;
}

export interface GeneratorFormInput {
  brandName: string;
  tagline: string;
  industry: string;
  values: string;
  audience: string;
  logoStyle: string;
  paletteMood: string;
  language: BrandLanguage;
  notes: string;
  referenceImage?: ReferenceImageAsset | null;
}

export function createDefaultMockupProfile(brand: Pick<BrandSystem, "brandName" | "tagline" | "industry">): MockupProfile {
  const slug = brand.brandName.toLowerCase().replace(/[^a-z0-9]/g, "") || "brand";
  return {
    contactName: "Raka Pratama",
    contactRole: "Creative Director",
    contactEmail: `halo@${slug}.id`,
    contactPhone: "+62 812 0000 1988",
    contactWebsite: `${slug}.id`,
    contactCity: "Jakarta · Indonesia",
    socialHandle: `@${slug}.studio`,
    socialBio: brand.tagline || brand.industry || "Brand & Design Studio",
  };
}

export function createDefaultPdfOptions(brandName: string): PdfExportOptions {
  return {
    coverStyle: "minimal",
    agencyName: "Bentuk Studio",
    clientName: brandName,
    versionLabel: "v1.0 — Final",
    sections: {
      cover: true,
      philosophy: true,
      colors: true,
      typography: true,
      brief: true,
      socialKit: true,
    },
  };
}

export const AVAILABLE_LOGO_FONTS: Array<{
  name: string;
  category: string;
}> = [
  { name: "Bricolage Grotesque", category: "Neo-Grotesque" },
  { name: "Plus Jakarta Sans", category: "Geometric Sans" },
  { name: "Outfit", category: "Modern Sans" },
  { name: "DM Sans", category: "Clean Sans" },
  { name: "Archivo", category: "Industrial Sans" },
  { name: "Fraunces", category: "Editorial Serif" },
  { name: "Playfair Display", category: "Luxury Serif" },
  { name: "Cormorant Garamond", category: "Classic Serif" },
  { name: "Cinzel", category: "Architectural Serif" },
];

export const LOGO_STYLES = [
  "Simbol Geometris",
  "Monogram Huruf",
  "Emblem Minimalis",
  "Abstrak Modern",
  "Wordmark Tipografi",
];

export const PALETTE_MOODS = [
  "Yellow Wolverine (Kuning & Karbon)",
  "Green Lantern (Zamrud & Kosmik)",
  "Yellow (Kuning Cerah & Karbon)",
  "Modern Korporat",
  "Elegan & Monokrom",
  "Hangat & Organik",
  "Berani & Kontemporer",
  "Tenang & Editorial",
  "Teknologi Presisi",
];

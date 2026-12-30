import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY belum tersedia di server. Silakan periksa panel Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function extractGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage =
    error instanceof Error ? error.message : String(error || "Unknown error");
  if (rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("403")) {
    return {
      status: 403,
      message:
        "Kunci API Gemini tidak valid atau akses ditolak. Periksa API key Anda di panel Settings > Secrets.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    return {
      status: 429,
      message:
        "Kuota API Gemini sedang penuh (429). Coba lagi beberapa saat atau periksa tier API key di Settings > Secrets.",
    };
  }
  if (rawMessage.includes("GEMINI_API_KEY belum tersedia")) {
    return { status: 500, message: rawMessage };
  }
  return {
    status: 502,
    message: `Gagal menghasilkan identitas brand: ${rawMessage}`,
  };
}

const brandSystemSchema = {
  type: "object",
  properties: {
    brandName: { type: "string" },
    tagline: { type: "string" },
    industry: { type: "string" },
    positioningStatement: { type: "string" },
    brandArchetype: { type: "string" },
    concepts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          styleLabel: { type: "string" },
          svgInnerMarkup: {
            type: "string",
            description:
              "Clean minimal vector SVG inner elements ONLY (no <svg> wrapper, no <text>, no <image>, no <style>). Designed for viewBox='0 0 120 120'. Use ONLY {{PRIMARY}}, {{SECONDARY}}, {{ACCENT}}, or {{BG}} for fill/stroke color values so the logo recolors live.",
          },
          summary: { type: "string" },
          geometryRationale: { type: "string" },
          keyTraits: {
            type: "array",
            items: { type: "string" },
          },
          recommendedLockup: {
            type: "string",
            description: "One of: horizontal, stacked, emblem, mark, wordmark",
          },
        },
        required: [
          "id",
          "title",
          "styleLabel",
          "svgInnerMarkup",
          "summary",
          "geometryRationale",
          "keyTraits",
          "recommendedLockup",
        ],
      },
    },
    philosophy: {
      type: "object",
      properties: {
        headline: { type: "string" },
        narrative: { type: "string" },
        emotionalCore: { type: "string" },
        symbolBreakdown: {
          type: "array",
          items: {
            type: "object",
            properties: {
              element: { type: "string" },
              meaning: { type: "string" },
              visualRole: { type: "string" },
            },
            required: ["element", "meaning", "visualRole"],
          },
        },
        taglineSuggestions: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: [
        "headline",
        "narrative",
        "emotionalCore",
        "symbolBreakdown",
        "taglineSuggestions",
      ],
    },
    colorPalette: {
      type: "array",
      items: {
        type: "object",
        properties: {
          role: {
            type: "string",
            description: "Primary, Secondary, Accent, Neutral Dark, or Neutral Light",
          },
          name: { type: "string" },
          hex: { type: "string", description: "Valid 6-digit hex code starting with #" },
          usagePercent: { type: "number" },
          psychology: { type: "string" },
          usageGuide: { type: "string" },
        },
        required: ["role", "name", "hex", "usagePercent", "psychology", "usageGuide"],
      },
    },
    typography: {
      type: "object",
      properties: {
        displayFont: {
          type: "string",
          description:
            "Choose strictly from: Bricolage Grotesque, Plus Jakarta Sans, Outfit, DM Sans, Fraunces, Playfair Display, Cormorant Garamond, Archivo, Cinzel",
        },
        bodyFont: {
          type: "string",
          description: "Choose strictly from: Plus Jakarta Sans, DM Sans, Outfit, Archivo",
        },
        displayWeight: { type: "string", description: "e.g. 600 or 700" },
        letterSpacing: { type: "string", description: "Numeric em offset e.g. -0.02 or 0.08" },
        casing: { type: "string", description: "One of: original, uppercase, lowercase" },
        rationale: { type: "string" },
        hierarchyNote: { type: "string" },
      },
      required: [
        "displayFont",
        "bodyFont",
        "displayWeight",
        "letterSpacing",
        "casing",
        "rationale",
        "hierarchyNote",
      ],
    },
    designerBrief: {
      type: "object",
      properties: {
        projectObjective: { type: "string" },
        targetAudience: { type: "string" },
        visualDirection: { type: "string" },
        toneOfVoice: {
          type: "array",
          items: { type: "string" },
        },
        gridAndProportion: { type: "string" },
        clearSpaceRule: { type: "string" },
        minimumSizePrint: { type: "string" },
        minimumSizeDigital: { type: "string" },
        dos: {
          type: "array",
          items: { type: "string" },
        },
        donts: {
          type: "array",
          items: { type: "string" },
        },
        deliverables: {
          type: "array",
          items: {
            type: "object",
            properties: {
              category: { type: "string" },
              items: { type: "string" },
              format: { type: "string" },
            },
            required: ["category", "items", "format"],
          },
        },
        productionNotes: { type: "string" },
      },
      required: [
        "projectObjective",
        "targetAudience",
        "visualDirection",
        "toneOfVoice",
        "gridAndProportion",
        "clearSpaceRule",
        "minimumSizePrint",
        "minimumSizeDigital",
        "dos",
        "donts",
        "deliverables",
        "productionNotes",
      ],
    },
  },
  required: [
    "brandName",
    "tagline",
    "industry",
    "positioningStatement",
    "brandArchetype",
    "concepts",
    "philosophy",
    "colorPalette",
    "typography",
    "designerBrief",
  ],
};

const refinedConceptSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    styleLabel: { type: "string" },
    svgInnerMarkup: { type: "string" },
    summary: { type: "string" },
    geometryRationale: { type: "string" },
    keyTraits: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["title", "styleLabel", "svgInnerMarkup", "summary", "geometryRationale", "keyTraits"],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "8mb" }));

  app.post("/api/generate-brand", async (req, res) => {
    try {
      const {
        brandName,
        tagline = "",
        industry = "",
        values = "",
        audience = "",
        logoStyle = "Simbol Geometris",
        paletteMood = "Modern Korporat",
        language = "id",
        notes = "",
        referenceImage = null,
      } = req.body ?? {};

      if (!brandName || typeof brandName !== "string" || brandName.trim().length < 2) {
        return res.status(400).json({ error: "Nama brand wajib diisi (minimal 2 karakter)." });
      }

      const allowedMimeTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
      let validatedRef: { mimeType: string; data: string; fileName: string } | null = null;
      if (referenceImage !== null && referenceImage !== undefined) {
        if (
          typeof referenceImage !== "object" ||
          typeof referenceImage.mimeType !== "string" ||
          !allowedMimeTypes.has(referenceImage.mimeType) ||
          typeof referenceImage.data !== "string" ||
          referenceImage.data.trim().length < 20 ||
          referenceImage.data.length > 6_000_000 ||
          !/^[A-Za-z0-9+/=]+$/.test(referenceImage.data.trim())
        ) {
          return res.status(400).json({
            error: "File sketsa/bahan logo tidak valid. Gunakan gambar PNG, JPG, atau WEBP (maks 4 MB setelah kompresi).",
          });
        }
        validatedRef = {
          mimeType: referenceImage.mimeType,
          data: referenceImage.data.trim(),
          fileName:
            typeof referenceImage.fileName === "string"
              ? referenceImage.fileName.slice(0, 120)
              : "sketsa-logo",
        };
      }

      const ai = getGeminiClient();
      const langInstruction =
        language === "en"
          ? "Write ALL textual content (philosophy, rationales, color psychology, designer brief, Do's/Don'ts, deliverables) in fluent, crisp, agency-grade English."
          : "Tulis SEMUA konten teks (filosofi, rasional desain, psikologi warna, brief desainer, Do's/Don'ts, daftar deliverable) dalam Bahasa Indonesia yang elegan, profesional, natural, dan setara agensi branding papan atas.";

      const systemInstruction = `You are a Principal Brand Identity Director and master Swiss geometric logo designer.
Create a cohesive, production-ready brand identity system including 3 genuinely distinct vector logo marks, deep logo philosophy, an exact 5-color harmonious palette (sum of usagePercent approximately 100, honoring 60-30-10 discipline), typography pairing, and an actionable designer brief.

CRITICAL SVG MARK RULES (applies to every concept.svgInnerMarkup):
- Output ONLY inner SVG shape elements (<path>, <circle>, <rect>, <polygon>, <line>, <polyline>, <ellipse>, <g>). Do NOT include <svg> wrapper, <text>, <image>, <style>, <script>, <defs>, or filters.
- Coordinate system is strictly viewBox="0 0 120 120" centered around (60, 60), keeping all geometry within safe bounds x:[14..106], y:[14..106].
- Make each mark truly iconic, balanced, recognizable at 16px favicon size, and structurally distinct from the other 2 concepts (e.g., Concept 1: bold geometric symbol, Concept 2: clever monogram/letterform construction, Concept 3: refined minimal emblem or abstract negative-space mark).
- Use clean stroke weights (6–12) or crisp solid fills with rounded or sharp deliberate geometry.
- NEVER hardcode hex colors inside svgInnerMarkup. ALWAYS use the exact placeholder tokens: {{PRIMARY}}, {{SECONDARY}}, {{ACCENT}}, and {{BG}} (for negative-space cutouts only, never a full-bleed background rectangle!).
- Avoid overly messy microscopic paths; keep 3 to 10 harmonious geometric primitives per mark for timeless scalability.

COLOR PALETTE RULES:
- Return exactly 5 colors in order: Primary, Secondary, Accent, Neutral Dark, Neutral Light.
- Ensure real WCAG contrast between Neutral Dark and Neutral Light.
- Valid 6-digit uppercase HEX strings (e.g. #0F172A).

${langInstruction}`;

      const refInstruction = validatedRef
        ? `\n\nREFERENCE SKETCH / LOGO ASSET ATTACHED (${validatedRef.fileName}):
- Carefully examine the attached sketch or reference image (its silhouette, geometry, core motif, visual tension, negative space, and proportions).
- Concept 1 MUST be a clean, faithful Swiss-geometric vector interpretation of the attached sketch/reference.
- Concept 2 should be a simplified, sharper minimal evolution inspired by the key shape in the image.
- Concept 3 should be a fresh contemporary alternative honoring the same conceptual spirit.
- Reference the visual elements you adapted from the uploaded sketch/asset inside philosophy.symbolBreakdown and designerBrief.visualDirection.`
        : "";

      const userPrompt = `Brand Name: ${brandName.trim()}
Tagline: ${tagline.trim() || "(Buat rekomendasi tagline yang kuat & singkat)"}
Industry / Sector: ${industry.trim() || "Kreatif & Teknologi"}
Core Values / Keywords: ${values.trim() || "Presisi, Autentik, Visioner"}
Target Audience: ${audience.trim() || "Profesional modern & pengambil keputusan"}
Preferred Logo Direction: ${logoStyle}
Palette Mood: ${paletteMood}
Additional Designer Notes: ${notes.trim() || "Tidak ada catatan tambahan."}${refInstruction}

Return 3 distinct concepts with memorable titles, deep symbolic philosophy (3-4 symbolBreakdown items), exact 5-color palette, font pairing (chosen strictly from the allowed list), and comprehensive designer brief (4 Do's, 4 Don'ts, 4-5 deliverable rows).`;

      const interactionInput = validatedRef
        ? [
            {
              type: "image" as const,
              mime_type: validatedRef.mimeType,
              data: validatedRef.data,
            },
            {
              type: "text" as const,
              text: userPrompt,
            },
          ]
        : userPrompt;

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        input: interactionInput,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: brandSystemSchema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: "Model tidak mengembalikan data JSON. Silakan coba lagi." });
      }

      const parsed = JSON.parse(raw);
      return res.json(parsed);
    } catch (error) {
      console.error("[generate-brand error]", error);
      const { status, message } = extractGeminiError(error);
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/refine-concept", async (req, res) => {
    try {
      const {
        brandName,
        industry = "",
        currentTitle = "",
        currentSvg = "",
        instruction = "",
        language = "id",
      } = req.body ?? {};

      if (!brandName || !instruction) {
        return res.status(400).json({ error: "Nama brand dan arahan revisi wajib diisi." });
      }

      const ai = getGeminiClient();
      const langNote =
        language === "en"
          ? "Write title, styleLabel, summary, geometryRationale, and keyTraits in crisp English."
          : "Tulis title, styleLabel, summary, geometryRationale, dan keyTraits dalam Bahasa Indonesia profesional.";

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        input: `Brand Name: ${brandName}
Industry: ${industry}
Current Concept Title: ${currentTitle}
Current SVG Inner Markup (viewBox 0 0 120 120):
${currentSvg}

Designer Revision Instruction:
${instruction}

Produce a refined, cleaner, sharper vector SVG logo concept fulfilling the revision instruction. Keep ONLY inner SVG elements (<path>, <circle>, <rect>, <polygon>, <line>, <polyline>, <ellipse>, <g>), bounds x:[14..106] y:[14..106], NO <svg>, NO <text>, NO hardcoded hex colors — strictly use {{PRIMARY}}, {{SECONDARY}}, {{ACCENT}}, {{BG}}. ${langNote}`,
        system_instruction:
          "You are a master vector logo designer iterating on a geometric brand mark. Produce crisp, iconic, balanced Swiss-grade SVG geometry with 3 to 10 harmonious primitives.",
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: refinedConceptSchema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: "Model tidak mengembalikan konsep revisi." });
      }

      return res.json(JSON.parse(raw));
    } catch (error) {
      console.error("[refine-concept error]", error);
      const { status, message } = extractGeminiError(error);
      return res.status(status).json({ error: message });
    }
  });

  // Always return JSON (never HTML) for API body-parser or unexpected errors
  app.use(
    "/api",
    (
      err: { status?: number; type?: string; message?: string },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err?.type === "entity.too.large" || err?.status === 413) {
        return res.status(413).json({
          error:
            "Ukuran gambar sketsa terlalu besar. Silakan potong (Crop) atau gunakan gambar yang lebih ringan.",
        });
      }
      if (err instanceof SyntaxError || err?.status === 400) {
        return res.status(400).json({
          error: "Format permintaan JSON tidak valid.",
        });
      }
      console.error("[api middleware error]", err);
      return res.status(err?.status || 500).json({
        error: err?.message || "Terjadi kesalahan pada server API.",
      });
    }
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bentuk studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

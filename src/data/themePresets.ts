import type { ColorSwatch, StudioTheme } from "../types/brand";

export interface ThemePreset {
  id: StudioTheme;
  label: string;
  shortLabel: string;
  swatchPrimary: string;
  swatchSecondary: string;
  paletteMood: string;
  brandPalette: ColorSwatch[];
}

export const STUDIO_THEMES: ThemePreset[] = [
  {
    id: "wolverine",
    label: "Yellow Wolverine",
    shortLabel: "Wolverine",
    swatchPrimary: "#FACC15",
    swatchSecondary: "#181813",
    paletteMood: "Yellow Wolverine (Kuning & Karbon)",
    brandPalette: [
      {
        role: "Primary",
        name: "Adamantium Yellow",
        hex: "#EAB308",
        usagePercent: 35,
        psychology: "Energi berani, refleks cepat, dan ketegasan yang langsung mencuri perhatian.",
        usageGuide: "Logo utama, aksen utama, ikon aplikasi, dan sorotan tombol aksi.",
      },
      {
        role: "Secondary",
        name: "Karbon Obsidian",
        hex: "#141410",
        usagePercent: 35,
        psychology: "Kekuatan baja, disiplin taktis, dan kontras ekstrem terhadap kuning.",
        usageGuide: "Latar gelap, tipografi utama, kartu nama sisi belakang, dan outline.",
      },
      {
        role: "Accent",
        name: "Kuning Flare",
        hex: "#FACC15",
        usagePercent: 10,
        psychology: "Ketajaman visual modern untuk detail mikro dan penanda prioritas.",
        usageGuide: "Garis fokus, elemen aksen logo, dan highlight pada mode gelap.",
      },
      {
        role: "Neutral Dark",
        name: "Baja Grafit",
        hex: "#272720",
        usagePercent: 10,
        psychology: "Menjaga kedalaman panel tanpa terasa hitam datar.",
        usageGuide: "Paragraf pada latar terang dan permukaan kartu sekunder.",
      },
      {
        role: "Neutral Light",
        name: "Tulang Hangat",
        hex: "#FAF7E8",
        usagePercent: 10,
        psychology: "Menyeimbangkan intensitas kuning dan hitam agar tetap elegan.",
        usageGuide: "Teks pada mode gelap dan latar dokumen cetak bersih.",
      },
    ],
  },
  {
    id: "lantern",
    label: "Green Lantern",
    shortLabel: "Lantern",
    swatchPrimary: "#10B981",
    swatchSecondary: "#0B1F17",
    paletteMood: "Green Lantern (Zamrud & Kosmik)",
    brandPalette: [
      {
        role: "Primary",
        name: "Zamrud Willpower",
        hex: "#10B981",
        usagePercent: 35,
        psychology: "Tekad kuat, energi kosmik terarah, dan keseimbangan futuristik.",
        usageGuide: "Logo utama, tombol aksi primer, ikon aplikasi, dan highlight digital.",
      },
      {
        role: "Secondary",
        name: "Hutan Kosmik",
        hex: "#0B1F17",
        usagePercent: 35,
        psychology: "Kedalaman ruang angkasa zamrud yang berwibawa dan fokus.",
        usageGuide: "Latar gelap, banner sosial, header situs, dan kontras utama.",
      },
      {
        role: "Accent",
        name: "Sinar Mint",
        hex: "#34D399",
        usagePercent: 10,
        psychology: "Kejelasan sinyal modern dan presisi teknologi tinggi.",
        usageGuide: "Elemen aksen logo, garis indikator aktif, dan tautan penting.",
      },
      {
        role: "Neutral Dark",
        name: "Pinusi Gelap",
        hex: "#143527",
        usagePercent: 10,
        psychology: "Harmoni permukaan kartu sekunder dan tipografi kontras.",
        usageGuide: "Teks pada latar terang dan pembatas panel struktural.",
      },
      {
        role: "Neutral Light",
        name: "Kabut Zamrud",
        hex: "#ECFDF5",
        usagePercent: 10,
        psychology: "Kesegaran bersih dengan sentuhan hijau mikroskopis yang tenang.",
        usageGuide: "Teks pada mode gelap dan kertas kop surat versi terang.",
      },
    ],
  },
  {
    id: "yellow",
    label: "Yellow",
    shortLabel: "Yellow",
    swatchPrimary: "#FDE047",
    swatchSecondary: "#141410",
    paletteMood: "Yellow (Kuning Cerah & Karbon)",
    brandPalette: [
      {
        role: "Primary",
        name: "Kuning Solar",
        hex: "#FACC15",
        usagePercent: 45,
        psychology: "Optimisme tinggi, visibilitas instan, dan energi kreatif yang hangat.",
        usageGuide: "Latar utama identitas, aksen kampanye, kemasan, dan ikon aplikasi.",
      },
      {
        role: "Secondary",
        name: "Karbon Pekat",
        hex: "#141410",
        usagePercent: 30,
        psychology: "Kontras maksimal yang memberi kesan modern, tegas, dan berwibawa.",
        usageGuide: "Wordmark, teks utama, tombol aksi primer, dan elemen grafis tegas.",
      },
      {
        role: "Accent",
        name: "Amber Gelap",
        hex: "#A16207",
        usagePercent: 10,
        psychology: "Kedalaman hangat yang menahan kecerahan kuning tetap profesional.",
        usageGuide: "Sub-judul, garis aksen halus, dan penanda detail cetak.",
      },
      {
        role: "Neutral Dark",
        name: "Arang Hangat",
        hex: "#292524",
        usagePercent: 10,
        psychology: "Keterbacaan tinggi pada latar terang maupun kuning.",
        usageGuide: "Paragraf panjang dan metadata teknis.",
      },
      {
        role: "Neutral Light",
        name: "Putih Hangat",
        hex: "#FEFCE8",
        usagePercent: 5,
        psychology: "Ruang bernapas bersih agar komposisi tetap segar dan lapang.",
        usageGuide: "Area teks di atas hitam dan latar dokumen utama.",
      },
    ],
  },
  {
    id: "light",
    label: "Studio Terang",
    shortLabel: "Terang",
    swatchPrimary: "#1D4ED8",
    swatchSecondary: "#FFFFFF",
    paletteMood: "Modern Korporat",
    brandPalette: [
      {
        role: "Primary",
        name: "Batu Slate",
        hex: "#0F172A",
        usagePercent: 40,
        psychology: "Otoritas, ketelitian struktural, dan ketahanan jangka panjang.",
        usageGuide: "Logo utama, headline, dan latar mode gelap.",
      },
      {
        role: "Secondary",
        name: "Kobalt Studio",
        hex: "#1D4ED8",
        usagePercent: 20,
        psychology: "Kepercayaan intelektual dan presisi modern.",
        usageGuide: "Aksen grafik, tautan interaktif, dan sampul portofolio.",
      },
      {
        role: "Accent",
        name: "Perunggu Teduh",
        hex: "#B45309",
        usagePercent: 10,
        psychology: "Kehangatan material alami dan kurasi premium.",
        usageGuide: "Titik fokus mikro dan foil cetak.",
      },
      {
        role: "Neutral Dark",
        name: "Grafit Tinta",
        hex: "#334155",
        usagePercent: 10,
        psychology: "Keterbacaan tinggi tanpa kekakuan hitam pekat.",
        usageGuide: "Paragraf tubuh dan catatan spesifikasi.",
      },
      {
        role: "Neutral Light",
        name: "Kertas Kapas",
        hex: "#F8FAFC",
        usagePercent: 20,
        psychology: "Ruang bernapas bersih selayaknya kanvas desainer.",
        usageGuide: "Latar belakang utama dan margin dokumen.",
      },
    ],
  },
];

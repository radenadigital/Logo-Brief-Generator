import type { BrandSystem } from "../types/brand";

export const STARTER_TEMPLATES: BrandSystem[] = [
  {
    id: "template-arca-ruang",
    createdAt: "2026-12-30T08:00:00.000Z",
    source: "template",
    language: "id",
    brandName: "ARCA RUANG",
    tagline: "Arsitektur Tropis & Ruang Bernyawa",
    industry: "Studio Arsitektur & Desain Interior",
    positioningStatement:
      "Studio arsitektur kontemporer yang menerjemahkan cahaya tropis, material lokal, dan presisi geometris menjadi ruang tinggal yang tenang dan bertahan lintas generasi.",
    brandArchetype: "The Creator · Presisi & Keabadian",
    concepts: [
      {
        id: "arca-1",
        title: "Portal Kurva Tropis",
        styleLabel: "Simbol Geometris",
        svgInnerMarkup: `<path d="M22 96V56C22 35.013 39.013 18 60 18C80.987 18 98 35.013 98 56V96" fill="none" stroke="{{PRIMARY}}" stroke-width="11" stroke-linecap="square" stroke-linejoin="miter" /><path d="M40 96V60C40 48.954 48.954 40 60 40C71.046 40 80 48.954 80 60V96" fill="none" stroke="{{SECONDARY}}" stroke-width="8" /><circle cx="60" cy="60" r="8" fill="{{ACCENT}}" /><line x1="16" y1="96" x2="104" y2="96" stroke="{{PRIMARY}}" stroke-width="6" />`,
        summary:
          "Siluet lengkung ganda yang terinspirasi dari bukaan pintu arsitektur tropis dan bingkai pencahayaan alami.",
        geometryRationale:
          "Dibangun dari dua lingkaran konsentris berasio 1:0,618 di atas garis horizon datar. Titik aksen pusat menjadi jangkar fokus visual yang simetris.",
        keyTraits: ["Simetris", "Arsitektural", "Tegas pada 16px"],
        recommendedLockup: "horizontal",
      },
      {
        id: "arca-2",
        title: "Monogram A Konstruksi",
        styleLabel: "Monogram Huruf",
        svgInnerMarkup: `<polygon points="60,18 102,98 84,98 60,50 36,98 18,98" fill="{{PRIMARY}}" /><rect x="34" y="68" width="52" height="10" fill="{{BG}}" /><rect x="44" y="70" width="32" height="8" fill="{{ACCENT}}" /><circle cx="60" cy="36" r="5" fill="{{SECONDARY}}" />`,
        summary:
          "Konstruksi huruf 'A' struktural menyerupai rangka atap pelana modern dengan celah ruang negatif horizontal.",
        geometryRationale:
          "Sudut puncak 58 derajat menciptakan kesan stabil dan menjulang. Potongan horizontal menyimbolkan lantai dan keterbukaan ruang.",
        keyTraits: ["Geometris", "Modern", "Ikonik"],
        recommendedLockup: "stacked",
      },
      {
        id: "arca-3",
        title: "Denah Modul Terbuka",
        styleLabel: "Emblem Minimalis",
        svgInnerMarkup: `<rect x="20" y="20" width="80" height="80" fill="none" stroke="{{PRIMARY}}" stroke-width="9" /><line x1="20" y1="62" x2="72" y2="62" stroke="{{SECONDARY}}" stroke-width="9" /><line x1="72" y1="20" x2="72" y2="100" stroke="{{PRIMARY}}" stroke-width="9" /><circle cx="46" cy="41" r="7" fill="{{ACCENT}}" />`,
        summary:
          "Abstraksi denah arsitektur berbasis grid ortogonal yang membagi bidang menjadi proporsi emas.",
        geometryRationale:
          "Mengacu pada prinsip proporsi Swiss grid dengan satu bidang melingkar sebagai penanda ruang interaksi manusia di dalam struktur kaku.",
        keyTraits: ["Grid Swiss", "Konseptual", "Editorial"],
        recommendedLockup: "emblem",
      },
    ],
    philosophy: {
      headline: "Keseimbangan antara struktur permanen dan cahaya yang hidup",
      narrative:
        "Identitas visual Arca Ruang berangkat dari gagasan bahwa bangunan terbaik tidak mendominasi lingkungan, melainkan membingkai cahaya, angin, dan keseharian penghuninya. Bentuk portal lengkung ganda merepresentasikan transisi lembut dari ruang luar ke ruang dalam, sementara garis dasar horizontal menegaskan fondasi konstruksi yang presisi dan dapat dipercaya.",
      emotionalCore: "Tenang, berwibawa, jujur terhadap material, dan berkelas tanpa berlebihan.",
      symbolBreakdown: [
        {
          element: "Lengkung Portal Luar",
          meaning: "Keterbukaan, perlindungan, dan keanggunan ruang arsitektur tropis.",
          visualRole: "Siluet primer pengunci pengenalan merek dari jarak jauh.",
        },
        {
          element: "Lengkung Dalam Konsentris",
          meaning: "Kedalaman ruang dan kesinambungan antara interior serta lanskap.",
          visualRole: "Membangun ritme visual dan proporsi geometris berlapis.",
        },
        {
          element: "Titik Fokus Pusat",
          meaning: "Cahaya alami dan manusia sebagai inti dari setiap perancangan.",
          visualRole: "Aksen warna terkontrol yang menarik mata ke pusat gravitasi logo.",
        },
        {
          element: "Garis Horizon Dasar",
          meaning: "Ketepatan teknis, fondasi kuat, dan integritas eksekusi proyek.",
          visualRole: "Penyeimbang visual sekaligus anchor untuk teks wordmark.",
        },
      ],
      taglineSuggestions: [
        "Arsitektur Tropis & Ruang Bernyawa",
        "Presisi Ruang, Ketenangan Cahaya",
        "Merancang Ruang yang Menua dengan Indah",
      ],
    },
    colorPalette: [
      {
        role: "Primary",
        name: "Batu Slate",
        hex: "#0F172A",
        usagePercent: 40,
        psychology: "Otoritas, ketelitian struktural, dan ketahanan jangka panjang.",
        usageGuide: "Logo utama, headline, dokumen presentasi, dan latar mode gelap.",
      },
      {
        role: "Secondary",
        name: "Kobalt Studio",
        hex: "#1D4ED8",
        usagePercent: 20,
        psychology: "Kepercayaan intelektual, presisi blueprint, dan arah modern.",
        usageGuide: "Aksen grafik, tautan interaktif, diagram teknis, dan sampul portofolio.",
      },
      {
        role: "Accent",
        name: "Perunggu Teduh",
        hex: "#B45309",
        usagePercent: 10,
        psychology: "Kehangatan kayu tropis, sentuhan manusiawi, dan kurasi material.",
        usageGuide: "Titik fokus mikro, penanda halaman, foil cetak, dan detail premium.",
      },
      {
        role: "Neutral Dark",
        name: "Grafit Tinta",
        hex: "#334155",
        usagePercent: 10,
        psychology: "Keterbacaan tinggi tanpa kekakuan hitam pekat.",
        usageGuide: "Paragraf tubuh, keterangan gambar, dan catatan spesifikasi.",
      },
      {
        role: "Neutral Light",
        name: "Kertas Kapas",
        hex: "#F8FAFC",
        usagePercent: 20,
        psychology: "Ruang bernapas bersih selayaknya bidang kanvas arsitek.",
        usageGuide: "Latar belakang utama, margin dokumen, dan kartu portofolio.",
      },
    ],
    typography: {
      displayFont: "Bricolage Grotesque",
      bodyFont: "Plus Jakarta Sans",
      displayWeight: "700",
      letterSpacing: "0.08",
      casing: "uppercase",
      rationale:
        "Bricolage Grotesque menghadirkan karakter geometris kontemporer dengan nuansa editorial hangat, sementara Plus Jakarta Sans menjaga keterbacaan tabel dan proposal teknis.",
      hierarchyNote:
        "Gunakan tracking longgar (+0.08em) untuk wordmark huruf kapital, dan rapat (-0.02em) untuk judul presentasi berukuran besar di atas 28pt.",
    },
    designerBrief: {
      projectObjective:
        "Membangun sistem identitas visual terpadu untuk Arca Ruang yang konsisten digunakan pada plakat proyek, gambar kerja PDF, situs portofolio, hingga kartu nama klien premium.",
      targetAudience:
        "Pemilik hunian modern, pengembang butik, dan pelaku hospitality usia 32–55 tahun yang menghargai desain arsitektur abadi dan proses kerja yang transparan.",
      visualDirection:
        "Minimalis arsitektural bergaya Swiss dengan kontras kuat, grid ortogonal yang disiplin, fotografi cahaya alami, dan ruang kosong yang lapang.",
      toneOfVoice: ["Tenang", "Presisi", "Kuratorial", "Berwibawa"],
      gridAndProportion:
        "Konstruksi simbol mengikuti grid 12×12 unit dengan rasio lebar garis luar terhadap celah dalam sebesar 1:1. Pada lockup horizontal, tinggi simbol sama dengan 2,2× tinggi huruf kapital wordmark.",
      clearSpaceRule:
        "Area aman minimum di keempat sisi logo adalah 1x dari lebar lengkung luar (1 unit X = ketebalan garis simbol utama). Tidak boleh ada teks atau elemen grafis di dalam area ini.",
      minimumSizePrint: "18 mm lebar (horizontal) / 8 mm tinggi (simbol saja)",
      minimumSizeDigital: "96 px lebar (horizontal) / 24 px tinggi (favicon & ikon)",
      dos: [
        "Gunakan versi monokrom Batu Slate atau putih murni di atas fotografi arsitektur.",
        "Pertahankan rasio proporsi asli dengan mengunci aspect ratio saat mengubah ukuran.",
        "Gunakan latar Kertas Kapas atau putih bersih untuk materi cetak proposal resmi.",
        "Pastikan jarak antar huruf wordmark tetap presisi sesuai spesifikasi tracking.",
      ],
      donts: [
        "Jangan menambahkan efek bayangan jatuh, gradasi mengilap, atau garis tepi luar tambahan.",
        "Jangan mengubah urutan warna atau mengganti Perunggu Teduh menjadi warna neon.",
        "Jangan meregangkan, memiringkan, atau memotong bagian lengkung simbol.",
        "Jangan menempatkan logo penuh warna di atas latar foto yang ramai tanpa lapisan kontras.",
      ],
      deliverables: [
        {
          category: "File Master Vektor",
          items: "Logo utama, horizontal, stacked, emblem, simbol & monokrom",
          format: "SVG · AI · EPS · PDF",
        },
        {
          category: "Aset Digital & Web",
          items: "PNG transparan resolusi tinggi, favicon multi-ukuran, app icon",
          format: "PNG · ICO · WebP",
        },
        {
          category: "Sistem Stationery",
          items: "Kartu nama 2 sisi, kop surat A4, template sampul gambar kerja",
          format: "INDD · PDF CMYK",
        },
        {
          category: "Brand Guideline",
          items: "Buku panduan ringkas filosofi, warna, tipografi, dan Do/Don't",
          format: "PDF Interaktif A4",
        },
      ],
      productionNotes:
        "Untuk aplikasi cetak pada kartu nama berbahan kertas tekstur katun 350gsm, pertimbangkan finishing blind deboss untuk simbol portal dan tinta Pantone/CMYK sesuai tabel warna.",
    },
  },
  {
    id: "template-kala-kopi",
    createdAt: "2026-12-28T10:30:00.000Z",
    source: "template",
    language: "id",
    brandName: "KALA ROASTERY",
    tagline: "Seduhan Pelan dari Dataran Tinggi",
    industry: "Roastery Kopi Spesialti & Kafe",
    positioningStatement:
      "Rumah sangrai kopi spesialti Indonesia yang merayakan proses panen, waktu istirahat biji, dan ketepatan suhu seduh dalam setiap cangkir.",
    brandArchetype: "The Sage · Autentik & Ritmis",
    concepts: [
      {
        id: "kala-1",
        title: "Cakram Biji Waktu",
        styleLabel: "Simbol Geometris",
        svgInnerMarkup: `<circle cx="60" cy="60" r="38" fill="none" stroke="{{PRIMARY}}" stroke-width="10" /><path d="M60 22C46 38 74 82 60 98" fill="none" stroke="{{ACCENT}}" stroke-width="9" stroke-linecap="round" /><circle cx="38" cy="48" r="5" fill="{{SECONDARY}}" /><circle cx="82" cy="72" r="5" fill="{{SECONDARY}}" />`,
        summary:
          "Perpaduan siluet biji kopi dan jam matahari melambangkan 'Kala' — waktu sangrai dan seduh yang tak tergesa.",
        geometryRationale:
          "Lingkaran sempurna berdiameter 76 unit dibelah kurva S kontinu menyerupai belahan biji kopi sekaligus garis bayangan meridian.",
        keyTraits: ["Organik Geometris", "Ikonik", "Mudah dicetak"],
        recommendedLockup: "stacked",
      },
      {
        id: "kala-2",
        title: "Stempel Horizon Seduh",
        styleLabel: "Emblem Minimalis",
        svgInnerMarkup: `<path d="M24 58C24 38.118 40.118 22 60 22C79.882 22 96 38.118 96 58Z" fill="{{PRIMARY}}" /><rect x="24" y="66" width="72" height="9" rx="4.5" fill="{{SECONDARY}}" /><rect x="34" y="83" width="52" height="9" rx="4.5" fill="{{ACCENT}}" />`,
        summary:
          "Matahari pagi di atas pegunungan kopi dengan dua garis ritme dataran tinggi yang sederhana.",
        geometryRationale:
          "Dibangun dari bentuk setengah lingkaran penuh dan dua balok berujung bundar untuk menjaga kehangatan visual pada kemasan kantong kopi.",
        keyTraits: ["Hangat", "Bersih", "Ramah Kemasan"],
        recommendedLockup: "horizontal",
      },
      {
        id: "kala-3",
        title: "Monogram K Vertikal",
        styleLabel: "Monogram Huruf",
        svgInnerMarkup: `<rect x="28" y="20" width="14" height="80" fill="{{PRIMARY}}" /><polygon points="44,60 88,20 96,29 58,60 96,91 88,100" fill="{{SECONDARY}}" /><circle cx="84" cy="60" r="8" fill="{{ACCENT}}" />`,
        summary:
          "Monogram K tegas yang disusun dari batang vertikal dan dua diagonal terbuka dengan titik fokus bulat.",
        geometryRationale:
          "Proporsi tegas memungkinkan logo tercetak tajam pada sablon cup 8oz maupun emboss tutup kaleng kecil.",
        keyTraits: ["Berani", "Fungsional", "Kontemporer"],
        recommendedLockup: "horizontal",
      },
    ],
    philosophy: {
      headline: "Menghargai jeda waktu dalam setiap proses sangrai",
      narrative:
        "Kata 'Kala' berakar pada makna waktu dan momentum. Di tengah budaya konsumsi cepat, Kala Roastery hadir untuk mengajak penikmat kopi berhenti sejenak dan menghargai perjalanan panjang biji kopi dari kebun dataran tinggi hingga aroma pertama di pagi hari. Lingkaran utuh dan garis kurva S menyatukan disiplin suhu sangrai dengan kehangatan percakapan.",
      emotionalCore: "Akrab, membumi, teliti, dan menenangkan.",
      symbolBreakdown: [
        {
          element: "Lingkaran Luar",
          meaning: "Siklus waktu sangrai, panen tahunan, dan keutuhan rasa.",
          visualRole: "Frame kompak yang ideal untuk stiker tutup cup dan segel kemasan.",
        },
        {
          element: "Kurva S Tengah",
          meaning: "Belahan alami biji kopi sekaligus aliran air seduhan manual.",
          visualRole: "Elemen pembeda utama yang menciptakan dinamika gerak halus.",
        },
        {
          element: "Dua Titik Seimbang",
          meaning: "Harmoni antara petani di hulu dan penyeduh di hilir.",
          visualRole: "Penyeimbang asimetri yang memperkuat ritme visual logo.",
        },
      ],
      taglineSuggestions: [
        "Seduhan Pelan dari Dataran Tinggi",
        "Waktu yang Tepat untuk Rasa Sejati",
        "Sangrai Presisi, Cerita Lokal",
      ],
    },
    colorPalette: [
      {
        role: "Primary",
        name: "Espresso Tua",
        hex: "#1C1917",
        usagePercent: 40,
        psychology: "Kedalaman sangrai medium-dark, hangat, dan autentik.",
        usageGuide: "Logo utama, label kantong kopi, dan menu papan.",
      },
      {
        role: "Secondary",
        name: "Hijau Pinus",
        hex: "#14532D",
        usagePercent: 20,
        psychology: "Kesegaran kebun dataran tinggi dan keberlanjutan panen.",
        usageGuide: "Pembeda lini single origin, celemek barista, dan signage.",
      },
      {
        role: "Accent",
        name: "Oker Karamel",
        hex: "#D97706",
        usagePercent: 10,
        psychology: "Aroma manis gula aren, karamelisasi biji, dan sambutan pagi.",
        usageGuide: "Segel batch sangrai, garis kurva aksen, dan tombol pesan.",
      },
      {
        role: "Neutral Dark",
        name: "Batu Hangat",
        hex: "#44403C",
        usagePercent: 10,
        psychology: "Ramah untuk teks deskripsi tasting notes.",
        usageGuide: "Teks profil sangrai, resep seduh, dan catatan asal kebun.",
      },
      {
        role: "Neutral Light",
        name: "Krem Linen",
        hex: "#FAF7F2",
        usagePercent: 20,
        psychology: "Nuansa kertas kraft terang yang bersih dan mengundang.",
        usageGuide: "Latar label kemasan, kartu ucapan, dan halaman menu.",
      },
    ],
    typography: {
      displayFont: "Fraunces",
      bodyFont: "DM Sans",
      displayWeight: "600",
      letterSpacing: "-0.01",
      casing: "uppercase",
      rationale:
        "Fraunces menawarkan karakter serif lembut dengan kepribadian craft roastery, diimbangi DM Sans yang bersih untuk membaca informasi elevasi dan varietas.",
      hierarchyNote:
        "Gunakan Fraunces khusus untuk wordmark dan judul menu; jangan dipakai untuk paragraf panjang di bawah 11pt.",
    },
    designerBrief: {
      projectObjective:
        "Merancang sistem kemasan dan identitas kafe yang mudah dikenali di rak ritel sekaligus hangat ketika diaplikasikan pada ruang kedai.",
      targetAudience:
        "Pecinta kopi urban usia 22–42 tahun yang menyukai produk lokal berkualitas, cerita asal kebun, dan estetika kemasan yang rapi.",
      visualDirection:
        "Editorial kraft kontemporer: ruang bernapas luas, hierarki label sederhana seperti kartu arsip kebun, dan tipografi berkarakter.",
      toneOfVoice: ["Hangat", "Jujur", "Tidak menggurui", "Teliti"],
      gridAndProportion:
        "Diameter simbol utama 76% dari kotak bounding 120×120. Jarak antara simbol dan wordmark pada format stacked sebesar 0,35× diameter simbol.",
      clearSpaceRule:
        "Sisakan ruang kosong minimal setengah radius lingkaran simbol di seluruh sisi luar logo.",
      minimumSizePrint: "14 mm diameter (stiker segel) / 22 mm lebar (lockup penuh)",
      minimumSizeDigital: "64 px lebar (navigasi web) / 20 px diameter (ikon profil)",
      dos: [
        "Cetak versi Espresso Tua pada kertas tekstur kraft atau label matte.",
        "Gunakan warna aksen Hijau Pinus atau Oker Karamel untuk membedakan varian roast.",
        "Pastikan kurva S selalu terlihat jelas saat diperkecil untuk cap cup.",
        "Gunakan pencahayaan natural hangat dalam fotografi produk.",
      ],
      donts: [
        "Jangan mengisi bagian dalam lingkaran dengan foto atau pola tekstur ramai.",
        "Jangan menggunakan warna biru elektrik atau pastel neon yang jauh dari dunia kopi.",
        "Jangan mengubah ketebalan kurva S agar tidak kehilangan karakter ikon.",
        "Jangan menempelkan logo terlalu dekat dengan lipatan atau segel panas kantong.",
      ],
      deliverables: [
        {
          category: "Identitas Inti",
          items: "Simbol, lockup stacked, horizontal, dan stempel bundar",
          format: "SVG · AI · EPS · PNG",
        },
        {
          category: "Kemasan Ritel",
          items: "Label kantong 200g & 1kg, kartu tasting notes, segel tanggal",
          format: "PDF CMYK Siap Cetak",
        },
        {
          category: "Perlengkapan Kedai",
          items: "Desain sablon cup, sleeve, buku menu, dan apron",
          format: "AI · PDF",
        },
      ],
      productionNotes:
        "Untuk cap sablon satu warna pada cup kertas, gunakan variasi monokrom Espresso Tua tanpa aksen Oker untuk efisiensi biaya cetak dan ketajaman garis.",
    },
  },
];

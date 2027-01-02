export type TabId =
  | 'hari-pertama'
  | 'ekonomi'
  | 'visa'
  | 'perang'
  | 'health'
  | 'akademi';

export interface TabDefinition {
  id: TabId;
  label: string;
  shortLabel: string;
  index: string;
}

export interface GlossaryItem {
  term: string;
  definition: string;
}

export interface ChecklistStep {
  id: string;
  order: string;
  title: string;
  summary: string;
  detail: string;
  reward: string;
  category: string;
}

export interface VisaRegion {
  id: string;
  name: string;
  role: 'basis' | 'rumah' | 'front';
  roleLabel: string;
  visaStatus: string;
  workModel: string;
  recommendedFor: string;
  notes: string;
}

export interface PdipState {
  id: string;
  name: string;
  roleLabel: string;
  url: string;
  slug: string;
  isPrimaryBase?: boolean;
  note: string;
}

export interface HealthTier {
  id: string;
  tier: number;
  rangeLabel: string;
  label: string;
  hpPer24h: number;
  estimatedDm: number;
  indexRaceRole: string;
  recommendation: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export type AcademyBuildingType = 'artileri' | 'teknik';

export interface AcademyBonusTier {
  bonusPercent: number;
  requiredBuildings: number;
}

export interface AcademyBuildingSpec {
  id: AcademyBuildingType;
  name: string;
  effectLabel: string;
  costPerBuilding: number;
  durationDays: number;
  tiers: AcademyBonusTier[];
}

export const ACADEMY_BUILDING_COST = 250000;
export const ACADEMY_BUILDING_DURATION_DAYS = 7;

export const ACADEMY_BUILDING_SPECS: Record<AcademyBuildingType, AcademyBuildingSpec> = {
  artileri: {
    id: 'artileri',
    name: 'Akademi Artileri',
    effectLabel: 'Bonus kerusakan perang',
    costPerBuilding: ACADEMY_BUILDING_COST,
    durationDays: ACADEMY_BUILDING_DURATION_DAYS,
    tiers: [
      { bonusPercent: 5, requiredBuildings: 2 },
      { bonusPercent: 7, requiredBuildings: 7 },
      { bonusPercent: 10, requiredBuildings: 19 },
      { bonusPercent: 12, requiredBuildings: 29 },
      { bonusPercent: 15, requiredBuildings: 49 },
      { bonusPercent: 20, requiredBuildings: 240 },
    ],
  },
  teknik: {
    id: 'teknik',
    name: 'Akademi Teknik',
    effectLabel: 'Pengurangan waktu keterampilan',
    costPerBuilding: ACADEMY_BUILDING_COST,
    durationDays: ACADEMY_BUILDING_DURATION_DAYS,
    tiers: [
      { bonusPercent: 5, requiredBuildings: 2 },
      { bonusPercent: 7, requiredBuildings: 5 },
      { bonusPercent: 10, requiredBuildings: 15 },
      { bonusPercent: 12, requiredBuildings: 26 },
      { bonusPercent: 15, requiredBuildings: 52 },
      { bonusPercent: 20, requiredBuildings: 205 },
    ],
  },
};

export const ACADEMY_SKILL_GUIDE = [
  { range: 'Skill 100–150', target: '+7% s.d. +10%', note: 'Bangun bertahap sesuai anggaran uang.' },
  { range: 'Skill 150–200', target: '+10% s.d. +12%', note: 'Mempercepat latihan keterampilan menengah.' },
  { range: 'Skill 200+', target: 'Hingga +15%', note: 'Ideal bila dana mencukupi dan akun aktif.' },
];

export const KARACHI_IN_GAME_SNAPSHOT = {
  nation: 'Shanghai Socialist People',
  governor: 'Hayase Yuka',
  players: 52,
  factories: 9,
  parties: 2,
  infrastructure: [
    { label: 'Pendidikan', value: '1/10' },
    { label: 'Militer', value: '6/10' },
    { label: 'Pembangunan', value: '9/10' },
    { label: 'Kesehatan', value: '8/10' },
  ],
};

export const WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/FyIdERTjhvd4T0vi6yee45?s=cl&p=a&mlu=4&ilr=4';

export const PARTY_WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/IB2Oq0i6d9BAOVkKHpcSzD';

export const MEMBER_REGISTRATION_FORM_URL =
  'https://forms.gle/C3nn514SBUCUpbnq5';

export interface TourFeatureItem {
  label: string;
  detail: string;
}

export interface TourStep {
  id: string;
  badge: string;
  title: string;
  description: string;
  /** Optional chapter opened automatically behind the overlay so the real feature is visible. */
  tab?: TabId;
  /** CSS selectors checked in order; first visible element gets spotlighted. Empty = centered card. */
  targets: string[];
  /** Explicit, unambiguous feature list explaining what every tool on this screen does. */
  items?: TourFeatureItem[];
  kind: 'info' | 'registration';
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'utility',
    badge: 'Langkah 1 / 10',
    title: 'Bilah Info Utama & Header',
    description:
      'Baris paling atas selalu tampil agar angka penting mudah dipantau tanpa berpindah halaman.',
    tab: 'hari-pertama',
    targets: ['#utilityStrip'],
    items: [
      { label: 'Modal Awal', detail: 'Ringkasan bekal awal: 250K uang, 1K berlian, dan 10K pil.' },
      { label: 'Reset Kuota (04:00 WIB)', detail: 'Hitung mundur waktu nyata menuju reset kerja harian (00:00 waktu Turki).' },
      { label: 'Kurs Pil & Progres', detail: 'Patokan 1 berlian = 5 pil dan jumlah langkah yang sudah selesai.' },
      { label: 'Header & Garis Baca', detail: 'Logo DIPLOMACIA kembali ke Bab 1, menu garis tiga (≡), dan penanda posisi baca.' },
    ],
    kind: 'info',
  },
  {
    id: 'chapters',
    badge: 'Langkah 2 / 10',
    title: 'Navigasi 6 Bab & Istilah Cepat',
    description:
      'Seluruh panduan disusun dalam 6 bab berurutan agar member baru tahu harus mulai dari mana.',
    tab: 'hari-pertama',
    targets: ['#desktopSidebarNav', '#mobileBottomNav'],
    items: [
      { label: 'Daftar Isi 6 Bab', detail: 'Pindah cepat antar bab dari panel kiri di desktop atau bilah bawah di HP.' },
      { label: 'Istilah Cepat', detail: 'Arti singkat Fix Wage, Free Hit, Health Index, dan Cooldown Pil.' },
      { label: 'Tautan 4 State PDI-P', detail: 'Akses langsung ke Karachi, Mindanao, Shanghai, dan Ulan Batur.' },
      { label: 'Navigasi Bawah Halaman', detail: 'Tombol Bab Sebelumnya, Bab Berikutnya, dan Kembali ke atas.' },
    ],
    kind: 'info',
  },
  {
    id: 'dayone',
    badge: 'Langkah 3 / 10',
    title: 'Bab 01 — Checklist & Peta Fitur',
    description:
      'Panduan Hari Pertama membantu menyelesaikan persiapan awal tanpa ada langkah yang terlewat.',
    tab: 'hari-pertama',
    targets: ['#dayOneHeroActions'],
    items: [
      { label: 'Checklist 6 Langkah', detail: 'Centang tersimpan otomatis — klik kembali jika ingin membatalkan tanda selesai.' },
      { label: 'Salin Ringkasan WA', detail: 'Salin progres dan 4 tautan state PDI-P dalam satu klik untuk grup.' },
      { label: 'Catatan Lapangan', detail: 'Buka rincian tiap langkah untuk petunjuk pelaksanaan yang lebih jelas.' },
      { label: 'Peta 6 Bab', detail: 'Ringkasan seluruh isi bab dan alat hitung yang tersedia di website.' },
    ],
    kind: 'info',
  },
  {
    id: 'economy',
    badge: 'Langkah 4 / 10',
    title: 'Bab 02 — Pabrik Berlian & Upah',
    description:
      'Alat hitung dan panduan layar game untuk menjaga pendapatan uang dan berlian tetap stabil.',
    tab: 'ekonomi',
    targets: ['#ecoCalcSection'],
    items: [
      { label: 'Kalkulator Fix Wage', detail: 'Hitung gaji kotor, total gaji, saldo bersih setelah visa, pil, dan berlian.' },
      { label: 'Panduan Layar Game', detail: 'Tangkapan layar berpanah menu Bisnis lalu Pabrik Wilayah.' },
      { label: 'Rumus Balik Modal Pil', detail: 'Alasan satu shift pabrik berlian pas menutupi biaya 100 pil.' },
      { label: 'Fix Wage vs Persenan', detail: 'Perbandingan kepastian gaji, batas kerja, dan kuota harian.' },
    ],
    kind: 'info',
  },
  {
    id: 'visa',
    badge: 'Langkah 5 / 10',
    title: 'Bab 03 — 4 State, Visa & Poster PDI-P',
    description:
      'Direktori wilayah resmi partai, urutan aman mengajukan visa, serta poster dan profil divisi PDI-P.',
    tab: 'visa',
    targets: ['#pdipStatesSection'],
    items: [
      { label: '4 State Resmi PDI-P', detail: 'Karachi, Mindanao, Shanghai, dan Ulan Batur dengan tombol Salin URL.' },
      { label: 'Snapshot Karachi', detail: 'Data provinsi basis utama, termasuk Kesehatan 8/10 dan jumlah pabrik.' },
      { label: 'Filter Fungsi Wilayah', detail: 'Saring daftar menjadi Basis Ekonomi, Wilayah Awal, atau Front Aktif.' },
      { label: 'Poster & Profil PDI-P', detail: 'Program, divisi, dan poster resmi PDI-P tersedia di bagian bawah bab ini.' },
    ],
    kind: 'info',
  },
  {
    id: 'war',
    badge: 'Langkah 6 / 10',
    title: 'Bab 04 — Taktik 3 Hit & Perang',
    description:
      'Rencanakan jumlah serangan, kebutuhan pil, dan kekuatan pasukan sebelum turun ke front.',
    tab: 'perang',
    targets: ['#battleCalcSection'],
    items: [
      { label: 'Kalkulator Perang', detail: 'Hitung total serangan, paket Taktik 3 Hit, damage, berlian, dan jeda 10 menit.' },
      { label: 'Kapasitas Barak', detail: 'Masukkan level Barak untuk melihat batas pasukan utama.' },
      { label: 'Tabel 5 Unit Tempur', detail: 'Perbandingan Infanteri, Tank, Kapal Perang, Jet Tempur, dan Rudal Balistik.' },
      { label: 'Mode & Taktik 3 Hit', detail: 'Panduan Operasi Militer, Perang Otomatis, dan isi HP saat terbang.' },
    ],
    kind: 'info',
  },
  {
    id: 'health',
    badge: 'Langkah 7 / 10',
    title: 'Bab 05 — Health Index & Grafik HP',
    description:
      'Bandingkan kecepatan pemulihan HP antar wilayah untuk mengatur tempat tinggal dan pemakaian pil.',
    tab: 'health',
    targets: ['#healthTierSection'],
    items: [
      { label: 'Pemilih 5 Tingkat', detail: 'Pilih Index 0–3 hingga 10+ untuk melihat HP per 24 jam dan nilai DM.' },
      { label: 'Grafik Pemulihan HP', detail: 'Batang perbandingan dari 720 HP sampai 1.680 HP per 24 jam.' },
      { label: 'Efisiensi Sumber Daya', detail: 'Panduan donasi Hospital, prioritas uang untuk perks, dan pabrik.' },
    ],
    kind: 'info',
  },
  {
    id: 'academy',
    badge: 'Langkah 8 / 10',
    title: 'Bab 06 — Akademi, FAQ & Kanal',
    description:
      'Hitung biaya buff sementara Akademi Militer serta temukan jawaban pertanyaan yang sering muncul.',
    tab: 'akademi',
    targets: ['#academyCalcSection'],
    items: [
      { label: 'Kalkulator Akademi', detail: 'Pilih Artileri atau Teknik untuk menghitung kekurangan bangunan dan biaya.' },
      { label: 'Layar Ambang Bonus', detail: 'Tiga rujukan asli dari dalam game yang dapat diperbesar.' },
      { label: 'FAQ Buka-Tutup', detail: 'Jawaban ringkas seputar akun, reset 04:00 WIB, visa, dan akademi.' },
      { label: 'Kanal Koordinasi', detail: 'Daftar @Diplomacia Indonesia, @Pertanyaan, dan tautan Grup WA.' },
    ],
    kind: 'info',
  },
  {
    id: 'menu',
    badge: 'Langkah 9 / 10',
    title: 'Menu Garis Tiga (≡)',
    description:
      'Pengaturan pribadi dan tombol putar ulang disimpan di sini agar halaman utama tetap bersih.',
    tab: 'hari-pertama',
    targets: ['#mainMenuBtn'],
    items: [
      { label: 'Form Pendataan & Grup WA', detail: 'Tautan Google Form pendataan, Grup WA Partai PDI-P, dan Grup WA Komunitas.' },
      { label: 'Tema Gading / Arang', detail: 'Ganti tampilan antara mode terang dan mode gelap.' },
      { label: 'Ulangi Tutorial', detail: 'Putar kembali panduan fitur ini kapan saja diperlukan.' },
      { label: 'Putar Ulang Intro', detail: 'Tonton kembali animasi logo PDI-P beserta audionya.' },
    ],
    kind: 'info',
  },
  {
    id: 'registration',
    badge: 'Langkah 10 / 10',
    title: 'Pendataan Member Baru PDI-P',
    description:
      'Seluruh fitur sudah Anda kenali. Luangkan sekitar satu menit untuk mengisi Form Pendataan agar resmi terdata sebagai kader Partai Demokrasi Indonesia-Pusat.',
    tab: 'hari-pertama',
    targets: [],
    kind: 'registration',
  },
];

export interface ChapterFeatureSummary {
  tabId: TabId;
  description: string;
  tools: string[];
}

export const CHAPTER_FEATURE_MAP: Record<TabId, ChapterFeatureSummary> = {
  'hari-pertama': {
    tabId: 'hari-pertama',
    description: 'Orientasi awal, modal pembuka, dan ringkasan langkah wajib.',
    tools: ['Checklist 6 langkah otomatis', 'Salin Ringkasan WA', 'Catatan lapangan per langkah', 'Peta 6 bab & fitur website'],
  },
  ekonomi: {
    tabId: 'ekonomi',
    description: 'Panduan kerja Fix Wage pabrik berlian di Karachi.',
    tools: ['Kalkulator Fix Wage', 'Panduan layar pabrik', 'Rumus balik modal pil', 'Tabel Fix Wage vs Persenan'],
  },
  visa: {
    tabId: 'visa',
    description: 'State resmi PDI-P, cara mengajukan visa, dan profil partai.',
    tools: ['Tautan & Salin URL 4 state', 'Snapshot Karachi (8/10)', 'Filter & urutan aman visa', 'Poster & divisi resmi PDI-P'],
  },
  perang: {
    tabId: 'perang',
    description: 'Aturan tempur, kekuatan unit, dan strategi serangan cepat.',
    tools: ['Kalkulator Hit, Pil & Cooldown', 'Hitung kapasitas Barak', 'Tabel 5 unit tempur', 'Taktik 3 Hit'],
  },
  health: {
    tabId: 'health',
    description: 'Pemulihan HP harian dan pengelolaan uang serta berlian.',
    tools: ['Pemilih 5 tingkat Index', 'Grafik perbandingan HP', 'Estimasi nilai DM', 'Tips Hospital & Perks'],
  },
  akademi: {
    tabId: 'akademi',
    description: 'Buff sementara Akademi Militer dan pusat tanya jawab.',
    tools: ['Kalkulator Artileri & Teknik', 'Rujukan layar ambang bonus', 'FAQ buka-tutup', 'Kanal & Grup WA resmi'],
  },
};

export const SITE_WIDE_FEATURES: TourFeatureItem[] = [
  {
    label: 'Bilah Info & Reset 04:00 WIB',
    detail: 'Menampilkan modal awal, hitung mundur reset harian, kurs pil, dan progres checklist.',
  },
  {
    label: 'Istilah Cepat',
    detail: 'Glosarium singkat di panel kiri untuk istilah Fix Wage, Free Hit, Health Index, dan Cooldown Pil.',
  },
  {
    label: 'Perbesar Gambar',
    detail: 'Klik poster atau tangkapan layar mana pun untuk membuka tampilan layar penuh.',
  },
  {
    label: 'Menu Garis Tiga (≡)',
    detail: 'Menyimpan Form Pendataan, kedua tautan Grup WA, pilihan Tema Gading/Arang, ulangi tutorial, dan putar ulang intro.',
  },
  {
    label: 'Garis Baca & Navigasi Bab',
    detail: 'Penanda posisi gulir di bawah header, tombol pindah bab, geser layar di HP, dan pintasan kembali ke atas.',
  },
  {
    label: '4 State Resmi PDI-P',
    detail: 'Tautan cepat menuju halaman Karachi, Mindanao, Shanghai, dan Ulan Batur.',
  },
];

export const REGISTRATION_BENEFITS = [
  'Terdata resmi sebagai kader PDI-P dan mudah diverifikasi pengurus.',
  'Koordinasi lebih cepat untuk order perang, KIP, dan bantuan pemula.',
  'Informasi lowongan Fix Wage serta pembaruan state PDI-P terbaru.',
  'Pengisian singkat sekitar satu menit dan langsung terhubung ke komunitas.',
];

export const PDIP_STATES: PdipState[] = [
  {
    id: 'karachi',
    name: 'Karachi',
    roleLabel: 'Basis Utama',
    url: 'https://diplomacia.com.tr/world/region/karaci',
    slug: '/world/region/karaci',
    isPrimaryBase: true,
    note: 'Pusat kerja Fix Wage pabrik berlian untuk anggota baru PDI-P. Indeks Kesehatan 8/10.',
  },
  {
    id: 'mindanao',
    name: 'Mindanao',
    roleLabel: 'State PDI-P',
    url: 'https://diplomacia.com.tr/world/region/mindanao',
    slug: '/world/region/mindanao',
    note: 'Wilayah resmi di bawah naungan PDI-P.',
  },
  {
    id: 'shanghai',
    name: 'Shanghai',
    roleLabel: 'State PDI-P',
    url: 'https://diplomacia.com.tr/world/region/sanghay',
    slug: '/world/region/sanghay',
    note: 'Wilayah resmi di bawah naungan PDI-P.',
  },
  {
    id: 'ulan-batur',
    name: 'Ulan Batur',
    roleLabel: 'State PDI-P',
    url: 'https://diplomacia.com.tr/world/region/ulanbatur',
    slug: '/world/region/ulanbatur',
    note: 'Wilayah resmi di bawah naungan PDI-P.',
  },
];

export const PDIP_PROFILE = {
  headline: 'Mengapa harus PDI-P?',
  tagline: 'Duduk sama rata, makan sama rasa',
  motto: 'Kebersamaan adalah kunci',
  description:
    'Partai Demokrasi Indonesia-Pusat (PDI-P) menganut politik kerakyatan dan mengutamakan kepentingan bersama. Kebijakan partai diarahkan untuk berpihak kepada anggota, mendorong kemajuan bersama, serta menjaga keterbukaan terhadap setiap aspirasi kader.',
  divisions: [
    {
      title: 'Akademi Pemula',
      detail: 'Divisi First Movement Academy',
    },
    {
      title: 'Program KIP',
      detail: 'Bantuan kader baru',
    },
    {
      title: 'Akses Pekerjaan Global',
      detail: 'Divisi Tenaga Kerja',
    },
    {
      title: 'Artikel dan Pers',
      detail: 'Divisi Jurnalistik',
    },
    {
      title: 'Jalur State Leader',
      detail: 'Shanghai, Mindanao & Ulan Batur',
    },
  ],
};

export const COMMUNITY_CONTACTS = {
  warOrder: '@Diplomacia Indonesia',
  academy: '@First Movement Academy',
  questions: '@Pertanyaan',
  party: 'Partai Demokrasi Indonesia-Pusat (PDI-P)',
  partyShort: 'PDIP',
  baseCity: 'Karachi',
  stateCount: PDIP_STATES.length,
};

export const TABS: TabDefinition[] = [
  { id: 'hari-pertama', label: 'Hari Pertama', shortLabel: 'Hari Pertama', index: '01' },
  { id: 'ekonomi', label: 'Ekonomi & Kerja', shortLabel: 'Ekonomi & Kerja', index: '02' },
  { id: 'visa', label: 'Visa & Peta', shortLabel: 'Visa & Peta', index: '03' },
  { id: 'perang', label: 'Perang & Taktik', shortLabel: 'Perang & Taktik', index: '04' },
  { id: 'health', label: 'Health Index', shortLabel: 'Health Index', index: '05' },
  { id: 'akademi', label: 'Akademi Militer', shortLabel: 'Akademi Militer', index: '06' },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Fix Wage',
    definition: 'Gaji tetap per shift di pabrik Karachi dan state milik PDI-P, bukan hitungan persenan.',
  },
  {
    term: 'Free Hit',
    definition: 'Satu serangan gratis per jam tanpa mengurangi HP. Serangan tambahan butuh 100 HP per hit.',
  },
  {
    term: 'Health Index',
    definition: 'Indeks pemulihan HP wilayah per 24 jam, mulai dari 720 HP pada 0–3 hingga 1.680 HP pada 10+.',
  },
  {
    term: 'Cooldown Pil',
    definition: 'Jeda 10 menit tiap selesai mengisi penuh 100 HP memakai pil. Kurs: 1 berlian = 5 pil.',
  },
];

export const DAY_ONE_CHECKLIST: ChecklistStep[] = [
  {
    id: 'lengkapi-sk47',
    order: '01',
    title: 'Lengkapi senapan SK-47 di Inventaris',
    summary: 'Buka menu samping > Inventaris > Lengkapi. Masa aktif 30 hari berjalan sejak Anda mendaftar.',
    detail:
      'Senapan SK-47 langsung tersedia bersama 200 infanteri, 100 jet tempur, serta masing-masing 1.000 kulit, emas, minyak, dan NTE. Pasang segera agar serangan dan latihan memberi damage penuh sejak hari pertama.',
    reward: 'SK-47 · 30 Hari',
    category: 'Perlengkapan',
  },
  {
    id: 'ubah-username',
    order: '02',
    title: 'Ubah nama pengguna di Profil > Pengaturan',
    summary: 'Perubahan nama pertama gratis. Perubahan berikutnya dikenakan biaya 50 berlian.',
    detail:
      'Pakai nama panggilan yang mudah dikenali anggota PDI-P supaya koordinasi lowongan kerja, visa, dan order perang berjalan lancar.',
    reward: 'Gratis 1× pertama',
    category: 'Akun',
  },
  {
    id: 'pilih-kelas',
    order: '03',
    title: 'Pilih kelas karakter setelah membaca panduan',
    summary: 'Pahami fungsi tiap kelas sebelum mengunci pilihan karakter utama Anda.',
    detail:
      'Bila masih ragu memilih kelas ekonomi atau tempur, silakan bertanya di @Pertanyaan atau grup WA komunitas.',
    reward: 'Arah build karakter',
    category: 'Karakter',
  },
  {
    id: 'misi-pemula-pdip',
    order: '04',
    title: 'Selesaikan 6 misi pemula & gabung PDI-P',
    summary: 'Klaim total 450.000 uang dan 1.250 berlian dari halaman Beranda. Untuk misi kelompok, gabung PDI-P.',
    detail:
      'Enam misi pemula di Beranda memberi suntikan modal terbesar di hari pertama. Saat tiba pada misi kelompok, langsung bergabung dengan Partai Demokrasi Indonesia-Pusat agar mendapat pendampingan resmi.',
    reward: '450K Uang · 1.250 Berlian',
    category: 'Misi Pemula',
  },
  {
    id: 'login-harian',
    order: '05',
    title: 'Klaim hadiah login harian berturut-turut',
    summary: 'Hadiah naik hingga 75.000 uang dan 5 berlian per hari. Terlewat satu hari akan reset.',
    detail:
      'Bonus login harian meningkat selama satu minggu penuh. Pastikan login tiap hari supaya hitungan hadiah tidak kembali ke awal.',
    reward: 'Hingga 75K · 5 Berlian/hari',
    category: 'Rutinitas',
  },
  {
    id: 'visa-kerja-karachi',
    order: '06',
    title: 'Ajukan visa ke negara Karachi & kerja shift pertama',
    summary: 'Masuk tab Bisnis > Pabrik Wilayah > pabrik berlian sebelum reset pukul 04:00 WIB.',
    detail:
      'Ajukan visa ke Negara, bukan provinsi, lalu terbang ke Karachi atau salah satu state PDI-P lainnya: Mindanao, Shanghai, atau Ulan Batur. Pabrik berlian tanpa syarat memberi 20 berlian plus uang per shift 100 HP. Gunakan 10.000 pil awal Anda agar tidak terbuang.',
    reward: '20 Berlian + Uang / shift',
    category: 'Ekonomi',
  },
];

export const STARTER_RESOURCES = [
  { label: 'Uang & Berlian Awal', value: '250K · 1K', note: 'Plus +450K uang & +1.250 berlian dari 6 misi pemula.' },
  { label: 'Pil Kesehatan Awal', value: '10.000 Pil', note: 'Setara 100× isi penuh. Pakai saja untuk kerja dan perang.' },
  { label: 'Pasukan Awal', value: '200 · 100', note: '200 infanteri, 100 jet tempur, dan 1.000 tiap bahan dasar.' },
  { label: 'Senapan SK-47', value: '30 Hari', note: 'Pasang via Inventaris sejak hari pertama mendaftar.' },
];

export const ECONOMY_PRIORITIES = [
  {
    phase: 'Tahap 1 · Mulai Kerja',
    title: 'Fokus ke Pabrik Berlian',
    description:
      'Tanpa syarat level apa pun, setiap shift 100 HP dibayar 20 berlian ditambah uang. Urutkan daftar pabrik dari upah tertinggi.',
  },
  {
    phase: 'Tahap 2 · Skill Ilmuwan 150',
    title: 'Buka Bahan Baku Lain',
    description:
      'Pabrik kulit, emas, minyak, dan NTE baru terbuka saat skill Ilmuwan mencapai 150. Kuota bersama wilayah di-reset pukul 04:00 WIB.',
  },
  {
    phase: 'Tahap 3 · Hemat Modal',
    title: 'Tunda Bangun Pabrik Sendiri',
    description:
      'Membangun pabrik berlian pribadi belum efisien untuk pemula karena biaya awalnya menguras modal uang.',
  },
];

export const HEALTH_ECON_RULES = [
  {
    label: 'Pulih Alami (Gratis)',
    detail: 'Pulih 3–7 HP tiap 6 menit sesuai jumlah Hospital wilayah. Dari kosong hingga penuh 100 HP butuh sekitar 1,5–3,5 jam.',
  },
  {
    label: 'Isi Instan dengan Pil',
    detail: 'Tombol Isi langsung mengembalikan 100 HP memakai 100 pil. Hanya aktif saat pil mencukupi dan memiliki jeda 10 menit.',
  },
  {
    label: 'Stok Awal 10.000 Pil',
    detail: 'Setara 100 kali isi penuh. Gunakan untuk shift kerja atau perang karena pil selalu bisa diproduksi ulang.',
  },
  {
    label: 'Balik Modal Pil',
    detail: 'Satu berlian menghasilkan 5 pil, sehingga 100 pil setara 20 berlian. Nominal ini pas tertutup bayaran satu shift pabrik berlian.',
  },
];

export const FIX_WAGE_COMPARISON = [
  {
    aspect: 'Kepastian Gaji',
    fixWage: 'Nominal tetap per shift di Karachi dan state PDI-P, mudah diperkirakan.',
    percentWage: 'Berubah mengikuti level akun, skill Ilmuwan, dan indeks Pembangunan.',
  },
  {
    aspect: 'Batas Kerja',
    fixWage: '100 HP per shift tanpa jeda selain cooldown pil 10 menit.',
    percentWage: 'Sama: satu pabrik per waktu dan wajib berada di lokasi pabrik.',
  },
  {
    aspect: 'Kuota Harian',
    fixWage: 'Kuota bersama per wilayah dan sumber daya, reset pukul 04:00 WIB.',
    percentWage: 'Sama. Jika kuota habis, pindah pabrik atau wilayah lain.',
  },
  {
    aspect: 'Cocok Untuk',
    fixWage: 'Anggota baru PDI-P yang ingin pendapatan harian stabil.',
    percentWage: 'Akun berlevel tinggi di wilayah berindeks Pembangunan tinggi.',
  },
];

export const VISA_REGIONS: VisaRegion[] = [
  {
    id: 'karachi',
    name: 'Karachi & 3 State PDI-P Lainnya',
    role: 'basis',
    roleLabel: 'Basis Ekonomi',
    visaStatus: 'Ajukan visa ke Negara, bukan langsung ke halaman provinsi.',
    workModel: 'Fix Wage stabil sebagai prioritas utama member baru.',
    recommendedFor: 'Shift rutin pabrik berlian di Karachi dan koordinasi di Mindanao, Shanghai, serta Ulan Batur.',
    notes:
      'Semua nama Negara di Diplomacia dibuat oleh pemain, misalnya Shanghai Socialist People. Hanya nama Provinsi atau Wilayah yang mengikuti dunia nyata.',
  },
  {
    id: 'home-region',
    name: 'Wilayah Dalam Negeri',
    role: 'rumah',
    roleLabel: 'Wilayah Awal',
    visaStatus: 'Tidak perlu visa tambahan selama berada di wilayah asal.',
    workModel: 'Bervariasi. Cek besaran upah dan kuota sebelum bekerja.',
    recommendedFor: 'Mengklaim modal awal, memasang SK-47, dan menuntaskan 6 misi pemula.',
    notes:
      'Begitu misi pemula dan gabung PDI-P selesai, segera ajukan visa ke negara pemilik Karachi lalu pindah untuk bekerja Fix Wage.',
  },
  {
    id: 'frontline',
    name: 'Zona Perang / Perbatasan',
    role: 'front',
    roleLabel: 'Front Aktif',
    visaStatus: 'Wajib terbang ke wilayah penyerang atau bertahan saat perang penaklukan.',
    workModel: 'Tidak disarankan untuk kerja harian rutin.',
    recommendedFor: 'Mobilisasi ketika ada order perang resmi dari @Diplomacia Indonesia.',
    notes:
      'Jika durasi penerbangan melebihi 10 menit, isi HP dengan pil saat masih di pesawat agar cooldown tuntas sebelum mendarat.',
  },
];

export const RELOCATION_STEPS = [
  {
    step: '1',
    title: 'Klik nama Negara pada halaman provinsi',
    detail: 'Jangan ajukan visa dari provinsi. Ketuk nama negara untuk masuk ke halaman Tab Negara.',
  },
  {
    step: '2',
    title: 'Ajukan Visa atau Permohonan Warga',
    detail: 'Di dalam Tab Negara, seluruh tombol pengajuan Visa dan kewarganegaraan tersedia.',
  },
  {
    step: '3',
    title: 'Gulir ke bawah ke daftar Wilayah',
    detail: 'Setelah masuk ke Tab Negara tujuan, gulir sedikit ke bawah lalu pilih provinsi Karachi.',
  },
  {
    step: '4',
    title: 'Terbang dan cek nama Provinsi',
    detail: 'Nama negara seperti Maharlika atau Nusavalon dibuat pemain. Selalu jadikan nama Provinsi sebagai patokan lokasi.',
  },
];

export const UNIT_STRENGTHS = [
  { unit: 'Infanteri', strength: 1, starter: '200 unit awal' },
  { unit: 'Tank', strength: 2, starter: 'Pelatihan instan' },
  { unit: 'Kapal Perang', strength: 3, starter: 'Pelatihan instan' },
  { unit: 'Jet Tempur', strength: 4, starter: '100 unit awal' },
  { unit: 'Rudal Balistik', strength: 5, starter: 'Pelatihan instan' },
];

export const WAR_MODES = [
  {
    name: 'Operasi Militer',
    rate: '1 serangan / jam selama 24 jam',
    cost: 'Gratis · 0 HP · 0 Pil',
    note: 'Cara termudah meraih XP gratis memakai Free Hit. Cukup bergabung sekali sehari di tab Perang.',
  },
  {
    name: 'Perang Otomatis — Normal',
    rate: 'Hingga 2 serangan / jam selama 24 jam',
    cost: 'Gratis · Tanpa pil',
    note: 'Berjalan otomatis seharian tanpa mengurangi persediaan pil Anda.',
  },
  {
    name: 'Perang Otomatis — Fokus Penuh',
    rate: 'Hingga ~7 serangan / jam selama 24 jam',
    cost: 'Memakai pil',
    note: 'Aktifkan hanya saat perang besar atau sesuai arahan @Diplomacia Indonesia.',
  },
];

export const THREE_HIT_STEPS = [
  {
    phase: 'Tahap 1 · Sebelum Berangkat',
    title: 'Simpan Free Hit per Jam',
    detail: 'Pastikan jatah satu Free Hit per jam belum terpakai sebelum berangkat menuju front.',
  },
  {
    phase: 'Tahap 2 · Di Pesawat',
    title: 'Isi HP dengan Pil saat terbang',
    detail: 'Pulihkan HP ke 100 selama perjalanan supaya cooldown 10 menit langsung berjalan di udara.',
  },
  {
    phase: 'Tahap 3 · Durasi Penerbangan',
    title: 'Pastikan lebih dari 10 menit',
    detail: 'Dengan penerbangan di atas 10 menit, cooldown pil selesai sebelum Anda tiba di lokasi.',
  },
  {
    phase: 'Tahap 4 · Saat Mendarat',
    title: 'Lepas 3 serangan beruntun',
    detail: 'Jalankan urutan Free Hit, serangan 100 HP, isi penuh dengan pil, lalu serangan 100 HP kedua.',
  },
];

export const WAR_RULES = [
  {
    title: 'Ikuti Order @Diplomacia Indonesia',
    detail:
      'Semua anggota menyerang target yang sama agar daya dobrak maksimal dan pil tidak terbuang percuma.',
  },
  {
    title: 'Free Hit & Serangan 100 HP',
    detail:
      'Tiap pemain mendapat satu Free Hit gratis setiap jam. Setiap serangan tambahan membutuhkan 100 HP.',
  },
  {
    title: 'Pasukan Utama & Cadangan',
    detail:
      'Hanya pasukan utama berkapasitas 400 + level Barak yang memberi damage. Cadangan tidak ikut bertempur, tetapi otomatis mengisi kekurangan.',
  },
  {
    title: 'Risiko Kehilangan Pasukan',
    detail:
      'Tiap serangan memiliki peluang 9% mengurangi 1% pasukan utama. Pada perang penaklukan, wajib terbang ke wilayah penyerang atau bertahan lebih dulu.',
  },
];

export const HEALTH_TIERS: HealthTier[] = [
  {
    id: 'hi-0-3',
    tier: 1,
    rangeLabel: 'Index 0–3',
    label: 'Pemulihan Dasar',
    hpPer24h: 720,
    estimatedDm: 144,
    indexRaceRole: 'Wilayah awal dengan fasilitas kesehatan minim.',
    recommendation:
      'Hemat sumber daya dan andalkan Free Hit atau Operasi Militer sambil menabung untuk pindah ke wilayah berindeks lebih tinggi.',
  },
  {
    id: 'hi-4-6',
    tier: 2,
    rangeLabel: 'Index 4–6',
    label: 'Pemulihan Menengah',
    hpPer24h: 960,
    estimatedDm: 192,
    indexRaceRole: 'Cukup untuk ritme harian santai dan misi pemula.',
    recommendation:
      'Nyaman untuk memadukan shift kerja dan serangan rutin. Tetap utamakan uang untuk upgrade perks.',
  },
  {
    id: 'hi-7-9',
    tier: 3,
    rangeLabel: 'Index 7–9',
    label: 'Pemulihan Tinggi (Karachi 8/10)',
    hpPer24h: 1200,
    estimatedDm: 240,
    indexRaceRole: 'Ideal untuk basis aktif seperti Karachi dengan Kesehatan 8/10.',
    recommendation:
      'Paling pas untuk anggota aktif PDI-P: pemulihan harian kuat dan menghemat banyak pil dalam jangka panjang.',
  },
  {
    id: 'hi-10',
    tier: 4,
    rangeLabel: 'Index 10',
    label: 'Pemulihan Maksimal Standar',
    hpPer24h: 1440,
    estimatedDm: 288,
    indexRaceRole: 'Unggul dalam persaingan Index Race antar negara.',
    recommendation:
      'Memberi daya tahan tinggi untuk rotasi perang panjang. Pertimbangkan donasi pembangunan Hospital bersama komunitas.',
  },
  {
    id: 'hi-10-plus',
    tier: 5,
    rangeLabel: 'Index 10+',
    label: 'Pemulihan Puncak',
    hpPer24h: 1680,
    estimatedDm: 336,
    indexRaceRole: 'Puncak Index Race dengan efisiensi logistik tertinggi.',
    recommendation:
      'Pemulihan HP dan nilai berlian terbesar per 24 jam. Pastikan biaya pembangunan Hospital tetap seimbang dengan kas komunitas.',
  },
];

export const RESOURCE_EFFICIENCY_TIPS = [
  {
    title: 'Pembangunan Hospital',
    detail:
      'Timbang biaya, ketersediaan bahan, dan manfaat jangka panjang sebelum berdonasi ke provinsi agar kebutuhan lain tidak terganggu.',
  },
  {
    title: 'Utamakan Uang untuk Perks',
    detail:
      'Gunakan uang untuk menaikkan perks dan simpan berlian Anda. Pemakaian berlian baru layak dipertimbangkan di atas level 300.',
  },
  {
    title: 'Bangun Pabrik Secara Bertahap',
    detail:
      'Membangun pabrik di level awal menguras banyak berlian. Dahulukan kebutuhan mendesak sesuai kemampuan keuangan akun.',
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: 'faq-grup',
    question: 'Untuk misi kelompok pemula, harus bergabung ke mana?',
    answer:
      'Bergabunglah dengan Partai Demokrasi Indonesia-Pusat (PDI-P), yang mengelola 4 state resmi: Karachi sebagai basis ekonomi utama, Mindanao, Shanghai, dan Ulan Batur.',
    category: 'Hari Pertama',
  },
  {
    id: 'faq-username',
    question: 'Apakah ganti nama pengguna berbayar?',
    answer:
      'Perubahan pertama di Profil > Pengaturan gratis. Perubahan kedua dan seterusnya dikenakan biaya 50 berlian.',
    category: 'Akun',
  },
  {
    id: 'faq-reset',
    question: 'Kapan kuota kerja di-reset & mengapa pabrik berlian balik modal?',
    answer:
      'Kuota harian di-reset pukul 04:00 WIB (00:00 waktu Turki). Satu shift pabrik berlian membayar 20 berlian ditambah uang, pas menutup biaya 100 pil sehingga berlian kembali utuh dan uang menjadi untung bersih.',
    category: 'Ekonomi',
  },
  {
    id: 'faq-pabrik-lain',
    question: 'Kenapa pabrik kulit, emas, minyak, dan NTE belum muncul?',
    answer:
      'Pabrik tersebut baru terbuka setelah skill Ilmuwan mencapai level 150. Sebelum itu, fokus saja bekerja di pabrik berlian.',
    category: 'Ekonomi',
  },
  {
    id: 'faq-visa-negara',
    question: 'Kenapa tidak bisa mengajukan visa langsung di provinsi Karachi?',
    answer:
      'Visa diajukan ke Negara, bukan provinsi. Klik nama negara pada halaman provinsi, seperti Shanghai Socialist People, untuk membuka Tab Negara tempat tombol Ajukan Visa berada.',
    category: 'Visa',
  },
  {
    id: 'faq-perks',
    question: 'Kapan sebaiknya memakai berlian untuk upgrade perks?',
    answer:
      'Prioritaskan uang untuk upgrade perks agar berlian tetap hemat. Baru pertimbangkan memakai berlian setelah level perk di atas 300.',
    category: 'Efisiensi',
  },
  {
    id: 'faq-akademi-buff',
    question: 'Apakah bangunan Akademi Militer bersifat permanen?',
    answer:
      'Tidak. Bangunan Artileri maupun Teknik adalah buff sementara seharga Rp250.000 yang runtuh 7 hari setelah dibangun. Jumlah syarat bangunannya juga menyesuaikan peringkat pemain.',
    category: 'Akademi',
  },
  {
    id: 'faq-tanya',
    question: 'Ke mana harus bertanya jika masih bingung?',
    answer:
      'Tanyakan di @Pertanyaan, ikuti panduan @First Movement Academy, atau bergabung langsung ke Grup WhatsApp komunitas resmi.',
    category: 'Komunitas',
  },
];

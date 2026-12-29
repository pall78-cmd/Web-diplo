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

export interface SearchableEntry {
  id: string;
  tab: TabId;
  tabLabel: string;
  title: string;
  snippet: string;
  keywords: string[];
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
  { range: 'Skill 150–200', target: '+10% s.d. +12%', note: 'Cocok untuk mempercepat upgrade level menengah.' },
  { range: 'Skill 200+', target: 'Hingga +15%', note: 'Baru layak dikejar bila dana mencukupi & akun aktif.' },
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

export const PDIP_STATES: PdipState[] = [
  {
    id: 'karachi',
    name: 'Karachi',
    roleLabel: 'Basis Utama',
    url: 'https://diplomacia.com.tr/world/region/karaci',
    slug: '/world/region/karaci',
    isPrimaryBase: true,
    note: 'Pusat kerja Fix Wage pabrik berlian untuk anggota baru PDI-P (Kesehatan 8/10).',
  },
  {
    id: 'mindanao',
    name: 'Mindanao',
    roleLabel: 'State PDI-P',
    url: 'https://diplomacia.com.tr/world/region/mindanao',
    slug: '/world/region/mindanao',
    note: 'Wilayah resmi milik Partai Demokrasi Indonesia-Pusat (PDI-P).',
  },
  {
    id: 'shanghai',
    name: 'Shanghai',
    roleLabel: 'State PDI-P',
    url: 'https://diplomacia.com.tr/world/region/sanghay',
    slug: '/world/region/sanghay',
    note: 'Wilayah resmi milik Partai Demokrasi Indonesia-Pusat (PDI-P).',
  },
  {
    id: 'ulan-batur',
    name: 'Ulan Batur',
    roleLabel: 'State PDI-P',
    url: 'https://diplomacia.com.tr/world/region/ulanbatur',
    slug: '/world/region/ulanbatur',
    note: 'Wilayah resmi milik Partai Demokrasi Indonesia-Pusat (PDI-P).',
  },
];

export const PDIP_PROFILE = {
  headline: 'Mengapa harus PDI-P?',
  tagline: 'Duduk sama rata, makan sama rasa',
  motto: 'Kebersamaan adalah kunci',
  description:
    'Partai Demokrasi Indonesia – Pusat (PDI-P) adalah partai yang menganut politik kerakyatan dan mengutamakan kepentingan bersama. PDI-P meyakini kebijakan harus berpihak kepada rakyat, mendorong kemajuan bersama, serta menjadi partai yang transparan dan responsif terhadap aspirasi para anggota/kader.',
  divisions: [
    {
      title: 'Akademi Pemula',
      detail: 'oleh Divisi First Movement Academy',
    },
    {
      title: 'Program KIP',
      detail: '',
    },
    {
      title: 'Akses Pekerjaan Global',
      detail: 'oleh Divisi Tenaga Kerja',
    },
    {
      title: 'Artikel dan Pers',
      detail: 'oleh Divisi Jurnalistik',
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
  party: 'Partai Demokrasi Indonesia-Pusat (PDIP)',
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
    definition: 'Gaji tetap per shift di pabrik Karachi dan state milik Partai Demokrasi Indonesia-Pusat (PDI-P), bukan hitungan persenan.',
  },
  {
    term: 'Free Hit',
    definition: '1 serangan gratis per jam tanpa mengurangi HP. Serangan tambahan butuh 100 HP per hit.',
  },
  {
    term: 'Health Index',
    definition: 'Indeks pemulihan HP wilayah per 24 jam (720 HP pada 0–3 hingga 1.680 HP pada 10+).',
  },
  {
    term: 'Cooldown Pil',
    definition: 'Jeda 10 menit tiap habis mengisi penuh 100 HP memakai pil (1 pil = 1 HP, 1 berlian = 5 pil).',
  },
];

export const DAY_ONE_CHECKLIST: ChecklistStep[] = [
  {
    id: 'lengkapi-sk47',
    order: '01',
    title: 'Lengkapi senapan SK-47 di Inventaris',
    summary: 'Buka menu samping > Inventaris > Lengkapi. Masa berlaku 30 hari dimulai saat Anda mendaftar.',
    detail:
      'Senapan SK-47 langsung diberikan sejak awal bersama 200 infanteri, 100 jet tempur, serta masing-masing 1.000 kulit, emas, minyak, dan NTE. Segera pasang agar setiap serangan dan latihan memberi damage maksimal sejak hari pertama.',
    reward: 'SK-47 (30 Hari)',
    category: 'Perlengkapan',
  },
  {
    id: 'ubah-username',
    order: '02',
    title: 'Ubah nama pengguna di Profil > Pengaturan',
    summary: 'Perubahan nama pengguna pertama gratis; setelah itu dikenakan biaya 50 berlian.',
    detail:
      'Gunakan nama panggilan yang mudah dikenali anggota Partai Demokrasi Indonesia-Pusat agar koordinasi lowongan kerja, visa, dan order perang di grup berjalan lancar.',
    reward: 'Gratis 1× pertama',
    category: 'Akun',
  },
  {
    id: 'pilih-kelas',
    order: '03',
    title: 'Pilih kelas karakter (baca panduan kelas dulu)',
    summary: 'Pelajari fungsi tiap kelas sebelum mengunci pilihan karakter utama Anda.',
    detail:
      'Tanyakan di @Pertanyaan atau grup WA komunitas apabila masih ragu memilih kelas yang paling cocok dengan gaya main ekonomi atau tempur.',
    reward: 'Arah build karakter',
    category: 'Karakter',
  },
  {
    id: 'misi-pemula-pdip',
    order: '04',
    title: 'Selesaikan 6 misi pemula & gabung Partai Demokrasi Indonesia-Pusat',
    summary: 'Klaim total 450.000 uang dan 1.250 berlian dari halaman Beranda. Untuk misi kelompok, gabung Partai Demokrasi Indonesia-Pusat.',
    detail:
      'Enam misi pemula di halaman Beranda memberi suntikan modal terbesar di hari pertama (450.000 uang dan 1.250 berlian). Saat mencapai misi kelompok, langsung bergabunglah dengan Partai Demokrasi Indonesia-Pusat (PDIP) agar mendapat bimbingan resmi komunitas.',
    reward: '450.000 Uang · 1.250 Berlian',
    category: 'Misi Pemula',
  },
  {
    id: 'login-harian',
    order: '05',
    title: 'Klaim hadiah login harian (akumulasi mingguan)',
    summary: 'Login beruntun hingga mencapai 75.000 uang & 5 berlian per hari. Terlewat 1 hari akan reset.',
    detail:
      'Hadiah harian naik bertahap selama satu minggu penuh sampai 75.000 uang dan 5 berlian tiap hari. Jangan sampai bolong satu hari pun supaya bonus tidak kembali ke hari pertama.',
    reward: 'Hingga 75K Uang · 5 Berlian/hari',
    category: 'Rutinitas',
  },
  {
    id: 'visa-kerja-karachi',
    order: '06',
    title: 'Ajukan visa ke negara Karachi & kerja shift pertama',
    summary: 'Masuk tab Bisnis > Pabrik Wilayah > pabrik berlian (Fix Wage) sebelum reset pukul 07:00 WIB.',
    detail:
      'Pastikan Anda mengajukan visa ke Negara (bukan provinsi), lalu terbang ke Karachi atau salah satu dari 4 state PDI-P (Mindanao, Shanghai, Karachi, Ulan Batur). Mulai dari pabrik berlian karena tanpa syarat dan membayar 20 berlian + uang per shift (100 HP). Anda juga sudah punya 10.000 pil kesehatan awal (setara 100× isi penuh).',
    reward: '20 Berlian + Uang / shift',
    category: 'Ekonomi',
  },
];

export const STARTER_RESOURCES = [
  { label: 'Uang & Berlian Awal', value: '250K · 1K', note: 'Plus hadiah 6 misi pemula: +450K uang & +1.250 berlian.' },
  { label: 'Pil Kesehatan Awal', value: '10.000 Pil', note: 'Setara 100× isi penuh (1 pil = 1 HP). Pakai saja, jangan ditimbun.' },
  { label: 'Pasukan & Sumber Daya', value: '200 · 100', note: '200 infanteri, 100 jet tempur, serta 1.000 kulit, emas, minyak, NTE.' },
  { label: 'Senapan SK-47', value: '30 Hari', note: 'Pasang via menu samping > Inventaris > Lengkapi sejak daftar.' },
];

export const ECONOMY_PRIORITIES = [
  {
    phase: 'Mulai Kerja',
    title: 'Langsung Gas ke Pabrik Berlian',
    description:
      'Tanpa syarat apa pun, setiap shift (100 HP) dibayar 20 berlian + uang. Urutkan daftar pabrik berdasarkan upah terbesar agar penghasilan maksimal.',
  },
  {
    phase: 'Skill Ilmuwan 150',
    title: 'Buka Kulit, Emas, Minyak & NTE',
    description:
      'Pabrik sumber daya lain baru muncul saat skill Ilmuwan mencapai 150. Perhatikan kuota harian bareng-bareng per wilayah yang reset pukul 07:00 WIB.',
  },
  {
    phase: 'Modal & Efisiensi',
    title: 'Tunda Bikin Pabrik Sendiri',
    description:
      'Pabrik berlian sendiri (10.000 uang, pemilik dapat 15.000 berlian/malam dari total shift) tidak disarankan untuk pemula karena akhirnya justru boros uang.',
  },
];

export const HEALTH_ECON_RULES = [
  {
    label: 'Pulih Alami (Gratis)',
    detail: '3–7 HP tiap 6 menit tergantung jumlah Hospital wilayah (1,5–3,5 jam dari kosong sampai penuh 100 HP).',
  },
  {
    label: 'Isi Instan Pakai Pil',
    detail: 'Tombol Isi langsung mengembalikan ke 100 HP (1 pil = 1 HP), hanya bisa jika cukup untuk isi penuh, cooldown 10 menit.',
  },
  {
    label: 'Stok Awal 10.000 Pil',
    detail: 'Setara 100 kali isi penuh. Pakai untuk kerja atau perang, jangan ditimbun karena bisa diproduksi ulang.',
  },
  {
    label: 'Produksi Pil (Break-even)',
    detail: '1 berlian = 5 pil → 100 pil = 20 berlian. Pas dengan bayaran 1 shift pabrik berlian, jadi berlian balik modal dan tetap untung uang.',
  },
];

export const FIX_WAGE_COMPARISON = [
  {
    aspect: 'Kepastian Gaji',
    fixWage: 'Nominal tetap per shift (Karachi · state PDIP), mudah dihitung',
    percentWage: 'Berubah mengikuti level akun, skill Ilmuwan, & indeks Pembangunan',
  },
  {
    aspect: 'Batas Kerja',
    fixWage: '100 HP per shift, tanpa cooldown selain jeda pil 10 menit',
    percentWage: 'Sama: 1 pabrik dalam 1 waktu & wajib berada di wilayah pabrik',
  },
  {
    aspect: 'Kuota Harian',
    fixWage: 'Kuota bersama per wilayah & sumber daya; reset 07:00 WIB',
    percentWage: 'Sama; bila kuota habis, pindah pabrik atau pindah wilayah',
  },
  {
    aspect: 'Cocok Untuk',
    fixWage: 'Pemain baru Partai Demokrasi Indonesia-Pusat & grinding stabil',
    percentWage: 'Akun berlevel tinggi di wilayah berindeks Pembangunan (jalan) tinggi',
  },
];

export const VISA_REGIONS: VisaRegion[] = [
  {
    id: 'karachi',
    name: 'Karachi & 3 State PDI-P Lainnya',
    role: 'basis',
    roleLabel: 'Basis Ekonomi',
    visaStatus: 'Ajukan visa ke Negara (contoh di layar: Shanghai Socialist People), bukan ke provinsi',
    workModel: 'Fix Wage stabil (prioritas utama pemain baru)',
    recommendedFor: 'Kerja rutin pabrik berlian di Karachi serta koordinasi di Mindanao, Shanghai, dan Ulan Batur',
    notes:
      'Empat state resmi milik PDI-P adalah Mindanao, Shanghai, Karachi, dan Ulan Batur. Semua nama Negara di Diplomacia dibuat oleh pemain — hanya nama Provinsi/Wilayah yang sesuai lokasi dunia nyata.',
  },
  {
    id: 'home-region',
    name: 'Wilayah Dalam Negeri / Awal',
    role: 'rumah',
    roleLabel: 'Wilayah Awal',
    visaStatus: 'Tanpa visa tambahan selama berada di region sendiri',
    workModel: 'Bervariasi (cek upah & kuota sebelum bekerja)',
    recommendedFor: 'Klaim modal awal, pasang SK-47, dan selesaikan 6 misi pemula Beranda',
    notes:
      'Setelah misi pemula dan gabung Partai Demokrasi Indonesia-Pusat selesai, segera ajukan visa ke negara pemilik Karachi lalu pindah untuk mulai shift Fix Wage.',
  },
  {
    id: 'frontline',
    name: 'Zona Perang / Perbatasan',
    role: 'front',
    roleLabel: 'Front Aktif',
    visaStatus: 'Wajib terbang ke wilayah penyerang atau bertahan untuk perang penaklukan',
    workModel: 'Tidak disarankan untuk grinding kerja rutin',
    recommendedFor: 'Mobilisasi saat ada order perang resmi @Diplomacia Indonesia',
    notes:
      'Manfaatkan strategi 3 Hit bila durasi penerbangan lebih dari 10 menit: isi HP dengan pil saat masih di pesawat agar cooldown selesai sebelum mendarat.',
  },
];

export const RELOCATION_STEPS = [
  {
    step: '1',
    title: 'Klik nama Negara pada halaman provinsi',
    detail: 'Jangan ajukan visa ke provinsi. Klik nama negara (bagian yang dilingkari di tangkapan layar) untuk masuk ke Tab Negara.',
  },
  {
    step: '2',
    title: 'Ajukan Visa atau Permohonan Warga Negara',
    detail: 'Di dalam Tab Negara, tersedia semua tombol untuk mengajukan Visa maupun permohonan kewarganegaraan.',
  },
  {
    step: '3',
    title: 'Scroll ke bawah menuju daftar Wilayah / Provinsi',
    detail: 'Setelah masuk Tab Negara yang dituju, scroll sedikit ke bawah lalu pilih provinsi Karachi.',
  },
  {
    step: '4',
    title: 'Terbang & ingat peta negara buatan pemain',
    detail: 'Nama negara (seperti Shanghai Socialist People, Maharlika, atau Nusavalon) dibuat player — patokan geografis hanya pada nama Provinsi.',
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
    name: 'Operasi Militer (Gratis)',
    rate: '1 serangan / jam (24 jam)',
    cost: '0 HP · 0 Pil (memakai Free Hit)',
    note: 'Cara termudah untuk menang & dapat XP gratis. Cukup gabung sekali sehari di tab Perang.',
  },
  {
    name: 'Perang Otomatis — Normal',
    rate: 'Hingga 2 serangan / jam (24 jam)',
    cost: 'Gratis, tanpa pil',
    note: 'Aktif otomatis selama 24 jam tanpa menguras stok pil Anda.',
  },
  {
    name: 'Perang Otomatis — Fokus Penuh',
    rate: 'Hingga ~7 serangan / jam (24 jam)',
    cost: 'Menggunakan pil',
    note: 'Gunakan hanya saat war besar atau sesuai arahan @Diplomacia Indonesia.',
  },
];

export const THREE_HIT_STEPS = [
  {
    phase: '1 · Sebelum Berangkat',
    title: 'Siapkan Free Hit per Jam',
    detail: 'Pastikan jatah 1 Free Hit per jam Anda belum dipakai sebelum berangkat menuju Front War.',
  },
  {
    phase: '2 · Di Dalam Pesawat',
    title: 'Isi HP dengan Pil saat terbang',
    detail: 'Gunakan pil untuk memulihkan HP ke 100 sebelum atau selama perjalanan agar cooldown 10 menit langsung berjalan.',
  },
  {
    phase: '3 · Syarat Durasi',
    title: 'Waktu terbang lebih dari 10 menit',
    detail: 'Pastikan durasi penerbangan > 10 menit supaya cooldown pil selesai saat Anda masih di udara.',
  },
  {
    phase: '4 · Setelah Mendarat',
    title: 'Lepas rangkaian 3 HIT beruntun',
    detail: 'Hit 1 (Free Hit) → Hit 2 (100 HP) → Pulihkan HP dengan pil → Hit 3 (100 HP).',
  },
];

export const WAR_RULES = [
  {
    title: 'Tunggu Order Resmi @Diplomacia Indonesia',
    detail:
      'Semua anggota menyerang target perang yang sama agar daya dobrak maksimal dan pil tidak terbuang sia-sia.',
  },
  {
    title: 'Free Hit & Serangan Tambahan (100 HP)',
    detail:
      'Tiap pemain mendapat 1 Free Hit gratis per jam tanpa mengurangi HP. Setiap serangan tambahan membutuhkan 100 HP.',
  },
  {
    title: 'Kapasitas Pasukan Utama & Cadangan',
    detail:
      'Hanya pasukan utama yang memberi damage (kapasitas 400 + level Barak). Cadangan tidak ikut bertempur/mati tetapi otomatis menggantikan kerugian — jaga selalu penuh.',
  },
  {
    title: 'Risiko Kehilangan Pasukan (9% → 1%)',
    detail:
      'Setiap serangan memiliki peluang 9% mengurangi 1% pasukan utama Anda. Untuk perang penaklukan, wajib terbang ke wilayah penyerang atau bertahan lebih dulu.',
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
    indexRaceRole: 'Wilayah awal dengan fasilitas kesehatan minim',
    recommendation:
      'Fokus menghemat sumber daya dan andalkan Free Hit / Operasi Militer sambil menabung untuk pindah ke wilayah berindeks lebih tinggi.',
  },
  {
    id: 'hi-4-6',
    tier: 2,
    rangeLabel: 'Index 4–6',
    label: 'Pemulihan Menengah',
    hpPer24h: 960,
    estimatedDm: 192,
    indexRaceRole: 'Cukup untuk ritme harian santai & misi pemula',
    recommendation:
      'Mulai nyaman untuk kombinasi shift kerja dan serangan rutin. Upgrade perks tetap utamakan Cash.',
  },
  {
    id: 'hi-7-9',
    tier: 3,
    rangeLabel: 'Index 7–9',
    label: 'Pemulihan Tinggi (Setara Karachi 8/10)',
    hpPer24h: 1200,
    estimatedDm: 240,
    indexRaceRole: 'Sangat ideal untuk basis aktif seperti Karachi (Kesehatan 8/10)',
    recommendation:
      'Optimal untuk anggota aktif Partai Demokrasi Indonesia-Pusat: pemulihan harian kuat dan sangat hemat pil dalam jangka panjang.',
  },
  {
    id: 'hi-10',
    tier: 4,
    rangeLabel: 'Index 10',
    label: 'Pemulihan Maksimal Standar',
    hpPer24h: 1440,
    estimatedDm: 288,
    indexRaceRole: 'Unggul dalam persaingan Index Race antar negara',
    recommendation:
      'Daya tahan sangat tinggi untuk rotasi perang panjang. Pertimbangkan donasi pembangunan Hospital bersama komunitas.',
  },
  {
    id: 'hi-10-plus',
    tier: 5,
    rangeLabel: 'Index 10+',
    label: 'Pemulihan Puncak',
    hpPer24h: 1680,
    estimatedDm: 336,
    indexRaceRole: 'Puncak Index Race & efisiensi logistik tertinggi',
    recommendation:
      'Memberikan pemulihan HP dan estimasi DM terbesar per 24 jam. Pastikan biaya pembangunan Hospital tetap seimbang dengan kas komunitas.',
  },
];

export const RESOURCE_EFFICIENCY_TIPS = [
  {
    title: 'Pembangunan Hospital',
    detail:
      'Pertimbangkan biaya, ketersediaan sumber daya, dan manfaat jangka panjang sebelum donasi ke provinsi agar tidak mengganggu kebutuhan lain.',
  },
  {
    title: 'Upgrade Perks: Prioritaskan Cash',
    detail:
      'Gunakan Cash untuk upgrade perks dan simpan Diamond. Baru pertimbangkan memakai Diamond ketika level perk sudah di atas 300.',
  },
  {
    title: 'Jangan Terburu-buru Membangun Pabrik',
    detail:
      'Pembangunan pabrik di level awal menguras Diamond. Prioritaskan kebutuhan paling mendesak dan bangun bertahap sesuai kemampuan finansial.',
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: 'faq-grup',
    question: 'Untuk misi kelompok pemula, harus bergabung ke mana?',
    answer:
      'Bergabunglah dengan Partai Demokrasi Indonesia-Pusat (PDIP), yang mengelola 4 state resmi: Mindanao, Shanghai, Karachi (basis ekonomi utama), dan Ulan Batur.',
    category: 'Hari Pertama',
  },
  {
    id: 'faq-username',
    question: 'Apakah ganti nama pengguna berbayar?',
    answer:
      'Perubahan nama pengguna pertama di Profil > Pengaturan gratis. Perubahan kedua dan seterusnya dikenakan biaya 50 berlian.',
    category: 'Akun',
  },
  {
    id: 'faq-reset',
    question: 'Kapan reset kuota kerja harian & mengapa pabrik berlian break-even?',
    answer:
      'Kuota harian per wilayah dan sumber daya di-reset pukul 07:00 WIB (tengah malam waktu Turki). 1 shift pabrik berlian membayar 20 berlian + uang, pas dengan biaya 100 pil (1 berlian = 5 pil) sehingga kerja pakai pil balik modal berlian dan tetap untung uang.',
    category: 'Ekonomi',
  },
  {
    id: 'faq-pabrik-lain',
    question: 'Kenapa pabrik kulit, emas, minyak, dan NTE belum muncul?',
    answer:
      'Jenis pabrik tersebut baru terbuka setelah skill Ilmuwan Anda mencapai level 150. Sebelum itu, fokus saja pada pabrik berlian.',
    category: 'Ekonomi',
  },
  {
    id: 'faq-visa-negara',
    question: 'Kenapa saya tidak bisa mengajukan visa langsung di provinsi Karachi?',
    answer:
      'Karena Visa diajukan ke Negara, bukan provinsi. Klik nama negara yang tertera di halaman provinsi (contoh: Shanghai Socialist People) untuk masuk ke Tab Negara, tempat tombol Ajukan Visa berada.',
    category: 'Visa',
  },
  {
    id: 'faq-perks',
    question: 'Kapan sebaiknya memakai Diamond untuk upgrade perks?',
    answer:
      'Prioritaskan Cash untuk upgrade perks agar Diamond tetap hemat. Baru pertimbangkan memakai Diamond saat level perk sudah berada di atas 300.',
    category: 'Efisiensi',
  },
  {
    id: 'faq-akademi-buff',
    question: 'Apakah bangunan Akademi Militer bersifat permanen?',
    answer:
      'Tidak. Setiap bangunan Akademi Artileri maupun Teknik hanyalah BUFF sementara seharga Rp250.000 yang runtuh 7 hari setelah dibangun, dan syarat jumlah bangunannya berubah mengikuti peringkat pemain.',
    category: 'Akademi',
  },
  {
    id: 'faq-tanya',
    question: 'Ke mana harus bertanya jika masih ada hal yang kurang jelas?',
    answer:
      'Tanyakan di @Pertanyaan, ikuti bimbingan @First Movement Academy, atau gabung langsung ke Grup WhatsApp Komunitas resmi.',
    category: 'Komunitas',
  },
];

export const SEARCHABLE_ENTRIES: SearchableEntry[] = [
  ...DAY_ONE_CHECKLIST.map((item) => ({
    id: `chk-${item.id}`,
    tab: 'hari-pertama' as TabId,
    tabLabel: 'Hari Pertama',
    title: item.title,
    snippet: item.summary,
    keywords: [item.category, item.reward, item.detail, 'sk-47', 'partai demokrasi indonesia pusat', 'pdip', 'misi pemula', '450.000', '1.250', '50 berlian'],
  })),
  {
    id: 'eco-fix-wage',
    tab: 'ekonomi',
    tabLabel: 'Ekonomi & Kerja',
    title: 'Cara Kerja Pabrik Berlian Fix Wage (Karachi)',
    snippet: '100 HP per shift, bayaran 20 berlian + uang. Break-even dengan 100 pil (1 berlian = 5 pil).',
    keywords: ['karachi', 'fix wage', 'pabrik berlian', '20 berlian', 'ilmuwan 150', 'kulit', 'emas', 'minyak', 'nte', 'bisnis', 'pabrik wilayah', '07:00', 'turki', '10.000 pil'],
  },
  {
    id: 'eco-pabrik-saya',
    tab: 'ekonomi',
    tabLabel: 'Ekonomi & Kerja',
    title: 'Pabrik Sendiri (10.000 Uang) — Kenapa Tidak Disarankan',
    snippet: 'Pemilik dapat 15.000 berlian tiap malam dari jumlah shift, namun boros uang untuk pemula.',
    keywords: ['pabrik saya', '10.000', '15.000', 'boros'],
  },
  {
    id: 'pdip-profile',
    tab: 'hari-pertama' as TabId,
    tabLabel: 'Hari Pertama',
    title: 'Profil & Divisi Resmi PDI-P (termasuk Jalur State Leader)',
    snippet: 'Akademi Pemula, Program KIP, Akses Pekerjaan Global, Artikel dan Pers, serta Jalur State Leader (Shanghai, Mindanao & Ulan Batur).',
    keywords: [
      'pdip',
      'pdi-p',
      'partai demokrasi indonesia pusat',
      'divisi',
      'kip',
      'program kip',
      'first movement academy',
      'tenaga kerja',
      'jurnalistik',
      'artikel',
      'pers',
      'state leader',
      'leader state',
      'shanghai',
      'mindanao',
      'ulan batur',
      'duduk sama rata',
      'kebersamaan',
    ],
  },
  ...PDIP_STATES.map((state) => ({
    id: `state-${state.id}`,
    tab: 'visa' as TabId,
    tabLabel: 'Visa & Peta',
    title: `${state.name} — ${state.roleLabel} (PDI-P)`,
    snippet: `${state.note} (${state.slug})`,
    keywords: ['state', 'pdip', 'pdi-p', 'wilayah', 'link', state.name.toLowerCase(), state.slug, 'mindanao', 'shanghai', 'sanghay', 'karachi', 'karaci', 'ulan batur', 'ulanbatur'],
  })),
  ...VISA_REGIONS.map((region) => ({
    id: `visa-${region.id}`,
    tab: 'visa' as TabId,
    tabLabel: 'Visa & Peta',
    title: region.name,
    snippet: `${region.roleLabel} — ${region.workModel}`,
    keywords: ['visa', 'negara', 'provinsi', 'shanghai socialist people', 'hayase yuka', 'maharlika', 'nusavalon', 'mindanao', 'shanghai', 'ulan batur', region.notes],
  })),
  ...WAR_MODES.map((mode) => ({
    id: `warmode-${mode.name}`,
    tab: 'perang' as TabId,
    tabLabel: 'Perang & Taktik',
    title: mode.name,
    snippet: `${mode.rate} · ${mode.cost}`,
    keywords: ['operasi militer', 'perang otomatis', 'normal', 'fokus penuh', 'xp gratis', 'barak', '400', 'infanteri', 'tank', 'kapal perang', 'jet tempur', 'rudal balistik'],
  })),
  ...THREE_HIT_STEPS.map((step) => ({
    id: `threehit-${step.phase}`,
    tab: 'perang' as TabId,
    tabLabel: 'Perang & Taktik',
    title: `Taktik 3 Hit — ${step.title}`,
    snippet: step.detail,
    keywords: ['3 hit', 'terbang', 'pesawat', '10 menit', 'cooldown', 'free hit', 'pil', 'front war'],
  })),
  ...HEALTH_TIERS.map((tier) => ({
    id: `health-${tier.id}`,
    tab: 'health' as TabId,
    tabLabel: 'Health Index',
    title: `Health ${tier.rangeLabel} — ${tier.hpPer24h.toLocaleString('id-ID')} HP / 24 jam`,
    snippet: `Estimasi nilai ${tier.estimatedDm} DM. ${tier.indexRaceRole}.`,
    keywords: ['health index', 'index race', 'hospital', 'perks', 'cash', '300', 'diamond', 'dm', '1680', '1440', '1200', '960', '720'],
  })),
  {
    id: 'acad-buff-panduan',
    tab: 'akademi',
    tabLabel: 'Akademi Militer',
    title: 'Panduan Buff Akademi Teknik & Artileri (Rp250.000 · 7 Hari)',
    snippet: 'Skill 100–150 (+7%/+10%), 150–200 (+10%/+12%), 200+ (+15%). Artileri saat war besar.',
    keywords: ['artileri', 'teknik', 'bangun', '250000', 'rp250.000', '7 hari', 'premium', 'buff', 'lv 70', 'skill 100', 'skill 150', 'skill 200'],
  },
  ...FAQ_ITEMS.map((faq) => ({
    id: `faq-${faq.id}`,
    tab: 'akademi' as TabId,
    tabLabel: 'Akademi Militer',
    title: faq.question,
    snippet: faq.answer,
    keywords: ['faq', 'tanya jawab', faq.category, 'pdip', 'partai demokrasi indonesia pusat', 'pertanyaan'],
  })),
];

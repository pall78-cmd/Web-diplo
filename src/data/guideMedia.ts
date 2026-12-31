import heroDeskImg from '../assets/images/diplomacia_hero_desk_1798573002920.jpg';
import karachiPortImg from '../assets/images/karachi_port_industry_1798573003351.jpg';
import corridorMapImg from '../assets/images/maritime_corridor_map_1798573003399.jpg';
import warTableImg from '../assets/images/tactical_war_table_1798573003885.jpg';
import healthClinicImg from '../assets/images/health_clinic_hall_1798626527152.jpg';
import academyHallImg from '../assets/images/academy_strategy_hall_1798626527025.jpg';
import pdipLogoPng from '../assets/images/pdip_logo_transparent.png';

export interface GuideImageAsset {
  src: string;
  alt: string;
  caption: string;
  creditNote: string;
}

export const GUIDE_IMAGES: Record<string, GuideImageAsset> = {
  heroDesk: {
    src: heroDeskImg,
    alt: 'Meja diplomasi dengan kompas kuningan, peta Samudra Hindia dan Asia Tenggara, serta pena emas di ruangan temaram',
    caption: 'Fig. 1 — Meja koordinasi diplomasi dan perencanaan hari pertama.',
    creditNote: 'Ilustrasi editorial komunitas Diplomacia Indonesia',
  },
  karachiPort: {
    src: karachiPortImg,
    alt: 'Pelabuhan industri pesisir saat senja dengan derek kontainer, kapal kargo, dan gudang pabrik berlampu keemasan',
    caption: 'Fig. 2 — Gambaran aktivitas industri dan logistik basis Karachi.',
    creditNote: 'Ilustrasi editorial sektor pabrik Fix Wage',
  },
  corridorMap: {
    src: corridorMapImg,
    alt: 'Peta kartografi gelap yang menghubungkan pesisir Laut Arab menuju kepulauan Indonesia melewati Samudra Hindia',
    caption: 'Fig. 3 — Ilustrasi konseptual koridor maritim antara Nusantara dan basis Karachi.',
    creditNote: 'Peta ilustrasi rute visa dan perpindahan wilayah',
  },
  warTable: {
    src: warTableImg,
    alt: 'Meja pasir taktik militer dengan bidak kayu merah dan biru, jangka kuningan, dan peta cetak biru dari sudut pandang atas',
    caption: 'Fig. 4 — Perencanaan ritme serangan dan disiplin order perang @Diplomacia Indonesia.',
    creditNote: 'Ilustrasi editorial ruang operasi taktis',
  },
  healthClinic: {
    src: healthClinicImg,
    alt: 'Meja apotek dan klinik lapangan bernuansa batu tua dan mahoni dengan timbangan kuningan, botol kaca kuning, perban linen, dan cahaya lampu hangat',
    caption: 'Fig. 5 — Keseimbangan pemulihan HP harian dan efisiensi penggunaan pil kesehatan.',
    creditNote: 'Ilustrasi editorial Health Index & logistik medis',
  },
  academyHall: {
    src: academyHallImg,
    alt: 'Meja ruang studi teknik dan artileri militer dengan jangka kuningan, gulungan cetak biru berpita merah tua, dan lampu meja klasik',
    caption: 'Fig. 6 — Perencanaan buff sementara Akademi Artileri dan Teknik selama 7 hari.',
    creditNote: 'Ilustrasi editorial Akademi Militer',
  },
  factoryGuide: {
    src: '/assets/aistudio/IMG-20261229-WA0099_d534bfd0.jpg',
    alt: 'Tangkapan layar menu Bisnis dengan panah panduan 1. Buka tab Bisnis dan 2. Pilih Pabrik Wilayah beserta daftar pabrik regional',
    caption: 'Panduan Layar — 1. Buka tab Bisnis → 2. Pilih Pabrik Wilayah untuk melihat daftar lowongan pabrik.',
    creditNote: 'Tangkapan layar asli dalam game Diplomacia',
  },
  karachiListGuide: {
    src: '/assets/aistudio/IMG-20261227-WA0027_c0c99976.jpg',
    alt: 'Tangkapan layar halaman negara bagian Wilayah yang menandai Karachi di bawah Shanghai dengan kotak hijau',
    caption: 'Langkah 1 — Pada menu Negara, buka daftar Wilayah lalu pilih Karachi (ditandai hijau).',
    creditNote: 'Tangkapan layar asli dalam game Diplomacia',
  },
  karachiProvinceGuide: {
    src: '/assets/aistudio/IMG-20261227-WA0026_6520e06e.jpg',
    alt: 'Tangkapan layar halaman Provinsi Karachi di bawah negara Shanghai Socialist People dengan gubernur Hayase Yuka dan indeks Kesehatan 8/10',
    caption: 'Langkah 2 — Halaman Provinsi Karachi: negara Shanghai Socialist People, 52 pemain, 9 pabrik, Kesehatan 8/10.',
    creditNote: 'Tangkapan layar asli dalam game Diplomacia',
  },
  militaryAcademyOverview: {
    src: '/assets/aistudio/IMG-20261227-WA0028_b45e343f.jpg',
    alt: 'Tangkapan layar Akademi Militer yang menampilkan saldo, Akademi Artileri (+12%, 47 aktif), Akademi Teknik (+15%, 72 aktif), dan biaya Rp250.000',
    caption: 'Menu Akademi Militer — Akademi Artileri (bonus kerusakan) & Akademi Teknik (pengurangan waktu keterampilan).',
    creditNote: 'Tangkapan layar asli dalam game Diplomacia',
  },
  artilleryThresholds: {
    src: '/assets/aistudio/IMG-20261227-WA0025_86bd53c4.jpg',
    alt: 'Popup Bangun Akademi Artileri dengan tabel ambang bonus dari +5% (2 bangunan) hingga +20% (240 bangunan)',
    caption: 'Tabel Ambang Akademi Artileri — +5% (2), +7% (7), +10% (19), +12% (29), +15% (49), +20% (240 bangunan).',
    creditNote: 'Tangkapan layar asli dalam game Diplomacia',
  },
  engineeringThresholds: {
    src: '/assets/aistudio/IMG-20261227-WA0024_ce2563ac.jpg',
    alt: 'Popup Bangun Akademi Teknik dengan tabel ambang bonus dari +5% (2 bangunan) hingga +20% (205 bangunan)',
    caption: 'Tabel Ambang Akademi Teknik — +5% (2), +7% (5), +10% (15), +12% (26), +15% (52), +20% (205 bangunan).',
    creditNote: 'Tangkapan layar asli dalam game Diplomacia',
  },
  pdipPoster: {
    src: '/assets/pdip_poster_updated.png',
    alt: 'Poster Ayo Gabung PDI-P: Duduk sama rata, makan sama rasa — Kebersamaan adalah kunci, beserta profil Partai Demokrasi Indonesia – Pusat dan daftar program/divisi termasuk Jalur State Leader (Shanghai, Mindanao & Ulan Batur)',
    caption: 'Poster resmi PDI-P — Jalur State Leader mencakup Shanghai, Mindanao & Ulan Batur.',
    creditNote: 'Poster resmi Partai Demokrasi Indonesia – Pusat (PDI-P)',
  },
  pdipLogo: {
    src: pdipLogoPng,
    alt: 'Logo resmi Partai Demokrasi Indonesia-Pusat (PDI-P)',
    caption: 'Lambang resmi Partai Demokrasi Indonesia-Pusat (PDI-P).',
    creditNote: 'Identitas resmi PDI-P (PNG transparan)',
  },
  pdipProfileExample: {
    src: '/assets/aistudio/acc3e7be-0f08-4f0e-9329-b5b18c8be949_681fc8e8.jpeg',
    alt: 'Contoh foto profil in-game anggota PDI-P (Biru Wibisana) dengan logo burung dan matahari PDI-P di samping karakter',
    caption: 'Contoh pemasangan logo burung PDI-P pada foto profil in-game.',
    creditNote: 'Referensi resmi foto profil anggota PDI-P',
  },
};

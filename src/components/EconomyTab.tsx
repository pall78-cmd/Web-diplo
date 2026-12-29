import { useState } from 'react';
import {
  ECONOMY_PRIORITIES,
  FIX_WAGE_COMPARISON,
  HEALTH_ECON_RULES,
  type TabId,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import {
  calculateEconomyEstimate,
  formatNumberID,
  PILLS_PER_DIAMOND,
} from '../utils/guideLogic';
import { ZoomableFigure } from './ZoomableFigure';

interface EconomyTabProps {
  onZoomImage: (asset: GuideImageAsset) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function EconomyTab({ onZoomImage, onNavigateTab }: EconomyTabProps) {
  const [shiftsPerDay, setShiftsPerDay] = useState(3);
  const [wagePerShift, setWagePerShift] = useState(25000);
  const [days, setDays] = useState(7);
  const [pillsPerDay, setPillsPerDay] = useState(300);
  const [visaCost, setVisaCost] = useState(0);

  const estimate = calculateEconomyEstimate({
    shiftsPerDay,
    wagePerShift,
    days,
    pillsPerDay,
    visaCost,
  });

  return (
    <div className="space-y-6 panel-enter">
      {/* Header & Visual */}
      <article className="panel-card overflow-hidden">
        <ZoomableFigure
          asset={GUIDE_IMAGES.karachiPort}
          onZoom={onZoomImage}
          aspectClass="aspect-[21/9] md:max-h-[280px]"
          showCaption={false}
        />
        <div className="p-6 sm:p-7">
          <p className="text-xs font-medium text-brand-ink mb-2">
            02 · Ekonomi &amp; Kerja
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight text-balance">
            Stabilkan Arus Kas Lewat Fix Wage Karachi
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-prose">
            Karachi adalah wilayah state milik <strong className="text-ink">Partai Demokrasi Indonesia-Pusat</strong>{' '}
            dengan sistem <strong className="text-ink">Fix Wage</strong> (bukan persenan). Mulai dari{' '}
            <strong className="text-accent">pabrik berlian</strong> (20 berlian + uang per shift, 100 HP)
            sebelum reset harian pukul <strong className="text-brand-ink">07:00 WIB</strong> (tengah malam waktu Turki).
          </p>
          <p className="mt-2 text-xs font-serif italic text-ink-muted">
            {GUIDE_IMAGES.karachiPort.caption}
          </p>
        </div>
      </article>

      {/* In-Game Visual Guide: Buka Pabrik Wilayah */}
      <section aria-labelledby="factory-visual-heading" className="panel-card p-5 sm:p-6">
        <div className="pb-4 border-b border-hairline">
          <p className="text-xs font-medium text-brand-ink">
            Panduan Layar Game
          </p>
          <h2 id="factory-visual-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
            Cara Mencari Pabrik di Dalam Game
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed max-w-prose">
            Ikuti tanda panah pada tangkapan layar asli di samping agar pemain baru tidak salah menu.
            Klik gambar untuk memperbesar.
          </p>
        </div>

        <div className="mt-5 grid md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5">
            <ZoomableFigure
              asset={GUIDE_IMAGES.factoryGuide}
              onZoom={onZoomImage}
              fit="contain"
              aspectClass="aspect-[9/16] max-h-[460px] mx-auto rounded-md border border-hairline"
            />
          </div>

          <div className="md:col-span-7 space-y-5">
            <ol className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Buka tab Bisnis di bilah bawah
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    Dari layar mana pun, ketuk ikon <strong className="text-ink-secondary">Bisnis</strong> (bergambar
                    cerobong pabrik di posisi keempat dari kiri).
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                  02
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Pilih tab Pabrik Wilayah
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    Pastikan tab <strong className="text-ink-secondary">Pabrik Wilayah</strong> aktif (bukan
                    Pabrik Saya) untuk melihat daftar pabrik di kota tempat Anda berada saat ini.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                  03
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Periksa gaji dan slot pekerja
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    Pilih pabrik dengan slot masih tersedia. Di bagian atas menu Bisnis juga tertera
                    kurs <strong className="text-positive-ink">1 berlian = 5 pil</strong> sebagai patokan belanja.
                  </p>
                </div>
              </li>
            </ol>

            <dl className="divide-y divide-hairline border border-hairline rounded-lg bg-surface-inset px-4 text-xs sm:text-sm">
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-accent font-medium whitespace-nowrap shrink-0">Lv. 110</dt>
                <dd className="text-ink-secondary text-right">Level pabrik (makin tinggi, makin besar output)</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-accent font-medium whitespace-nowrap shrink-0">%100 / %90</dt>
                <dd className="text-ink-secondary text-right">Skema upah pabrik (cek arahan Fix Wage di grup WA)</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-accent font-medium whitespace-nowrap shrink-0">17 / 100</dt>
                <dd className="text-ink-secondary text-right">Pekerja aktif dibanding kapasitas slot pabrik</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Interactive Economy Estimator */}
      <section aria-labelledby="eco-calc-heading" className="panel-card p-5 sm:p-6">
        <div className="pb-4 border-b border-hairline">
          <p className="text-xs font-medium text-ink-muted">
            Simulasi Kerja &amp; Pil
          </p>
          <h2 id="eco-calc-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
            Kalkulator Estimasi Fix Wage
          </h2>
        </div>

        <div className="mt-5 grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">Shift per hari</span>
              <input
                type="number"
                min={1}
                max={24}
                value={shiftsPerDay}
                onChange={(e) => setShiftsPerDay(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">Gaji tetap per shift (Uang)</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={wagePerShift}
                onChange={(e) => setWagePerShift(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">Durasi hitung (Hari)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">Pemakaian pil per hari</span>
              <input
                type="number"
                min={0}
                max={1000}
                value={pillsPerDay}
                onChange={(e) => setPillsPerDay(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Cadangan biaya visa / tiket pindah (Uang)
              </span>
              <input
                type="number"
                min={0}
                step={5000}
                value={visaCost}
                onChange={(e) => setVisaCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>
          </div>

          <dl className="lg:col-span-5 divide-y divide-hairline border border-hairline rounded-lg bg-surface-inset px-4">
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Pendapatan Kotor / Hari</dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {formatNumberID(estimate.dailyGross)}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Total Gaji ({days} Hari)</dt>
              <dd className="font-mono text-sm font-semibold text-accent tabular-nums">
                {formatNumberID(estimate.grossEarnings)}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Bersih Setelah Visa / Tiket</dt>
              <dd
                className={`font-mono text-base font-semibold tabular-nums ${
                  estimate.netCashAfterVisa >= 0 ? 'text-positive-ink' : 'text-brand-ink'
                }`}
              >
                {formatNumberID(estimate.netCashAfterVisa)}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Kebutuhan Pil ({days} Hari)</dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {formatNumberID(estimate.totalPills)} Pil
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">
                Estimasi Berlian ({PILLS_PER_DIAMOND} Pil/Berlian)
              </dt>
              <dd className="font-mono text-sm font-semibold text-info tabular-nums">
                {formatNumberID(estimate.diamondCost)} Berlian
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 text-xs text-ink-muted leading-relaxed">
          Catatan: nominal gaji aktual per shift dapat berubah sesuai pengumuman lowongan pabrik
          Karachi terbaru di grup komunitas.
        </p>
      </section>

      {/* Kesehatan & Pil (Ekonomi) */}
      <section aria-labelledby="health-econ-heading" className="panel-card p-5 sm:p-6">
        <div className="pb-3 border-b border-hairline">
          <p className="text-xs font-medium text-positive-ink">
            Ekonomi Pemulihan HP
          </p>
          <h2 id="health-econ-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
            Kesehatan &amp; Pil (Rumus Balik Modal Pabrik Berlian)
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5 pt-4">
          {HEALTH_ECON_RULES.map((item) => (
            <div key={item.label}>
              <h3 className="text-sm font-semibold text-ink">{item.label}</h3>
              <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly Roadmap */}
      <section aria-labelledby="eco-roadmap-heading" className="panel-card p-5 sm:p-6">
        <h2 id="eco-roadmap-heading" className="font-serif text-xl font-bold text-ink pb-3 border-b border-hairline">
          Prioritas Keuangan Awal
        </h2>
        <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-hairline">
          {ECONOMY_PRIORITIES.map((item) => (
            <div key={item.phase} className="py-4 md:py-5 md:px-5 first:md:pl-0 last:md:pr-0">
              <p className="font-mono text-xs font-medium text-brand-ink">{item.phase}</p>
              <h3 className="mt-1 text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Fix Wage vs Percent Comparison Table */}
      <section aria-labelledby="wage-table-heading" className="panel-card overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline">
          <h2 id="wage-table-heading" className="font-serif text-xl font-bold text-ink">
            Perbandingan Fix Wage vs Persenan
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-surface-elevated text-ink-secondary border-b border-hairline">
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Aspek</th>
                <th className="px-5 py-3 font-semibold text-brand-ink whitespace-nowrap">
                  Fix Wage (Karachi)
                </th>
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Skema Persenan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {FIX_WAGE_COMPARISON.map((row) => (
                <tr key={row.aspect} className="hover:bg-surface-elevated/60 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-ink whitespace-nowrap">
                    {row.aspect}
                  </td>
                  <td className="px-5 py-3.5 text-ink-secondary leading-relaxed">{row.fixWage}</td>
                  <td className="px-5 py-3.5 text-ink-muted leading-relaxed">{row.percentWage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3.5 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Belum pindah ke Karachi? Cek persyaratan rute dan izin tinggal.</span>
          <button
            type="button"
            onClick={() => onNavigateTab('visa')}
            className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
          >
            Buka Visa &amp; Peta →
          </button>
        </div>
      </section>
    </div>
  );
}

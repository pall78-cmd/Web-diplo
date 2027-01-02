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
    <div className="space-y-10 panel-enter">
      {/* Split Editorial Header */}
      <header className="grid md:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-hairline">
        <div className="md:col-span-7">
          <p className="text-xs font-medium text-brand-ink">
            Bab 02 · Ekonomi &amp; Kerja
          </p>
          <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.2] tracking-[-0.01em] text-balance">
            Stabilkan Arus Kas Lewat Fix Wage Karachi
          </h1>
          <p className="mt-3 text-[15px] text-ink-secondary leading-[1.7] max-w-[52ch]">
            Karachi adalah basis state milik PDI-P dengan sistem{' '}
            <strong className="font-semibold text-ink">Fix Wage</strong>, bukan persenan. Mulai dari{' '}
            <strong className="font-semibold text-ink">pabrik berlian</strong> (20 berlian plus uang
            per shift 100 HP) sebelum kuota harian di-reset pukul 04:00 WIB.
          </p>
        </div>
        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.karachiPort}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      {/* Primary Interactive Workbench — Kalkulator Fix Wage promoted directly under title */}
      <section id="ecoCalcSection" aria-labelledby="eco-calc-heading" className="workbench p-5 sm:p-7">
        <div className="pb-4 border-b border-hairline">
          <h2 id="eco-calc-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Kalkulator Estimasi Fix Wage
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted">
            Hitung gaji kotor, saldo bersih setelah visa, serta kebutuhan pil dan berlian.
          </p>
        </div>

        <div className="mt-5 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Shift per hari
              </span>
              <input
                type="number"
                min={1}
                max={24}
                value={shiftsPerDay}
                onChange={(e) => setShiftsPerDay(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Gaji tetap per shift (Uang)
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                value={wagePerShift}
                onChange={(e) => setWagePerShift(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Durasi hitung (Hari)
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Pemakaian pil per hari
              </span>
              <input
                type="number"
                min={0}
                max={1000}
                value={pillsPerDay}
                onChange={(e) => setPillsPerDay(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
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
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>
          </div>

          <dl className="lg:col-span-5 divide-y divide-hairline border-t lg:border-t-0 lg:border-l border-hairline pt-4 lg:pt-0 lg:pl-6">
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Pendapatan Kotor / Hari</dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {formatNumberID(estimate.dailyGross)}
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Total Gaji ({days} Hari)</dt>
              <dd className="font-mono text-sm font-semibold text-accent tabular-nums">
                {formatNumberID(estimate.grossEarnings)}
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Bersih Setelah Visa / Tiket</dt>
              <dd
                className={`font-mono text-base font-semibold tabular-nums ${
                  estimate.netCashAfterVisa >= 0 ? 'text-positive-ink' : 'text-brand-ink'
                }`}
              >
                {formatNumberID(estimate.netCashAfterVisa)}
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Kebutuhan Pil ({days} Hari)</dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {formatNumberID(estimate.totalPills)} Pil
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">
                Estimasi Berlian ({PILLS_PER_DIAMOND} Pil/Berlian)
              </dt>
              <dd className="font-mono text-sm font-semibold text-info tabular-nums">
                {formatNumberID(estimate.diamondCost)} Berlian
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 pt-3 border-t border-hairline text-xs text-ink-muted leading-relaxed">
          Nominal gaji aktual per shift dapat berubah sesuai pengumuman lowongan pabrik Karachi
          terbaru di grup komunitas.
        </p>
      </section>

      {/* Authentic In-Game Visual Guide — Open Canvas */}
      <section aria-labelledby="factory-visual-heading" className="space-y-5">
        <div className="border-b border-hairline-strong pb-3">
          <h2 id="factory-visual-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Cara Mencari Pabrik di Dalam Game
          </h2>
          <p className="mt-1 text-sm text-ink-secondary max-w-[60ch]">
            Ikuti tanda panah pada tangkapan layar asli di bawah. Klik gambar untuk memperbesar.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <ZoomableFigure
              asset={GUIDE_IMAGES.factoryGuide}
              onZoom={onZoomImage}
              fit="contain"
              aspectClass="aspect-[9/16] max-h-[460px] mx-auto border border-hairline bg-surface-inset"
            />
          </div>

          <div className="md:col-span-7 space-y-6">
            <ol className="divide-y divide-hairline">
              <li className="py-4 first:pt-0 flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">
                    Buka tab Bisnis di bilah bawah
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                    Ketuk ikon <strong className="font-semibold text-ink">Bisnis</strong> bergambar
                    cerobong pabrik di posisi keempat dari kiri.
                  </p>
                </div>
              </li>
              <li className="py-4 flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                  02
                </span>
                <div>
                  <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">
                    Pilih tab Pabrik Wilayah
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                    Pastikan tab <strong className="font-semibold text-ink">Pabrik Wilayah</strong>{' '}
                    aktif untuk melihat lowongan di kota Anda saat ini.
                  </p>
                </div>
              </li>
              <li className="py-4 flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                  03
                </span>
                <div>
                  <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">
                    Periksa gaji dan slot pekerja
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                    Pilih pabrik dengan slot tersedia. Di atas menu Bisnis tertera patokan kurs{' '}
                    <strong className="font-semibold text-ink">1 berlian = 5 pil</strong>.
                  </p>
                </div>
              </li>
            </ol>

            <dl className="divide-y divide-hairline border-y border-hairline text-xs sm:text-sm">
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-ink whitespace-nowrap shrink-0">Lv. 110</dt>
                <dd className="text-ink-secondary text-right">Level pabrik, makin tinggi makin besar output</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-ink whitespace-nowrap shrink-0">%100 / %90</dt>
                <dd className="text-ink-secondary text-right">Skema upah pabrik, cek arahan Fix Wage di grup WA</dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-ink whitespace-nowrap shrink-0">17 / 100</dt>
                <dd className="text-ink-secondary text-right">Pekerja aktif dibanding kapasitas slot pabrik</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Open Hairline Sections — Kesehatan & Pil + Prioritas */}
      <section aria-labelledby="health-econ-heading" className="border-t border-hairline-strong pt-8 space-y-5">
        <h2 id="health-econ-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Kesehatan &amp; Pil — Rumus Balik Modal
        </h2>
        <div className="grid sm:grid-cols-2 gap-x-10 gap-y-5">
          {HEALTH_ECON_RULES.map((item) => (
            <div key={item.label} className="border-b border-hairline pb-4">
              <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">{item.label}</h3>
              <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="eco-roadmap-heading" className="space-y-4">
        <h2 id="eco-roadmap-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink pb-3 border-b border-hairline">
          Prioritas Keuangan Awal
        </h2>
        <div className="grid md:grid-cols-3 gap-x-8 gap-y-6">
          {ECONOMY_PRIORITIES.map((item) => (
            <div key={item.phase} className="border-b md:border-b-0 border-hairline pb-4 md:pb-0">
              <p className="text-xs font-medium text-brand-ink">{item.phase}</p>
              <h3 className="mt-1 font-sans text-[15px] font-semibold leading-snug text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-[1.65]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Open Comparison Table */}
      <section aria-labelledby="wage-table-heading" className="border-t border-hairline-strong pt-8 space-y-4">
        <h2 id="wage-table-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Perbandingan Fix Wage vs Persenan
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-hairline-strong text-ink-secondary">
                <th className="pr-5 py-3 font-semibold whitespace-nowrap">Aspek</th>
                <th className="px-5 py-3 font-semibold text-brand-ink whitespace-nowrap">
                  Fix Wage (Karachi)
                </th>
                <th className="pl-5 py-3 font-semibold whitespace-nowrap">Skema Persenan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {FIX_WAGE_COMPARISON.map((row) => (
                <tr key={row.aspect}>
                  <td className="pr-5 py-3.5 font-medium text-ink whitespace-nowrap">
                    {row.aspect}
                  </td>
                  <td className="px-5 py-3.5 text-ink-secondary leading-relaxed">{row.fixWage}</td>
                  <td className="pl-5 py-3.5 text-ink-muted leading-relaxed">{row.percentWage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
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

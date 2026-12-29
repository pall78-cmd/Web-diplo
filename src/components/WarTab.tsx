import { useState } from 'react';
import {
  COMMUNITY_CONTACTS,
  THREE_HIT_STEPS,
  UNIT_STRENGTHS,
  WAR_MODES,
  WAR_RULES,
  type TabId,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import {
  calculateBattlePlan,
  formatNumberID,
  PILL_COOLDOWN_MINUTES,
  PILLS_PER_DIAMOND,
} from '../utils/guideLogic';
import { ZoomableFigure } from './ZoomableFigure';

interface WarTabProps {
  onZoomImage: (asset: GuideImageAsset) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function WarTab({ onZoomImage, onNavigateTab }: WarTabProps) {
  const [hoursActive, setHoursActive] = useState(1);
  const [currentHp, setCurrentHp] = useState(100);
  const [hpPerHit, setHpPerHit] = useState(100);
  const [pillsToUse, setPillsToUse] = useState(100);
  const [hpPerPill, setHpPerPill] = useState(1);
  const [damagePerHit, setDamagePerHit] = useState(1000);
  const [barrackLevel, setBarrackLevel] = useState(0);

  const plan = calculateBattlePlan({
    hoursActive,
    currentHp,
    hpPerHit,
    pillsToUse,
    hpPerPill,
    damagePerHit,
    hospitalSavingPercent: 0,
  });

  const mainArmyCapacity = 400 + Math.max(0, Math.floor(barrackLevel));

  return (
    <div className="space-y-6 panel-enter">
      {/* Hero */}
      <article className="panel-card overflow-hidden">
        <ZoomableFigure
          asset={GUIDE_IMAGES.warTable}
          onZoom={onZoomImage}
          aspectClass="aspect-[21/9] md:max-h-[280px]"
          showCaption={false}
        />
        <div className="p-6 sm:p-7">
          <p className="text-xs font-medium text-brand-ink mb-2">
            04 · Perang &amp; Taktik
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight text-balance">
            Operasi Militer, Kekuatan Unit &amp; Taktik 3 Hit
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-prose">
            Awasi order perang resmi{' '}
            <strong className="text-accent">{COMMUNITY_CONTACTS.warOrder}</strong> agar semua
            anggota menyerang di perang yang sama. Tiap pemain mendapat{' '}
            <strong className="text-ink">1 Free Hit gratis per jam</strong>; serangan tambahan
            membutuhkan <strong className="text-ink">100 HP</strong> per serangan.
          </p>
          <p className="mt-2 text-xs font-serif italic text-ink-muted">
            {GUIDE_IMAGES.warTable.caption}
          </p>
        </div>
      </article>

      {/* Automated War Modes */}
      <section aria-labelledby="war-modes-heading" className="panel-card p-5 sm:p-6">
        <h2 id="war-modes-heading" className="font-serif text-xl font-bold text-ink pb-3 border-b border-hairline">
          Mode Perang Harian &amp; Otomatis
        </h2>
        <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-hairline">
          {WAR_MODES.map((mode) => (
            <div key={mode.name} className="py-4 md:py-5 md:px-5 first:md:pl-0 last:md:pr-0">
              <p className="font-mono text-xs font-medium text-positive-ink">{mode.cost}</p>
              <h3 className="mt-1 text-sm font-semibold text-ink">{mode.name}</h3>
              <p className="mt-1 font-mono text-xs text-accent">{mode.rate}</p>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">{mode.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Taktik 3 Hit (Flight Timing Strategy) */}
      <section aria-labelledby="three-hit-heading" className="panel-card p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-hairline">
          <p className="text-xs font-medium text-brand-ink">
            Strategi Penerbangan &gt; 10 Menit
          </p>
          <h2 id="three-hit-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
            Taktik 3 Hit Saat Mendarat di Front War
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed max-w-prose">
            Gunakan jeda penerbangan lebih dari {PILL_COOLDOWN_MINUTES} menit untuk menghabiskan
            cooldown pil di udara, sehingga Anda bisa langsung melepas 3 hit beruntun saat mendarat.
          </p>
        </div>

        <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
          {THREE_HIT_STEPS.map((step) => (
            <li key={step.phase}>
              <p className="font-mono text-xs font-medium text-brand-ink">{step.phase}</p>
              <h3 className="mt-0.5 text-sm font-semibold text-ink">{step.title}</h3>
              <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>

        <div className="rounded-lg border border-brand/40 bg-brand-soft px-4 py-3 text-xs sm:text-sm text-ink">
          <span className="font-semibold text-brand-ink">Urutan setelah mendarat: </span>
          <span className="font-mono">
            Hit 1 (Free Hit) → Hit 2 (100 HP) → Isi HP (Pil) → Hit 3 (100 HP)
          </span>
        </div>
      </section>

      {/* Unit Strengths & Barrack Capacity */}
      <section aria-labelledby="unit-strength-heading" className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 panel-card overflow-hidden">
          <div className="px-5 py-4 border-b border-hairline">
            <h2 id="unit-strength-heading" className="font-serif text-lg font-bold text-ink">
              Kekuatan Unit Tempur (Pelatihan Instan)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-surface-elevated text-ink-secondary border-b border-hairline">
                  <th className="px-5 py-2.5 font-semibold">Unit</th>
                  <th className="px-5 py-2.5 font-semibold text-right">Kekuatan</th>
                  <th className="px-5 py-2.5 font-semibold text-right">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {UNIT_STRENGTHS.map((u) => (
                  <tr key={u.unit} className="hover:bg-surface-elevated/60 transition-colors">
                    <td className="px-5 py-2.5 font-medium text-ink">{u.unit}</td>
                    <td className="px-5 py-2.5 font-mono text-right font-semibold text-accent tabular-nums">
                      {u.strength}
                    </td>
                    <td className="px-5 py-2.5 text-right text-ink-muted">{u.starter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 panel-card p-5 space-y-4">
          <div className="border-b border-hairline pb-3">
            <h3 className="font-serif text-lg font-bold text-ink">
              Kapasitas Pasukan Utama
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Rumus: 400 + level Barak Anda. Pasukan cadangan otomatis menggantikan pasukan yang hilang.
            </p>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-ink-secondary block mb-1.5">Level Barak saat ini</span>
            <input
              type="number"
              min={0}
              max={1000}
              value={barrackLevel}
              onChange={(e) => setBarrackLevel(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
            />
          </label>
          <div className="rounded-lg border border-hairline bg-surface-inset px-4 py-3 flex items-baseline justify-between">
            <span className="text-xs text-ink-muted">Kapasitas Pasukan Utama</span>
            <span className="font-mono text-lg font-semibold text-accent tabular-nums">
              {formatNumberID(mainArmyCapacity)} unit
            </span>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            Peluang kehilangan pasukan: <strong className="text-ink-secondary">9% per serangan</strong>{' '}
            untuk mengurangi <strong className="text-ink-secondary">1% pasukan utama</strong>. Selalu
            penuhi pasukan cadangan!
          </p>
        </div>
      </section>

      {/* Core Rules */}
      <section aria-labelledby="war-rules-heading" className="panel-card p-5 sm:p-6">
        <h2 id="war-rules-heading" className="font-serif text-xl font-bold text-ink pb-4 border-b border-hairline">
          Empat Aturan Pokok Medan Tempur
        </h2>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5 pt-4">
          {WAR_RULES.map((rule, index) => (
            <div key={rule.title}>
              <p className="font-mono text-xs font-semibold text-brand-ink tabular-nums">0{index + 1}</p>
              <h3 className="mt-0.5 text-sm font-semibold text-ink">{rule.title}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {rule.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Battle & 3-Hit Planner */}
      <section aria-labelledby="battle-calc-heading" className="panel-card p-5 sm:p-6">
        <div className="pb-4 border-b border-hairline">
          <p className="text-xs font-medium text-ink-muted">
            Simulasi Sesi Perang (Default 3 Hit)
          </p>
          <h2 id="battle-calc-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
            Kalkulator Hit, Pil &amp; Cooldown {PILL_COOLDOWN_MINUTES} Menit
          </h2>
        </div>

        <div className="mt-5 grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Durasi aktif (Jam = Free Hit)
              </span>
              <input
                type="number"
                min={1}
                max={24}
                value={hoursActive}
                onChange={(e) => setHoursActive(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">HP awal saat ini (0–100)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={currentHp}
                onChange={(e) =>
                  setCurrentHp(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">HP per serangan tambahan</span>
              <input
                type="number"
                min={1}
                max={100}
                value={hpPerHit}
                onChange={(e) => setHpPerHit(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">Jumlah pil digunakan</span>
              <input
                type="number"
                min={0}
                max={5000}
                step={100}
                value={pillsToUse}
                onChange={(e) => setPillsToUse(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">HP per 1 pil</span>
              <input
                type="number"
                min={1}
                max={100}
                value={hpPerPill}
                onChange={(e) => setHpPerPill(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">Estimasi damage per hit</span>
              <input
                type="number"
                min={1}
                step={50}
                value={damagePerHit}
                onChange={(e) => setDamagePerHit(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-md bg-surface-elevated border border-hairline px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>
          </div>

          <dl className="lg:col-span-5 divide-y divide-hairline border border-hairline rounded-lg bg-surface-inset px-4">
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Total Serangan (Free + HP)</dt>
              <dd className="font-mono text-base font-semibold text-accent tabular-nums">
                {formatNumberID(plan.totalHits)} Hit
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Rincian Free Hit / Hit HP</dt>
              <dd className="font-mono text-sm text-ink tabular-nums">
                {plan.freeHits} / {plan.hpHits}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Potensi Paket Taktik 3 Hit</dt>
              <dd className="font-mono text-sm font-semibold text-positive-ink tabular-nums">
                {formatNumberID(plan.threeHitCombos)} Siklus
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Estimasi Total Damage</dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {formatNumberID(plan.estimatedDamage)}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">
                Biaya Berlian ({PILLS_PER_DIAMOND} Pil/Berlian)
              </dt>
              <dd className="font-mono text-sm font-semibold text-info tabular-nums">
                {formatNumberID(plan.diamondCost)} Berlian
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Estimasi Cooldown Penuh</dt>
              <dd className="font-mono text-sm font-medium text-brand-ink tabular-nums">
                {plan.totalCooldownMinutes} menit ({plan.fullRefillCycles}x isi)
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Ingin memahami pemulihan HP harian wilayah dan prioritas Cash untuk perks?</span>
          <button
            type="button"
            onClick={() => onNavigateTab('health')}
            className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
          >
            Buka Health Index →
          </button>
        </div>
      </section>
    </div>
  );
}

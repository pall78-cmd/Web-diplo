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
    <div className="space-y-10 panel-enter">
      {/* Split Editorial Header */}
      <header className="grid md:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-hairline">
        <div className="md:col-span-7">
          <p className="text-xs font-medium text-brand-ink">
            Bab 04 · Perang &amp; Taktik
          </p>
          <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.2] tracking-[-0.01em] text-balance">
            Operasi Militer, Kekuatan Unit &amp; Taktik 3 Hit
          </h1>
          <p className="mt-3 text-[15px] text-ink-secondary leading-[1.7] max-w-[52ch]">
            Ikuti order perang resmi {COMMUNITY_CONTACTS.warOrder} agar seluruh kader menyerang di
            front yang sama. Tiap pemain mendapat{' '}
            <strong className="font-semibold text-ink">1 Free Hit gratis per jam</strong>, sedangkan
            serangan tambahan membutuhkan 100 HP.
          </p>
        </div>
        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.warTable}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      {/* Primary Interactive Workbench — Kalkulator Hit, Pil & Cooldown */}
      <section id="battleCalcSection" aria-labelledby="battle-calc-heading" className="workbench p-5 sm:p-7">
        <div className="pb-4 border-b border-hairline">
          <h2 id="battle-calc-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Kalkulator Hit, Pil &amp; Cooldown {PILL_COOLDOWN_MINUTES} Menit
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted">
            Simulasi total serangan, paket Taktik 3 Hit, estimasi damage, dan biaya berlian.
          </p>
        </div>

        <div className="mt-5 grid lg:grid-cols-12 gap-8 items-start">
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
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                HP awal saat ini (0–100)
              </span>
              <input
                type="number"
                min={0}
                max={100}
                value={currentHp}
                onChange={(e) =>
                  setCurrentHp(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                HP per serangan tambahan
              </span>
              <input
                type="number"
                min={1}
                max={100}
                value={hpPerHit}
                onChange={(e) => setHpPerHit(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Jumlah pil digunakan
              </span>
              <input
                type="number"
                min={0}
                max={5000}
                step={100}
                value={pillsToUse}
                onChange={(e) => setPillsToUse(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                HP per 1 pil
              </span>
              <input
                type="number"
                min={1}
                max={100}
                value={hpPerPill}
                onChange={(e) => setHpPerPill(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-ink-secondary block mb-1.5">
                Estimasi damage per hit
              </span>
              <input
                type="number"
                min={1}
                step={50}
                value={damagePerHit}
                onChange={(e) => setDamagePerHit(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded bg-surface-inset border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
              />
            </label>
          </div>

          <dl className="lg:col-span-5 divide-y divide-hairline border-t lg:border-t-0 lg:border-l border-hairline pt-4 lg:pt-0 lg:pl-6">
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Total Serangan (Free + HP)</dt>
              <dd className="font-mono text-base font-semibold text-accent tabular-nums">
                {formatNumberID(plan.totalHits)} Hit
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Rincian Free Hit / Hit HP</dt>
              <dd className="font-mono text-sm text-ink tabular-nums">
                {plan.freeHits} / {plan.hpHits}
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Potensi Paket Taktik 3 Hit</dt>
              <dd className="font-mono text-sm font-semibold text-positive-ink tabular-nums">
                {formatNumberID(plan.threeHitCombos)} Siklus
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Estimasi Total Damage</dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {formatNumberID(plan.estimatedDamage)}
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">
                Biaya Berlian ({PILLS_PER_DIAMOND} Pil/Berlian)
              </dt>
              <dd className="font-mono text-sm font-semibold text-info tabular-nums">
                {formatNumberID(plan.diamondCost)} Berlian
              </dd>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-muted">Estimasi Cooldown Penuh</dt>
              <dd className="font-mono text-sm font-medium text-brand-ink tabular-nums">
                {plan.totalCooldownMinutes} menit ({plan.fullRefillCycles}x isi)
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Taktik 3 Hit — Editorial Sequence */}
      <section aria-labelledby="three-hit-heading" className="space-y-5">
        <div className="border-b border-hairline-strong pb-3">
          <h2 id="three-hit-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Taktik 3 Hit Saat Mendarat di Front War
          </h2>
          <p className="mt-1 text-sm text-ink-secondary max-w-[60ch] leading-[1.65]">
            Gunakan penerbangan lebih dari {PILL_COOLDOWN_MINUTES} menit untuk menghabiskan cooldown
            pil di udara agar bisa melepas 3 hit beruntun saat mendarat.
          </p>
        </div>

        <ol className="grid sm:grid-cols-2 gap-x-10 gap-y-5">
          {THREE_HIT_STEPS.map((step) => (
            <li key={step.phase} className="border-b border-hairline pb-4">
              <p className="text-xs font-medium text-brand-ink">{step.phase}</p>
              <h3 className="mt-0.5 font-sans text-[15px] font-semibold leading-snug text-ink">{step.title}</h3>
              <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>

        <p className="py-3 border-y border-brand/40 text-sm text-ink">
          <span className="font-semibold text-brand-ink">Urutan setelah mendarat: </span>
          <span className="font-medium">
            Hit 1 (Free Hit) → Hit 2 (100 HP) → Isi HP (Pil) → Hit 3 (100 HP)
          </span>
        </p>
      </section>

      {/* Unit Strengths Table & Barrack Capacity */}
      <section aria-labelledby="unit-strength-heading" className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h2 id="unit-strength-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Kekuatan Unit Tempur
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-hairline-strong text-ink-secondary">
                  <th className="pr-4 py-2.5 font-semibold">Unit</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Kekuatan</th>
                  <th className="pl-4 py-2.5 font-semibold text-right">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {UNIT_STRENGTHS.map((u) => (
                  <tr key={u.unit}>
                    <td className="pr-4 py-2.5 font-medium text-ink">{u.unit}</td>
                    <td className="px-4 py-2.5 font-mono text-right font-semibold text-accent tabular-nums">
                      {u.strength}
                    </td>
                    <td className="pl-4 py-2.5 text-right text-ink-muted">{u.starter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 lg:border-l lg:border-hairline lg:pl-8 space-y-4">
          <h3 className="font-serif text-xl font-semibold leading-[1.3] text-ink">
            Kapasitas Pasukan Utama
          </h3>
          <p className="text-sm text-ink-secondary leading-[1.65]">
            Rumus: <span className="font-mono text-ink">400 + level Barak</span>. Pasukan cadangan
            otomatis menggantikan kehilangan pasukan.
          </p>
          <label className="block">
            <span className="text-xs font-medium text-ink-secondary block mb-1.5">
              Level Barak saat ini
            </span>
            <input
              type="number"
              min={0}
              max={1000}
              value={barrackLevel}
              onChange={(e) => setBarrackLevel(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded bg-surface border border-hairline-strong px-3 py-2 font-mono text-base sm:text-sm text-ink tabular-nums focus:border-brand transition-colors"
            />
          </label>
          <div className="py-3 border-y border-hairline flex items-baseline justify-between">
            <span className="text-xs text-ink-muted">Kapasitas Pasukan Utama</span>
            <span className="font-mono text-xl font-semibold text-accent tabular-nums">
              {formatNumberID(mainArmyCapacity)} unit
            </span>
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Peluang kehilangan pasukan: 9% per hit (mengurangi 1% pasukan utama).
          </p>
        </div>
      </section>

      {/* War Modes & Core Rules */}
      <section aria-labelledby="war-modes-heading" className="border-t border-hairline-strong pt-8 space-y-4">
        <h2 id="war-modes-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Mode Perang Harian &amp; Otomatis
        </h2>
        <div className="grid md:grid-cols-3 gap-x-8 gap-y-6">
          {WAR_MODES.map((mode) => (
            <div key={mode.name} className="border-b md:border-b-0 border-hairline pb-4 md:pb-0">
              <p className="text-xs font-medium text-positive-ink">{mode.cost}</p>
              <h3 className="mt-1 font-sans text-[15px] font-semibold leading-snug text-ink">{mode.name}</h3>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">{mode.rate}</p>
              <p className="mt-1.5 text-sm text-ink-secondary leading-[1.65]">{mode.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="war-rules-heading" className="border-t border-hairline pt-8 space-y-4">
        <h2 id="war-rules-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Empat Aturan Pokok Medan Tempur
        </h2>
        <div className="grid sm:grid-cols-2 gap-x-10 gap-y-5">
          {WAR_RULES.map((rule, index) => (
            <div key={rule.title} className="border-b border-hairline pb-4">
              <p className="font-mono text-xs font-semibold text-brand-ink tabular-nums">
                0{index + 1}
              </p>
              <h3 className="mt-0.5 font-sans text-[15px] font-semibold leading-snug text-ink">{rule.title}</h3>
              <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                {rule.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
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

import { useState } from 'react';
import {
  HEALTH_TIERS,
  RESOURCE_EFFICIENCY_TIPS,
  type TabId,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import { formatNumberID } from '../utils/guideLogic';
import { ZoomableFigure } from './ZoomableFigure';

interface HealthTabProps {
  onZoomImage: (asset: GuideImageAsset) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function HealthTab({ onZoomImage, onNavigateTab }: HealthTabProps) {
  const [activeTierId, setActiveTierId] = useState(HEALTH_TIERS[2].id);
  const activeTier = HEALTH_TIERS.find((t) => t.id === activeTierId) ?? HEALTH_TIERS[0];

  return (
    <div className="space-y-10 panel-enter">
      {/* Split Editorial Header */}
      <header className="grid md:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-hairline">
        <div className="md:col-span-7">
          <p className="text-xs font-medium text-brand-ink">
            Bab 05 · Health Index
          </p>
          <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.2] tracking-[-0.01em] text-balance">
            Memahami Health Index &amp; Efisiensi Sumber Daya
          </h1>
          <p className="mt-3 text-[15px] text-ink-secondary leading-[1.7] max-w-[52ch]">
            Health Index mengatur laju pemulihan HP pemain di suatu wilayah per 24 jam. Gunakan acuan
            ini untuk menyusun strategi{' '}
            <strong className="font-semibold text-ink">Index Race</strong>, donasi Hospital, serta
            pengaturan uang dan berlian.
          </p>
        </div>
        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.healthClinic}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      {/* Open Asymmetric Tier Selector & Live Comparison */}
      <section
        id="healthTierSection"
        aria-labelledby="tier-heading"
        className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        <div className="lg:col-span-5 space-y-2">
          <h2 id="tier-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink pb-2">
            Pilih Tingkat Index
          </h2>
          <div className="divide-y divide-hairline border-y border-hairline" role="group" aria-label="Tingkat Health Index">
            {HEALTH_TIERS.map((tier) => {
              const selected = tier.id === activeTierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTierId(tier.id)}
                  className={`p5-tap w-full text-left py-3.5 px-3 border-l-4 transition-all flex items-center justify-between gap-3 ${
                    selected
                      ? 'border-l-[var(--p5-global-cyan)] bg-brand-soft text-ink shadow-[inset_0_0_0_1px_var(--brand)]'
                      : 'border-l-transparent text-ink-secondary hover:bg-surface-elevated/60 hover:border-l-brand'
                  }`}
                >
                  <div>
                    <span
                      className={`font-mono text-xs font-semibold mr-2 tabular-nums ${
                        selected ? 'text-brand-ink' : 'text-accent'
                      }`}
                    >
                      T{tier.tier}
                    </span>
                    <span className="text-sm font-semibold">Health {tier.rangeLabel}</span>
                    <span className="block text-xs text-ink-muted mt-0.5">{tier.label}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-semibold text-positive-ink tabular-nums block">
                      {formatNumberID(tier.hpPer24h)} HP
                    </span>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">
                      ~{tier.estimatedDm} DM
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-7 workbench p-6 space-y-5">
          <div className="border-b border-hairline pb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-brand-ink">
                Tier {activeTier.tier} dari 5
              </p>
              <h3 className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink mt-0.5">
                Health {activeTier.rangeLabel}
              </h3>
            </div>
            <p className="text-sm text-ink-secondary">{activeTier.label}</p>
          </div>

          <dl className="grid grid-cols-2 gap-6">
            <div>
              <dt className="text-xs text-ink-muted">Pemulihan HP / 24 Jam</dt>
              <dd className="font-mono text-2xl font-semibold text-accent mt-1 tabular-nums">
                {formatNumberID(activeTier.hpPer24h)} HP
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Estimasi Nilai DM</dt>
              <dd className="font-mono text-2xl font-semibold text-positive-ink mt-1 tabular-nums">
                {activeTier.estimatedDm} DM
              </dd>
            </div>
          </dl>

          <div className="space-y-1">
            <p className="text-xs font-medium text-ink-muted">Peran Index Race</p>
            <p className="text-sm text-ink leading-relaxed">{activeTier.indexRaceRole}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-ink-muted">Rekomendasi Komunitas</p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {activeTier.recommendation}
            </p>
          </div>

          {/* Relative Recovery Bar Chart */}
          <div className="pt-4 border-t border-hairline space-y-2.5">
            <p className="text-xs font-medium text-ink-muted">
              Perbandingan Pemulihan HP (per 24 jam)
            </p>
            <div className="space-y-2" aria-label="Grafik perbandingan pemulihan HP per 24 jam">
              {HEALTH_TIERS.map((tier) => {
                const isCurrent = tier.id === activeTier.id;
                const widthPct = Math.round((tier.hpPer24h / 1680) * 100);
                return (
                  <div
                    key={tier.id}
                    className="grid grid-cols-[72px_1fr_70px] items-center gap-3 text-xs"
                  >
                    <span
                      className={`font-mono tabular-nums ${
                        isCurrent ? 'text-brand-ink font-semibold' : 'text-ink-muted'
                      }`}
                    >
                      {tier.rangeLabel}
                    </span>
                    <div className="h-2.5 rounded-none border border-hairline-strong bg-surface-elevated overflow-hidden">
                      <div
                        className={`h-full transition-transform duration-300 origin-left ${
                          isCurrent ? 'bg-brand' : 'bg-positive/65'
                        }`}
                        style={{ transform: `scaleX(${widthPct / 100})` }}
                      />
                    </div>
                    <span
                      className={`font-mono text-right tabular-nums ${
                        isCurrent ? 'text-brand-ink font-semibold' : 'text-ink-muted'
                      }`}
                    >
                      {formatNumberID(tier.hpPer24h)} HP
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-ink-secondary pt-1 leading-relaxed">
              Basis Karachi pada tangkapan layar saat ini berada pada indeks Kesehatan 8/10
              (kategori 7–9: 1.200 HP / ~240 DM per 24 jam).
            </p>
          </div>
        </aside>
      </section>

      {/* Strategic Resource Tips — Open Columns */}
      <section aria-labelledby="resource-tips-heading" className="border-t border-hairline-strong pt-8 space-y-5">
        <h2 id="resource-tips-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Strategi Efisiensi Sumber Daya
        </h2>
        <div className="grid md:grid-cols-3 gap-x-8 gap-y-6">
          {RESOURCE_EFFICIENCY_TIPS.map((tip) => (
            <div key={tip.title} className="border-b md:border-b-0 border-hairline pb-4 md:pb-0">
              <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">{tip.title}</h3>
              <p className="mt-1.5 text-sm text-ink-secondary leading-[1.65]">
                {tip.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Ingin mempelajari Akademi Militer (buff sementara 7 hari) dan FAQ lengkap?</span>
          <button
            type="button"
            onClick={() => onNavigateTab('akademi')}
            className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
          >
            Buka Akademi Militer →
          </button>
        </div>
      </section>
    </div>
  );
}

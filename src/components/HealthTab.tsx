import { useState } from 'react';
import {
  HEALTH_TIERS,
  RESOURCE_EFFICIENCY_TIPS,
  type TabId,
} from '../data/guideData';
import { formatNumberID } from '../utils/guideLogic';

interface HealthTabProps {
  onNavigateTab: (tab: TabId) => void;
}

export function HealthTab({ onNavigateTab }: HealthTabProps) {
  const [activeTierId, setActiveTierId] = useState(HEALTH_TIERS[2].id);
  const activeTier = HEALTH_TIERS.find((t) => t.id === activeTierId) ?? HEALTH_TIERS[0];

  return (
    <div className="space-y-6 panel-enter">
      <article className="panel-card p-6 sm:p-7">
        <p className="text-xs font-medium text-brand-ink mb-2">
          05 · Health Index
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight text-balance">
          Memahami Health Index &amp; Efisiensi Sumber Daya
        </h1>
        <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-prose">
          Health Index memengaruhi laju pemulihan HP pemain di suatu wilayah per 24 jam. Gunakan
          rincian resmi komunitas di bawah untuk menyusun strategi <strong className="text-ink">Index Race</strong>,
          pembangunan Hospital, serta manajemen Cash dan Diamond.
        </p>
      </article>

      {/* Interactive Tier Selector & Detail */}
      <section aria-labelledby="tier-heading" className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 panel-card p-5 space-y-2.5">
          <div className="pb-2 border-b border-hairline">
            <h2 id="tier-heading" className="font-serif text-lg font-bold text-ink">
              Rincian Pemulihan per 24 Jam
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Pilih tingkat Health Index untuk melihat HP, estimasi DM, dan rekomendasinya.
            </p>
          </div>

          <div className="space-y-2" role="group" aria-label="Tingkat Health Index">
            {HEALTH_TIERS.map((tier) => {
              const selected = tier.id === activeTierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTierId(tier.id)}
                  className={`w-full text-left rounded-md border px-4 py-3 transition-colors flex items-center justify-between gap-3 ${
                    selected
                      ? 'border-brand/60 bg-brand-soft text-ink'
                      : 'border-hairline bg-surface-inset text-ink-secondary hover:border-hairline-strong'
                  }`}
                >
                  <div>
                    <span className={`font-mono text-xs font-semibold mr-2 tabular-nums ${selected ? 'text-brand-ink' : 'text-accent'}`}>
                      T{tier.tier}
                    </span>{' '}
                    <span className="text-sm font-semibold">Health {tier.rangeLabel}</span>{' '}
                    <span className="block text-xs text-ink-muted mt-0.5">{tier.label}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-semibold text-positive-ink tabular-nums block">
                      {formatNumberID(tier.hpPer24h)} HP
                    </span>{' '}
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                      ~{tier.estimatedDm} DM
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-6 panel-card p-6 space-y-5">
          <div className="border-b border-hairline pb-4">
            <p className="font-mono text-xs font-medium text-brand-ink">Tier {activeTier.tier} dari 5</p>
            <h3 className="font-serif text-2xl font-bold text-ink mt-1">
              Health {activeTier.rangeLabel}
            </h3>
            <p className="text-sm text-ink-secondary mt-1">{activeTier.label}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs text-ink-muted">Pemulihan HP / 24 Jam</dt>
              <dd className="font-mono text-xl font-semibold text-accent mt-1 tabular-nums">
                {formatNumberID(activeTier.hpPer24h)} HP
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Estimasi Nilai DM</dt>
              <dd className="font-mono text-xl font-semibold text-positive-ink mt-1 tabular-nums">
                {activeTier.estimatedDm} DM
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5">
            <p className="text-xs text-ink-muted">Peran Index Race</p>
            <p className="text-sm text-ink leading-relaxed">{activeTier.indexRaceRole}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs text-ink-muted">Rekomendasi Komunitas</p>
            <p className="text-sm text-ink-secondary leading-relaxed">{activeTier.recommendation}</p>
          </div>

          {/* Relative Recovery Bar Chart */}
          <div className="pt-3 border-t border-hairline space-y-2">
            <p className="text-xs text-ink-muted">Perbandingan Pemulihan HP (per 24 jam)</p>
            <div className="space-y-2" aria-label="Grafik perbandingan pemulihan HP per 24 jam">
              {HEALTH_TIERS.map((tier) => {
                const isCurrent = tier.id === activeTier.id;
                const widthPct = Math.round((tier.hpPer24h / 1680) * 100);
                return (
                  <div key={tier.id} className="grid grid-cols-[74px_1fr_64px] items-center gap-2.5 text-xs">
                    <span className={`font-mono tabular-nums ${isCurrent ? 'text-brand-ink font-semibold' : 'text-ink-muted'}`}>
                      {tier.rangeLabel}
                    </span>
                    <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                      <div
                        className={`h-full transition-transform duration-300 origin-left ${
                          isCurrent ? 'bg-brand' : 'bg-positive/55'
                        }`}
                        style={{ transform: `scaleX(${widthPct / 100})` }}
                      />
                    </div>
                    <span className={`font-mono text-right tabular-nums ${isCurrent ? 'text-brand-ink font-semibold' : 'text-ink-muted'}`}>
                      {formatNumberID(tier.hpPer24h)} HP
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-ink-muted pt-1">
              Basis Karachi pada tangkapan layar saat ini memiliki indeks <strong className="text-positive-ink">Kesehatan 8/10</strong> (masuk kategori 7–9: 1.200 HP / ~240 DM per 24 jam).
            </p>
          </div>
        </aside>
      </section>

      {/* Strategic Resource Tips */}
      <section aria-labelledby="resource-tips-heading" className="panel-card p-5 sm:p-6">
        <h2 id="resource-tips-heading" className="font-serif text-xl font-bold text-ink pb-3 border-b border-hairline">
          Strategi Efisiensi Sumber Daya (Komunitas Indonesia)
        </h2>
        <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-hairline">
          {RESOURCE_EFFICIENCY_TIPS.map((tip) => (
            <div key={tip.title} className="py-4 md:py-5 md:px-5 first:md:pl-0 last:md:pr-0">
              <h3 className="text-sm font-semibold text-ink">{tip.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                {tip.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="panel-card px-5 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span>Ingin mempelajari Akademi Militer (buff sementara 7 hari) dan FAQ lengkap?</span>
        <button
          type="button"
          onClick={() => onNavigateTab('akademi')}
          className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
        >
          Buka Akademi Militer →
        </button>
      </div>
    </div>
  );
}

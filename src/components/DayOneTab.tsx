import { Check, ChevronRight, Copy } from 'lucide-react';
import {
  CHAPTER_FEATURE_MAP,
  DAY_ONE_CHECKLIST,
  SITE_WIDE_FEATURES,
  STARTER_RESOURCES,
  TABS,
  type TabId,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import { ZoomableFigure } from './ZoomableFigure';

interface DayOneTabProps {
  completedIds: string[];
  onToggleStep: (id: string) => void;
  onCopySummary: () => void;
  copyFeedback: 'idle' | 'copied' | 'error';
  onZoomImage: (asset: GuideImageAsset) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function DayOneTab({
  completedIds,
  onToggleStep,
  onCopySummary,
  copyFeedback,
  onZoomImage,
  onNavigateTab,
}: DayOneTabProps) {
  const completedSet = new Set(completedIds);
  const progressPercent = Math.round((completedIds.length / DAY_ONE_CHECKLIST.length) * 100);

  return (
    <div className="space-y-10 panel-enter">
      {/* Front-Page Editorial Hero — authentic PDI-P Poster replaces decorative AI desk art */}
      <article className="grid md:grid-cols-12 gap-8 lg:gap-10 items-center pb-8 border-b border-hairline">
        <div className="md:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-brand-ink">
              Bab 01 · Panduan Resmi Anggota Baru PDI-P
            </p>
            <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.2] tracking-[-0.01em] text-balance">
              Langkah Hari Pertama di Diplomacia
            </h1>
            <p className="mt-4 text-[15px] text-ink-secondary leading-[1.7] max-w-[52ch]">
              Ringkasan langkah awal bagi kader{' '}
              <strong className="font-semibold text-ink">Partai Demokrasi Indonesia&#8209;Pusat</strong>:
              lengkapi senapan SK&#8209;47, klaim{' '}
              <strong className="font-semibold text-ink">450K uang dan 1.250 berlian</strong> dari
              enam misi pemula, lalu manfaatkan 10.000 pil awal. Bila ada yang belum jelas, tanyakan
              di @Pertanyaan.
            </p>
          </div>

          <div id="dayOneHeroActions" className="w-fit flex flex-wrap items-center gap-3 pt-1 px-1">
            <button
              type="button"
              onClick={onCopySummary}
              className="p5-cta-btn inline-flex items-center bg-brand px-5 py-2.5 text-xs font-bold uppercase tracking-[0.06em] text-brand-solid-fg hover:bg-brand-hover whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <span className="inline-flex items-center gap-2">
                {copyFeedback === 'copied' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Ringkasan Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Salin Ringkasan WA
                  </>
                )}
              </span>
            </button>

            {copyFeedback === 'error' && (
              <span className="text-xs text-brand-ink" role="status">
                Gagal menyalin otomatis. Coba izinkan clipboard browser.
              </span>
            )}
          </div>
        </div>

        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.heroDesk}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </article>

      {/* Open Full-Width Starter Resource Ledger (no cards, zero wrapped values) */}
      <dl
        aria-label="Ringkasan modal awal"
        className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5 border-b border-hairline pb-8 -mt-2"
      >
        {STARTER_RESOURCES.map((item) => (
          <div key={item.label}>
            <dt className="text-xs text-ink-muted">{item.label}</dt>
            <dd className="mt-1 text-lg sm:text-xl font-semibold text-ink tabular-nums whitespace-nowrap">
              {item.value}
            </dd>
            <dd className="mt-1 text-xs text-ink-secondary leading-relaxed">{item.note}</dd>
          </div>
        ))}
      </dl>

      {/* Primary Interactive Workbench — Six Mandatory Steps */}
      <section aria-labelledby="checklist-heading" className="workbench p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-hairline">
          <div>
            <h2 id="checklist-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
              Enam Langkah Awal Wajib
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
              Centang tersimpan otomatis di perangkat ini — klik lagi untuk membatalkan.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-mono text-sm font-semibold text-ink tabular-nums">
              {completedIds.length} / {DAY_ONE_CHECKLIST.length} ({progressPercent}%)
            </p>
            <div className="mt-1.5 h-2.5 w-44 max-w-full rounded-none border border-hairline-strong bg-surface-elevated overflow-hidden">
              <div
                className="h-full bg-brand transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${progressPercent / 100})` }}
              />
            </div>
          </div>
        </div>

        <ol className="divide-y divide-hairline">
          {DAY_ONE_CHECKLIST.map((step) => {
            const done = completedSet.has(step.id);
            return (
              <li key={step.id} className="py-4">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`${done ? 'Batalkan selesai' : 'Tandai selesai'}: ${step.title}`}
                    onClick={() => onToggleStep(step.id)}
                    className={`p5-tap mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-none border-2 transition-colors ${
                      done
                        ? 'p5-check-pop border-hairline-strong bg-brand text-brand-solid-fg shadow-[2px_2px_0_var(--p5-global-cyan)]'
                        : 'border-hairline-strong bg-transparent text-transparent hover:border-brand hover:shadow-[2px_2px_0_var(--p5-global-shadow)]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <button
                        type="button"
                        onClick={() => onToggleStep(step.id)}
                        className={`text-left text-sm sm:text-[15px] font-semibold transition-colors ${
                          done ? 'text-ink-muted line-through' : 'text-ink hover:text-brand-ink'
                        }`}
                      >
                        <span className="font-mono text-xs text-brand-ink mr-2 tabular-nums">
                          {step.order}.
                        </span>
                        {step.title}
                      </button>
                      <span className="text-xs text-ink-muted whitespace-nowrap">
                        {step.reward}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-ink-secondary leading-[1.65] max-w-[62ch]">
                      {step.summary}
                    </p>

                    <details className="mt-2">
                      <summary className="inline-flex items-center gap-1 text-xs font-medium text-brand-ink hover:underline">
                        <ChevronRight className="chev h-3.5 w-3.5 transition-transform" aria-hidden="true" />
                        <span>Catatan lapangan</span>
                      </summary>
                      <p className="mt-1.5 pl-4 text-sm text-ink-secondary leading-[1.65] max-w-[62ch]">
                        {step.detail}
                      </p>
                    </details>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-2 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>Selesai orientasi? Lanjutkan ke panduan pabrik Fix Wage di basis Karachi.</span>
          <button
            type="button"
            onClick={() => onNavigateTab('ekonomi')}
            className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
          >
            Buka Ekonomi &amp; Kerja →
          </button>
        </div>
      </section>

      {/* Open Broadsheet Index — Peta 6 Bab & Semua Fitur Website */}
      <section aria-labelledby="chapter-index-heading" className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline-strong pb-3">
          <h2 id="chapter-index-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Peta 6 Bab &amp; Fitur Website
          </h2>
          <p className="text-xs text-ink-muted">
            Klik bab untuk membuka panduan dan alat hitungnya
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TABS.map((tab) => {
            const isFirst = tab.id === 'hari-pertama';
            const info = CHAPTER_FEATURE_MAP[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (isFirst) {
                    document
                      .getElementById('checklist-heading')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    onNavigateTab(tab.id);
                  }
                }}
                className="p5-feature-card group p-4 text-left flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block -skew-x-10 bg-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-canvas tabular-nums shadow-[2px_2px_0_var(--brand)]">
                      <span className="inline-block skew-x-10">Bab {tab.index}</span>
                    </span>
                    {isFirst ? (
                      <span className="font-mono text-xs font-bold text-accent tabular-nums">
                        {completedIds.length}/{DAY_ONE_CHECKLIST.length}
                      </span>
                    ) : (
                      <ChevronRight
                        className="h-4 w-4 text-brand transition-transform group-hover:translate-x-1 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <h3 className="mt-2.5 p5-display text-xl font-extrabold italic uppercase leading-tight text-ink group-hover:text-brand-ink transition-colors">
                    {tab.label}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-secondary leading-[1.55]">
                    {info.description}
                  </p>
                </div>

                <ul className="space-y-1 text-xs text-ink-muted list-disc list-inside marker:text-brand">
                  {info.tools.map((tool) => (
                    <li key={tool} className="leading-snug">
                      {tool}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <div className="pt-2 space-y-3">
          <h3 className="font-sans text-[15px] font-semibold text-ink">
            Fitur pendukung di seluruh halaman
          </h3>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 text-sm">
            {SITE_WIDE_FEATURES.map((feat) => (
              <div key={feat.label} className="space-y-1">
                <dt className="font-semibold text-ink">{feat.label}</dt>
                <dd className="text-xs sm:text-sm text-ink-secondary leading-[1.6]">{feat.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}

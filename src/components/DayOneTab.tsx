import { useState } from 'react';
import { Check, ChevronRight, Copy, Play, RotateCcw } from 'lucide-react';
import {
  DAY_ONE_CHECKLIST,
  PDIP_PROFILE,
  STARTER_RESOURCES,
  TABS,
  type TabId,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import { ZoomableFigure } from './ZoomableFigure';
import { PdipLogo } from './PdipLogo';

const CHAPTER_DESCRIPTIONS: Record<TabId, string> = {
  'hari-pertama': 'Modal awal, SK-47, 6 misi pemula, dan profil PDI-P.',
  ekonomi: 'Pabrik berlian Fix Wage Karachi & kalkulator upah.',
  visa: '4 state resmi PDI-P beserta panduan izin masuk negara.',
  perang: 'Operasi militer, kekuatan unit, dan taktik 3 hit.',
  health: 'Tabel pemulihan HP harian & prioritas Cash untuk perks.',
  akademi: 'Buff Akademi Artileri/Teknik, jadwal 7 hari, & FAQ.',
};

interface DayOneTabProps {
  completedIds: string[];
  onToggleStep: (id: string) => void;
  onResetChecklist: () => void;
  onCopySummary: () => void;
  copyFeedback: 'idle' | 'copied' | 'error';
  onZoomImage: (asset: GuideImageAsset) => void;
  onNavigateTab: (tab: TabId) => void;
  onReplayIntro: () => void;
}

export function DayOneTab({
  completedIds,
  onToggleStep,
  onResetChecklist,
  onCopySummary,
  copyFeedback,
  onZoomImage,
  onNavigateTab,
  onReplayIntro,
}: DayOneTabProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const completedSet = new Set(completedIds);
  const progressPercent = Math.round((completedIds.length / DAY_ONE_CHECKLIST.length) * 100);

  return (
    <div className="space-y-6 panel-enter">
      {/* Hero Split */}
      <article className="panel-card overflow-hidden grid md:grid-cols-12 items-stretch">
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-brand-ink mb-2">
              01 · Anggota Baru PDI-P
            </p>
            <h1 className="font-serif text-2xl sm:text-[34px] font-bold text-ink leading-[1.18] text-balance">
              Langkah Hari Pertama di Diplomacia
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-prose">
              Panduan resmi anggota baru <strong className="text-ink">Partai Demokrasi Indonesia-Pusat (PDIP)</strong>:
              lengkapi senapan <strong className="text-accent whitespace-nowrap">SK-47</strong>, klaim total{' '}
              <strong className="text-ink">450K uang &amp; 1.250 berlian</strong> dari enam misi
              pemula, dan manfaatkan 10.000 pil awal. Bila kurang jelas, tanyakan di{' '}
              <strong className="text-brand-ink">@Pertanyaan</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCopySummary}
              className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-xs font-semibold text-brand-solid-fg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0"
            >
              {copyFeedback === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Ringkasan Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Salin Ringkasan untuk WA
                </>
              )}
            </button>

            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                disabled={completedIds.length === 0}
                className="inline-flex items-center gap-2 rounded-md border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink-secondary hover:border-hairline-strong hover:text-ink disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Checklist
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 text-xs">
                <span className="text-ink-secondary">Hapus progres?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetChecklist();
                    setConfirmingReset(false);
                  }}
                  className="rounded-md bg-brand px-3 py-1.5 font-semibold text-brand-solid-fg hover:bg-brand-hover transition-colors whitespace-nowrap"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-md border border-hairline px-3 py-1.5 text-ink-secondary hover:text-ink transition-colors whitespace-nowrap"
                >
                  Batal
                </button>
              </div>
            )}

            {copyFeedback === 'error' && (
              <span className="text-xs text-brand-ink" role="status">
                Gagal menyalin otomatis. Coba izinkan clipboard browser.
              </span>
            )}
          </div>
        </div>

        <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-hairline bg-surface-inset">
          <ZoomableFigure
            asset={GUIDE_IMAGES.heroDesk}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="h-56 md:h-full md:min-h-[260px]"
            showCaption={false}
            className="h-full"
          />
        </div>
      </article>

      {/* Starter Resources Strip */}
      <section aria-label="Ringkasan modal awal" className="panel-card divide-y sm:divide-y-0 sm:divide-x divide-hairline grid sm:grid-cols-2 lg:grid-cols-4">
        {STARTER_RESOURCES.map((item) => (
          <div key={item.label} className="p-4 sm:p-5">
            <p className="text-xs text-ink-muted">{item.label}</p>
            <p className="mt-1 font-mono text-xl font-semibold text-accent tabular-nums">
              {item.value}
            </p>
            <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">{item.note}</p>
          </div>
        ))}
      </section>

      {/* Indeks 6 Bab Panduan — Editorial Bento Directory */}
      <section aria-labelledby="chapter-index-heading" className="panel-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-hairline flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="chapter-index-heading" className="font-serif text-lg font-bold text-ink">
            Peta 6 Bab Panduan
          </h2>
          <p className="text-xs text-ink-muted">
            Pilih bab untuk melompat langsung
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 bg-hairline gap-px">
          {TABS.map((tab) => {
            const isFirst = tab.id === 'hari-pertama';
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
                className="group bg-surface hover:bg-surface-elevated p-4 sm:p-5 text-left flex flex-col justify-between gap-2.5 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-brand-ink tabular-nums">
                      Bab {tab.index}
                    </span>
                    {isFirst ? (
                      <span className="font-mono text-[11px] font-medium text-accent tabular-nums">
                        {completedIds.length}/{DAY_ONE_CHECKLIST.length} Selesai
                      </span>
                    ) : (
                      <ChevronRight
                        className="h-3.5 w-3.5 text-ink-muted group-hover:text-brand-ink group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <h3 className="mt-1.5 font-serif text-base font-bold text-ink group-hover:text-brand-ink transition-colors">
                    {tab.label}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                    {CHAPTER_DESCRIPTIONS[tab.id]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Persistent Interactive Checklist */}
      <section aria-labelledby="checklist-heading" className="panel-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-hairline">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              Checklist Progres
            </p>
            <h2 id="checklist-heading" className="font-serif text-xl sm:text-2xl font-bold text-ink mt-0.5">
              Enam Langkah Awal Wajib
            </h2>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-mono text-sm font-semibold text-brand-ink tabular-nums">
              {completedIds.length} / {DAY_ONE_CHECKLIST.length} Selesai ({progressPercent}%)
            </p>
            <div className="mt-1.5 h-1.5 w-44 max-w-full rounded-full bg-surface-elevated overflow-hidden">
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
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors ${
                      done
                        ? 'border-brand bg-brand text-brand-solid-fg'
                        : 'border-hairline-strong bg-surface-elevated text-transparent hover:border-brand'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleStep(step.id)}
                        className={`text-left text-sm sm:text-[15px] font-semibold transition-colors ${
                          done ? 'text-ink-muted line-through' : 'text-ink hover:text-brand-ink'
                        }`}
                      >
                        <span className="font-mono text-xs text-brand-ink mr-2 tabular-nums">
                          {step.order}.{' '}
                        </span>
                        {step.title}
                      </button>
                      <span className="text-[11px] text-ink-muted whitespace-nowrap">
                        {step.category} · {step.reward}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-ink-secondary leading-relaxed max-w-prose">
                      {step.summary}
                    </p>

                    <details className="mt-2">
                      <summary className="inline-flex items-center gap-1 text-xs font-medium text-brand-ink hover:underline">
                        <ChevronRight className="chev h-3.5 w-3.5 transition-transform" aria-hidden="true" />
                        <span>Catatan lapangan</span>
                      </summary>
                      <p className="mt-1.5 pl-4 text-xs sm:text-sm text-ink-muted leading-relaxed max-w-prose">
                        {step.detail}
                      </p>
                    </details>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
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

      {/* Official PDI-P Party Profile & Divisions */}
      <section aria-labelledby="pdip-profile-heading" className="panel-card p-5 sm:p-6">
        <div className="pb-4 border-b border-hairline flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-brand-ink">
              Profil Partai Resmi
            </p>
            <h2 id="pdip-profile-heading" className="font-serif text-xl sm:text-2xl font-bold text-ink mt-0.5">
              {PDIP_PROFILE.headline}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted italic font-serif">
              &ldquo;{PDIP_PROFILE.tagline}&rdquo; ·{' '}
              <span className="not-italic font-sans font-medium text-accent">
                {PDIP_PROFILE.motto}
              </span>
            </p>
          </div>
          <PdipLogo
            sizeClass="h-11 w-11 sm:h-12 sm:w-12"
            ringClass="border border-brand/35"
          />
        </div>

        <div className="mt-5 grid md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5">
            <ZoomableFigure
              asset={GUIDE_IMAGES.pdipPoster}
              onZoom={onZoomImage}
              fit="contain"
              aspectClass="aspect-[3/4] max-h-[460px] mx-auto rounded-md border border-hairline bg-surface-inset"
            />
          </div>

          <div className="md:col-span-7 space-y-5">
            <p className="text-sm text-ink-secondary leading-relaxed max-w-prose">
              {PDIP_PROFILE.description}
            </p>

            <div>
              <h3 className="text-xs font-semibold text-brand-ink mb-2">
                Program &amp; Divisi PDI-P
              </h3>
              <ul className="divide-y divide-hairline border-y border-hairline">
                {PDIP_PROFILE.divisions.map((item) => (
                  <li
                    key={item.title}
                    className="py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm"
                  >
                    <span className="font-semibold text-ink">{item.title}</span>
                    {item.detail && (
                      <span className="text-xs sm:text-sm text-ink-muted">
                        {item.detail}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-ink-muted">
              <button
                id="profileReplayIntroBtn"
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-1.5 rounded-md border border-brand/40 bg-brand-soft px-3 py-1.5 font-semibold text-brand-ink hover:bg-brand/20 transition-colors whitespace-nowrap min-h-[36px] sm:min-h-0"
              >
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                Putar Intro PDI-P (Suara)
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('visa')}
                className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
              >
                Buka Visa &amp; Peta →
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

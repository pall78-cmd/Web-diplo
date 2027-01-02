import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import {
  KARACHI_IN_GAME_SNAPSHOT,
  PDIP_PROFILE,
  PDIP_STATES,
  RELOCATION_STEPS,
  VISA_REGIONS,
  type TabId,
  type VisaRegion,
} from '../data/guideData';
import { GUIDE_IMAGES, type GuideImageAsset } from '../data/guideMedia';
import { ZoomableFigure } from './ZoomableFigure';

interface VisaTabProps {
  onZoomImage: (asset: GuideImageAsset) => void;
  onNavigateTab: (tab: TabId) => void;
}

type RoleFilter = 'all' | VisaRegion['role'];

const FILTER_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: 'all', label: 'Semua Wilayah' },
  { value: 'basis', label: 'Basis Ekonomi' },
  { value: 'rumah', label: 'Wilayah Awal' },
  { value: 'front', label: 'Front Aktif' },
];

export function VisaTab({ onZoomImage, onNavigateTab }: VisaTabProps) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [copiedStateId, setCopiedStateId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedStateId) return;
    const timer = window.setTimeout(() => setCopiedStateId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedStateId]);

  const handleCopyStateUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedStateId(id);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) setCopiedStateId(id);
      } catch {
        // Ignore copy errors gracefully
      }
    }
  };

  const visibleRegions =
    roleFilter === 'all'
      ? VISA_REGIONS
      : VISA_REGIONS.filter((region) => region.role === roleFilter);

  return (
    <div className="space-y-10 panel-enter">
      {/* Split Editorial Header */}
      <header className="grid md:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-hairline">
        <div className="md:col-span-7">
          <p className="text-xs font-medium text-brand-ink">
            Bab 03 · Visa &amp; Peta
          </p>
          <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.2] tracking-[-0.01em] text-balance">
            Navigasi Wilayah &amp; Izin Kerja Basis Karachi
          </h1>
          <p className="mt-3 text-[15px] text-ink-secondary leading-[1.7] max-w-[52ch]">
            <strong className="font-semibold text-ink">Visa diajukan ke Negara, bukan ke Provinsi.</strong>{' '}
            PDI-P mengelola 4 state resmi: Karachi, Mindanao, Shanghai, dan Ulan Batur. Nama Negara
            dibuat oleh pemain, sedangkan nama Provinsi mengikuti lokasi dunia nyata.
          </p>
        </div>
        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.corridorMap}
            onZoom={onZoomImage}
            loading="eager"
            aspectClass="aspect-[16/10]"
          />
        </div>
      </header>

      {/* Official 4 PDI-P States Directory — Clean Open Hairline Index */}
      <section id="pdipStatesSection" aria-labelledby="pdip-states-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline-strong pb-3">
          <h2 id="pdip-states-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            4 State Milik PDI-P
          </h2>
          <p className="text-xs text-ink-muted">
            Tautan langsung menuju halaman wilayah di Diplomacia
          </p>
        </div>

        <ul className="divide-y divide-hairline border-b border-hairline">
          {PDIP_STATES.map((state) => (
            <li
              key={state.id}
              className="py-5 grid md:grid-cols-12 gap-4 items-center"
            >
              <div className="md:col-span-7 min-w-0 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h3 className="font-sans text-base font-semibold text-ink">
                    {state.name}
                  </h3>
                  <span
                    className={`text-xs font-medium ${
                      state.isPrimaryBase ? 'text-brand-ink' : 'text-accent'
                    }`}
                  >
                    {state.roleLabel}
                  </span>
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed max-w-prose">
                  {state.note}
                </p>
                <p className="font-mono text-xs text-ink-muted truncate pt-0.5">
                  {state.slug}
                </p>
              </div>

              <div className="md:col-span-5 flex flex-wrap md:justify-end items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyStateUrl(state.id, state.url)}
                  aria-label={`Salin tautan ${state.name}`}
                  className="inline-flex items-center gap-1.5 rounded border border-hairline-strong px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink transition-colors whitespace-nowrap min-h-[38px]"
                >
                  {copiedStateId === state.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-positive-ink" aria-hidden="true" />
                      <span className="text-positive-ink">Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Salin URL
                    </>
                  )}
                </button>
                <a
                  href={state.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-none border-2 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.04em] transition-all whitespace-nowrap min-h-[38px] ${
                    state.isPrimaryBase
                      ? 'border-hairline-strong bg-brand text-brand-solid-fg shadow-[3px_3px_0_var(--p5-global-shadow)] hover:bg-brand-hover hover:shadow-[4px_4px_0_var(--p5-global-cyan)]'
                      : 'border-hairline-strong text-ink hover:bg-ink hover:text-canvas hover:shadow-[3px_3px_0_var(--p5-global-cyan)]'
                  }`}
                >
                  Buka Wilayah
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Authentic In-Game Visual Guide: Menemukan Provinsi Karachi */}
      <section aria-labelledby="karachi-visual-heading" className="space-y-6">
        <div className="space-y-1">
          <h2 id="karachi-visual-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Cara Menemukan Provinsi Karachi
          </h2>
          <p className="text-sm text-ink-secondary leading-[1.65] max-w-[60ch]">
            Buka daftar Wilayah pada negara{' '}
            <strong className="font-semibold text-ink">{KARACHI_IN_GAME_SNAPSHOT.nation}</strong>.
            Klik gambar untuk memperbesar.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <ZoomableFigure
            asset={GUIDE_IMAGES.karachiListGuide}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="aspect-[3/4] max-h-[420px] border border-hairline bg-surface-inset"
          />
          <ZoomableFigure
            asset={GUIDE_IMAGES.karachiProvinceGuide}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="aspect-[3/4] max-h-[420px] border border-hairline bg-surface-inset"
          />
        </div>

        <dl className="border-y border-hairline py-4 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-xs">
          <div>
            <dt className="text-ink-muted">Gubernur / Negara</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink">
              {KARACHI_IN_GAME_SNAPSHOT.governor}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Komunitas Aktif</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-ink tabular-nums">
              {KARACHI_IN_GAME_SNAPSHOT.players} / {KARACHI_IN_GAME_SNAPSHOT.factories} Pabrik
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Indeks Kesehatan</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-positive-ink tabular-nums">
              8/10
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Partai Terdaftar</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-ink tabular-nums">
              {KARACHI_IN_GAME_SNAPSHOT.parties} Partai
            </dd>
          </div>
        </dl>
      </section>

      {/* Filterable Region Directory */}
      <section aria-labelledby="region-dir-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-hairline-strong pb-3">
          <h2 id="region-dir-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
            Fungsi Wilayah Strategis
          </h2>

          <div
            className="flex items-center gap-1 border-2 border-hairline-strong rounded-none bg-surface-elevated p-1 overflow-x-auto no-scrollbar self-start sm:self-auto max-w-full"
            role="group"
            aria-label="Filter peran wilayah"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = roleFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRoleFilter(opt.value)}
                  className={`min-h-[36px] sm:min-h-0 rounded-none px-3 py-1.5 text-xs font-bold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-brand text-brand-solid-fg shadow-[2px_2px_0_var(--p5-global-cyan)]'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-hairline">
          {visibleRegions.map((region) => (
            <article key={region.id} className="py-5 grid md:grid-cols-12 gap-4">
              <div className="md:col-span-4">
                <p className="text-xs font-medium text-brand-ink">{region.roleLabel}</p>
                <h3 className="mt-0.5 font-sans text-[15px] font-semibold leading-snug text-ink">
                  {region.name}
                </h3>
              </div>
              <dl className="md:col-span-8 space-y-1.5 text-sm leading-[1.6]">
                <div>
                  <dt className="text-ink-muted inline">Status Visa: </dt>
                  <dd className="text-ink inline">{region.visaStatus}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted inline">Model Kerja: </dt>
                  <dd className="text-ink inline">{region.workModel}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted inline">Cocok Untuk: </dt>
                  <dd className="text-ink-secondary inline">{region.recommendedFor}</dd>
                </div>
                <p className="pt-1 text-ink-secondary leading-[1.65] max-w-[60ch]">{region.notes}</p>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* Relocation Steps */}
      <section aria-labelledby="reloc-steps-heading" className="border-t border-hairline-strong pt-8 space-y-5">
        <h2 id="reloc-steps-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
          Urutan Aman Sebelum Berpindah Lokasi
        </h2>
        <ol className="grid sm:grid-cols-2 gap-x-10 gap-y-5">
          {RELOCATION_STEPS.map((item) => (
            <li key={item.step} className="flex items-start gap-3.5 border-b border-hairline pb-4">
              <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                0{item.step}
              </span>
              <div>
                <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink-secondary leading-[1.65]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Sudah berada di lokasi? Pelajari disiplin order perang dan taktik 3 hit.</span>
          <button
            type="button"
            onClick={() => onNavigateTab('perang')}
            className="font-semibold text-brand-ink hover:underline whitespace-nowrap"
          >
            Buka Perang &amp; Taktik →
          </button>
        </div>
      </section>

      {/* Official PDI-P Party Profile & Poster paired naturally with the 4 PDI-P states */}
      <section
        id="pdipProfileSection"
        aria-labelledby="pdip-profile-heading"
        className="border-t border-hairline-strong pt-8 grid md:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        <div className="md:col-span-5">
          <ZoomableFigure
            asset={GUIDE_IMAGES.pdipPoster}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="aspect-[3/4] max-h-[460px] mx-auto bg-surface-inset"
          />
        </div>

        <div className="md:col-span-7 space-y-5">
          <div className="space-y-2.5">
            <h2 id="pdip-profile-heading" className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.3] text-ink">
              {PDIP_PROFILE.headline}
            </h2>
            <p className="font-serif italic text-[17px] text-accent leading-snug">
              &ldquo;{PDIP_PROFILE.tagline}&rdquo; ·{' '}
              <span className="not-italic font-sans text-xs font-medium text-ink-muted">
                {PDIP_PROFILE.motto}
              </span>
            </p>
            <p className="text-sm text-ink-secondary leading-[1.65] max-w-[60ch]">
              {PDIP_PROFILE.description}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-sans text-[15px] font-semibold text-ink">
              Program &amp; Divisi PDI-P
            </h3>
            <ul className="divide-y divide-hairline border-y border-hairline">
              {PDIP_PROFILE.divisions.map((item) => (
                <li
                  key={item.title}
                  className="py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm"
                >
                  <span className="font-medium text-ink">{item.title}</span>
                  {item.detail && (
                    <span className="text-xs sm:text-sm text-ink-secondary">
                      {item.detail}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

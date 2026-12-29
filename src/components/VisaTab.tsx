import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MapPin } from 'lucide-react';
import {
  KARACHI_IN_GAME_SNAPSHOT,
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
    <div className="space-y-6 panel-enter">
      {/* Map Hero */}
      <article className="panel-card overflow-hidden">
        <ZoomableFigure
          asset={GUIDE_IMAGES.corridorMap}
          onZoom={onZoomImage}
          aspectClass="aspect-[21/9] md:max-h-[280px]"
          showCaption={false}
        />
        <div className="p-6 sm:p-7">
          <p className="text-xs font-medium text-brand-ink mb-2">
            03 · Visa &amp; Peta
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight text-balance">
            Navigasi Wilayah &amp; Izin Kerja Basis Karachi
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-prose">
            <strong className="text-brand-ink">Visa diajukan ke Negara, bukan ke Provinsi.</strong>{' '}
            PDI-P memiliki 4 state resmi: <strong className="text-ink">Mindanao, Shanghai, Karachi, dan Ulan Batur</strong>.
            Semua nama Negara di Diplomacia dibuat oleh player (contoh: <em>Shanghai Socialist People</em>),
            sedangkan nama <strong>Provinsi/Wilayah</strong> sesuai lokasi dunia nyata.
          </p>
          <p className="mt-2 text-xs font-serif italic text-ink-muted">
            {GUIDE_IMAGES.corridorMap.caption}
          </p>
        </div>
      </article>

      {/* Official 4 PDI-P States Directory */}
      <section aria-labelledby="pdip-states-heading" className="panel-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-hairline">
          <div>
            <p className="text-xs font-medium text-brand-ink">
              Wilayah Resmi Partai
            </p>
            <h2 id="pdip-states-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
              4 State Milik PDI-P
            </h2>
          </div>
          <p className="text-xs text-ink-muted">
            Tautan langsung menuju halaman wilayah di Diplomacia
          </p>
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          {PDIP_STATES.map((state) => (
            <article
              key={state.id}
              className={`flex flex-col justify-between gap-4 rounded-lg border p-4 sm:p-5 transition-colors ${
                state.isPrimaryBase
                  ? 'border-brand/50 bg-brand-soft'
                  : 'border-hairline bg-surface-inset hover:border-hairline-strong'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin
                      className={`h-4 w-4 shrink-0 ${
                        state.isPrimaryBase ? 'text-brand-ink' : 'text-accent'
                      }`}
                      aria-hidden="true"
                    />
                    <h3 className="font-serif text-lg font-bold text-ink truncate">
                      {state.name}
                    </h3>
                  </div>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                      state.isPrimaryBase ? 'text-brand-ink' : 'text-ink-muted'
                    }`}
                  >
                    {state.roleLabel}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {state.note}
                </p>
              </div>

              <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-2.5">
                <span className="font-mono text-[11px] text-ink-muted truncate min-w-0">
                  {state.slug}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyStateUrl(state.id, state.url)}
                    aria-label={`Salin tautan ${state.name}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-hairline-strong hover:text-ink transition-colors whitespace-nowrap min-h-[36px] sm:min-h-0"
                  >
                    {copiedStateId === state.id ? (
                      <>
                        <Check className="h-3 w-3 text-positive-ink" aria-hidden="true" />
                        <span className="text-positive-ink">Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Salin URL
                      </>
                    )}
                  </button>
                  <a
                    href={state.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] sm:min-h-0 ${
                      state.isPrimaryBase
                        ? 'bg-brand text-brand-solid-fg hover:bg-brand-hover'
                        : 'border border-hairline-strong bg-surface text-ink hover:border-brand hover:text-brand-ink'
                    }`}
                  >
                    Buka Wilayah
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* In-Game Visual Guide: Menemukan Provinsi Karachi */}
      <section aria-labelledby="karachi-visual-heading" className="panel-card p-5 sm:p-6 space-y-5">
        <div className="pb-4 border-b border-hairline">
          <p className="text-xs font-medium text-brand-ink">
            Panduan Layar Game
          </p>
          <h2 id="karachi-visual-heading" className="font-serif text-xl font-bold text-ink mt-0.5">
            Cara Menemukan Provinsi Karachi
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed max-w-prose">
            Saat mencari basis Karachi, buka daftar <strong className="text-ink-secondary">Wilayah</strong> pada
            negara <strong className="text-accent">{KARACHI_IN_GAME_SNAPSHOT.nation}</strong>. Klik gambar
            untuk melihat lebih jelas.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <ZoomableFigure
            asset={GUIDE_IMAGES.karachiListGuide}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="aspect-[3/4] max-h-[420px] rounded-md border border-hairline"
          />
          <ZoomableFigure
            asset={GUIDE_IMAGES.karachiProvinceGuide}
            onZoom={onZoomImage}
            fit="contain"
            aspectClass="aspect-[3/4] max-h-[420px] rounded-md border border-hairline"
          />
        </div>

        <div className="rounded-lg border border-hairline bg-surface-inset p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2.5 text-xs sm:text-sm">
            <span className="font-semibold text-ink">
              Snapshot Provinsi Karachi
            </span>
            <span className="text-ink-muted">
              {KARACHI_IN_GAME_SNAPSHOT.nation} · Gubernur {KARACHI_IN_GAME_SNAPSHOT.governor}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-ink-muted block">Komunitas Aktif</span>
              <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                {KARACHI_IN_GAME_SNAPSHOT.players} Pemain · {KARACHI_IN_GAME_SNAPSHOT.factories} Pabrik
              </span>
            </div>
            {KARACHI_IN_GAME_SNAPSHOT.infrastructure.slice(0, 3).map((item) => (
              <div key={item.label}>
                <span className="text-ink-muted block">{item.label}</span>
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-ink-secondary">
              Indeks <strong className="text-positive-ink">Kesehatan 8/10</strong> · Partai terdaftar:{' '}
              <span className="font-mono text-ink tabular-nums">{KARACHI_IN_GAME_SNAPSHOT.parties}</span>
            </span>
            <span className="text-ink-muted">
              Angka berdasarkan tangkapan layar saat panduan dibuat
            </span>
          </div>
        </div>
      </section>

      {/* Filterable Region Directory */}
      <section aria-labelledby="region-dir-heading" className="panel-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
          <h2 id="region-dir-heading" className="font-serif text-xl font-bold text-ink">
            Fungsi Wilayah Strategis
          </h2>

          <div
            className="flex items-center gap-1 rounded-lg bg-surface-elevated p-1 border border-hairline overflow-x-auto no-scrollbar"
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
                  className={`min-h-[38px] sm:min-h-0 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-brand text-brand-solid-fg'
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
                <p className="text-xs text-brand-ink font-medium">{region.roleLabel}</p>
                <h3 className="mt-1 font-serif text-lg font-bold text-ink">
                  {region.name}
                </h3>
              </div>
              <dl className="md:col-span-8 space-y-2 text-xs sm:text-sm">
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
                <p className="pt-1 text-ink-muted leading-relaxed max-w-prose">{region.notes}</p>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* Relocation Steps */}
      <section aria-labelledby="reloc-steps-heading" className="panel-card p-5 sm:p-6">
        <h2 id="reloc-steps-heading" className="font-serif text-xl font-bold text-ink pb-4 border-b border-hairline">
          Urutan Aman Sebelum Berpindah Lokasi
        </h2>
        <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-5 pt-4">
          {RELOCATION_STEPS.map((item) => (
            <li key={item.step} className="flex items-start gap-3">
              <span className="font-mono text-sm font-semibold text-brand-ink shrink-0 w-6 tabular-nums">
                0{item.step}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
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
    </div>
  );
}

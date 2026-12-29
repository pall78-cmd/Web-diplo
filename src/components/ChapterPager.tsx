import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TABS, type TabId } from '../data/guideData';

interface ChapterPagerProps {
  activeTab: TabId;
  onNavigateTab: (tab: TabId) => void;
}

export function ChapterPager({ activeTab, onNavigateTab }: ChapterPagerProps) {
  const index = TABS.findIndex((t) => t.id === activeTab);
  const prev = index > 0 ? TABS[index - 1] : null;
  const next = index >= 0 && index < TABS.length - 1 ? TABS[index + 1] : null;

  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Navigasi antar bab panduan"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
    >
      {prev ? (
        <button
          type="button"
          onClick={() => onNavigateTab(prev.id)}
          className="panel-card group px-4 py-3.5 text-left flex items-center gap-3 hover:border-brand/50 transition-colors"
        >
          <ArrowLeft
            className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-brand-ink transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span className="min-w-0">
            <span className="block text-[11px] font-mono text-ink-muted tabular-nums">
              Bab {prev.index} sebelumnya
            </span>
            <span className="block text-sm font-semibold text-ink group-hover:text-brand-ink truncate">
              {prev.label}
            </span>
          </span>
        </button>
      ) : (
        <div className="hidden sm:block" aria-hidden="true" />
      )}

      {next && (
        <button
          type="button"
          onClick={() => onNavigateTab(next.id)}
          className="panel-card group px-4 py-3.5 text-right flex items-center justify-end gap-3 hover:border-brand/50 transition-colors"
        >
          <span className="min-w-0">
            <span className="block text-[11px] font-mono text-ink-muted tabular-nums">
              Bab {next.index} berikutnya
            </span>
            <span className="block text-sm font-semibold text-ink group-hover:text-brand-ink truncate">
              {next.label}
            </span>
          </span>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-brand-ink transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      )}
    </nav>
  );
}

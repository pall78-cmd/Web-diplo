import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Coins,
  Flag,
  GraduationCap,
  HeartPulse,
  MapPin,
  Moon,
  Play,
  Search,
  Sun,
  Swords,
  X,
} from 'lucide-react';
import {
  COMMUNITY_CONTACTS,
  DAY_ONE_CHECKLIST,
  GLOSSARY_ITEMS,
  PDIP_STATES,
  TABS,
  WHATSAPP_GROUP_URL,
  type TabId,
} from './data/guideData';
import type { GuideImageAsset } from './data/guideMedia';
import {
  formatWhatsAppSummary,
  getNextResetCountdown,
  loadSavedChecklist,
  saveChecklist,
  searchGuideEntries,
} from './utils/guideLogic';
import { DayOneTab } from './components/DayOneTab';
import { EconomyTab } from './components/EconomyTab';
import { VisaTab } from './components/VisaTab';
import { WarTab } from './components/WarTab';
import { HealthTab } from './components/HealthTab';
import { AcademyTab } from './components/AcademyTab';
import { ImageLightbox } from './components/ImageLightbox';
import { LoadingScreen } from './components/LoadingScreen';
import { PdipLogo } from './components/PdipLogo';
import { ChapterPager } from './components/ChapterPager';

const THEME_STORAGE_KEY = 'diplomacia_id_theme_v1';
type ThemeMode = 'dark' | 'light';

const MOBILE_NAV_META: Record<
  TabId,
  { short: string; Icon: typeof Flag }
> = {
  'hari-pertama': { short: 'Hari 1', Icon: Flag },
  ekonomi: { short: 'Ekonomi', Icon: Coins },
  visa: { short: 'Visa', Icon: MapPin },
  perang: { short: 'Perang', Icon: Swords },
  health: { short: 'Health', Icon: HeartPulse },
  akademi: { short: 'Akademi', Icon: GraduationCap },
};

function ResetCountdown() {
  const [countdown, setCountdown] = useState(() => getNextResetCountdown().formatted);

  useEffect(() => {
    const tick = () => setCountdown(getNextResetCountdown().formatted);
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span
      id="resetCountdown"
      className="font-semibold text-brand-ink font-mono tabular-nums"
    >
      {countdown}
    </span>
  );
}

function ReadingProgressBar({ activeTab }: { activeTab: TabId }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(
        docHeight <= 0 ? 0 : Math.min(1, Math.max(0, scrollTop / docHeight))
      );
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [activeTab]);

  return (
    <div className="h-[2px] w-full bg-transparent overflow-hidden" aria-hidden="true">
      <div
        id="readingProgressBar"
        className="h-full w-full bg-accent origin-left transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

function loadInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [showLoading, setShowLoading] = useState(true);
  const [introReplayToken, setIntroReplayToken] = useState(0);
  const [introFromGesture, setIntroFromGesture] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<TabId>('hari-pertama');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDismissed, setSearchDismissed] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadSavedChecklist());
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [lightboxAsset, setLightboxAsset] = useState<GuideImageAsset | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const handleLoadingDone = useCallback(() => {
    setShowLoading(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setIntroFromGesture(true);
    setIntroReplayToken((n) => n + 1);
    setShowLoading(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    saveChecklist(completedIds);
  }, [completedIds]);

  useEffect(() => {
    if (copyFeedback === 'idle') return;
    const timer = window.setTimeout(() => setCopyFeedback('idle'), 2600);
    return () => window.clearTimeout(timer);
  }, [copyFeedback]);

  const trimmedQuery = searchQuery.trim();
  const searchResults = useMemo(
    () => searchGuideEntries(trimmedQuery),
    [trimmedQuery]
  );
  const showSearchBanner = trimmedQuery.length > 0 && !searchDismissed;

  const navigateTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleStep = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetChecklist = () => {
    setCompletedIds([]);
  };

  const handleCopySummary = async () => {
    const summary = formatWhatsAppSummary(completedIds);
    try {
      await navigator.clipboard.writeText(summary);
      setCopyFeedback('copied');
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = summary;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopyFeedback(ok ? 'copied' : 'error');
      } catch {
        setCopyFeedback('error');
      }
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {showLoading && (
        <LoadingScreen
          onDone={handleLoadingDone}
          replayToken={introReplayToken}
          fromUserGesture={introFromGesture}
        />
      )}

      {/* Masthead */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur">
        <div className="h-[3px] w-full bg-brand" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 sm:gap-6">
          <button
            id="brandBtn"
            type="button"
            onClick={() => navigateTab('hari-pertama')}
            className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap min-h-[40px]"
            aria-label="Kembali ke Hari Pertama"
          >
            <PdipLogo sizeClass="h-8 w-8" ringClass="border border-brand/35" />
            <span className="font-serif text-base sm:text-lg font-bold tracking-wider text-ink leading-none">
              DIPLOMACIA
            </span>
          </button>

          <div className="relative flex-1 max-w-xs sm:max-w-sm min-w-0">
            <label htmlFor="searchInput" className="sr-only">
              Cari panduan
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="searchInput"
              type="text"
              inputMode="search"
              value={searchQuery}
              onFocus={() => {
                if (searchQuery.trim().length > 0) setSearchDismissed(false);
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchDismissed(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchDismissed(true);
                  searchInputRef.current?.blur();
                }
              }}
              placeholder="Cari panduan..."
              className="w-full rounded-md bg-surface-elevated border border-hairline pl-8 pr-8 py-1.5 text-base sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand transition-colors"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => {
                  setSearchQuery('');
                  setSearchDismissed(false);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="hidden sm:inline-flex pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 items-center rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] leading-none text-ink-muted"
              >
                /
              </kbd>
            )}
          </div>

          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-positive/50 bg-positive-soft px-4 py-1.5 text-xs font-semibold text-positive-ink hover:bg-positive/20 transition-colors whitespace-nowrap shrink-0"
          >
            Grup WA ↗
          </a>
        </div>

        {/* Reading Progress Hairline */}
        <ReadingProgressBar activeTab={activeTab} />
      </header>

      {/* Operational Utility Strip + Theme Switch */}
      <div className="border-b border-hairline bg-surface-inset">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 md:grid-cols-[1.2fr_1fr_1fr_0.9fr] gap-x-5 gap-y-2.5 text-xs flex-1">
            <div>
              <span className="text-ink-muted block">Modal Awal</span>
              <span className="font-semibold text-accent font-mono tabular-nums flex flex-wrap items-center gap-x-1.5">
                <span className="whitespace-nowrap">250K Uang</span>
                <span aria-hidden="true" className="text-ink-muted">·</span>
                <span className="whitespace-nowrap">1K Berlian</span>
                <span aria-hidden="true" className="text-ink-muted hidden sm:inline">·</span>
                <span className="whitespace-nowrap">10K Pil</span>
              </span>
            </div>
            <div>
              <span className="text-ink-muted block">Reset Kuota (07:00 WIB)</span>
              <ResetCountdown />
            </div>
            <div>
              <span className="text-ink-muted block">Kurs Pil Kesehatan</span>
              <span className="font-semibold text-positive-ink font-mono tabular-nums">
                1 Berlian = 5 Pil
              </span>
            </div>
            <div>
              <span className="text-ink-muted block">Progres Hari Pertama</span>
              <span
                id="topProgressLabel"
                className="font-semibold text-ink font-mono tabular-nums"
              >
                {completedIds.length} / {DAY_ONE_CHECKLIST.length} Selesai
              </span>
            </div>
          </div>

          <button
            id="themeToggleBtn"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Beralih ke tema Gading (terang)' : 'Beralih ke tema Arang (gelap)'}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 self-start sm:self-center rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-hairline-strong hover:text-ink transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Tema Gading
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Tema Arang
              </>
            )}
          </button>
        </div>
      </div>

      {/* Asymmetric Editorial Shell */}
      <div className="max-w-6xl w-full mx-auto px-4 py-7 pb-10 lg:pb-16 flex-1 lg:grid lg:grid-cols-[248px_1fr] lg:gap-8 items-start">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:block sticky top-[76px] space-y-5">
          <nav
            className="panel-card p-2 space-y-1"
            role="tablist"
            aria-orientation="vertical"
            aria-label="Daftar isi panduan"
          >
            <p className="px-3 pt-2 pb-1.5 text-[11px] font-medium tracking-wider text-ink-muted">
              Daftar Isi
            </p>
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`tab-${tab.id}`}
                  onClick={() => navigateTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-brand-soft border-brand/35 text-brand-ink font-semibold'
                      : 'border-transparent text-ink-muted hover:text-ink hover:bg-surface-elevated'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-brand-ink' : 'text-ink-muted/80'
                    }`}
                  >
                    {tab.index}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Mini Glossary */}
          <div className="panel-card p-4 space-y-2.5">
            <p className="text-[11px] font-medium tracking-wider text-ink-muted">
              Istilah Cepat
            </p>
            {GLOSSARY_ITEMS.map((item) => (
              <details key={item.term} className="border-t border-hairline pt-2.5">
                <summary className="flex items-center justify-between gap-2 text-xs font-medium text-ink-secondary hover:text-brand-ink transition-colors">
                  <span>{item.term}</span>
                  <ChevronRight
                    className="chev h-3.5 w-3.5 shrink-0 text-brand transition-transform"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-[11px] text-ink-muted mt-1.5 leading-relaxed">
                  {item.definition}
                </p>
              </details>
            ))}
          </div>

          <div className="px-1 text-[11px] text-ink-muted leading-relaxed space-y-1.5">
            <p className="text-ink font-semibold">
              {COMMUNITY_CONTACTS.party}
            </p>
            <div className="pt-1.5 pb-2 border-y border-hairline space-y-1">
              <p className="text-[11px] font-medium text-ink-muted">
                4 State Milik PDI-P
              </p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-1">
                {PDIP_STATES.map((state) => (
                  <li key={state.id}>
                    <a
                      href={state.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-ink font-medium hover:underline whitespace-nowrap"
                    >
                      {state.name} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p>
              Order perang:{' '}
              <span className="text-accent font-medium">{COMMUNITY_CONTACTS.warOrder}</span>
            </p>
            <p>
              Tanya jawab:{' '}
              <span className="text-accent font-medium">{COMMUNITY_CONTACTS.questions}</span>
            </p>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-positive-ink hover:underline pt-1 font-semibold"
            >
              Grup WhatsApp Komunitas ↗
            </a>
          </div>
        </aside>

        {/* Main Column */}
        <main className="min-w-0 space-y-6">
          {/* Search Results Banner */}
          {showSearchBanner && (
            <div
              id="searchBanner"
              className="panel-card p-4 sm:p-5 border-brand/50"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-xs font-semibold text-brand-ink">
                  Hasil untuk &ldquo;{trimmedQuery}&rdquo; ({searchResults.length})
                </p>
                <button
                  type="button"
                  onClick={() => setSearchDismissed(true)}
                  className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Tutup
                </button>
              </div>

              {searchResults.length > 0 ? (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {searchResults.slice(0, 8).map((result) => (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => {
                        navigateTab(result.tab);
                        setSearchDismissed(true);
                      }}
                      className="text-left rounded-md border border-hairline bg-surface-inset p-3 hover:border-brand/60 transition-colors"
                    >
                      <span className="text-[11px] font-medium text-brand-ink block">
                        {result.tabLabel}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-ink block mt-0.5 line-clamp-1">
                        {result.title}
                      </span>
                      <span className="text-[11px] text-ink-muted block mt-1 line-clamp-2 leading-relaxed">
                        {result.snippet}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-muted">
                  Tidak ada hasil cocok. Coba kata kunci seperti{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('Karachi');
                      setSearchDismissed(false);
                    }}
                    className="text-brand-ink font-medium hover:underline"
                  >
                    Karachi
                  </button>
                  ,{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('pil');
                      setSearchDismissed(false);
                    }}
                    className="text-brand-ink font-medium hover:underline"
                  >
                    pil
                  </button>
                  , atau{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('3 hit');
                      setSearchDismissed(false);
                    }}
                    className="text-brand-ink font-medium hover:underline"
                  >
                    3 hit
                  </button>
                  .
                </p>
              )}
            </div>
          )}

          {/* Tab Panels */}
          <section
            id={`tab-${activeTab}`}
            role="tabpanel"
            aria-label={TABS.find((t) => t.id === activeTab)?.label}
          >
            {activeTab === 'hari-pertama' && (
              <DayOneTab
                completedIds={completedIds}
                onToggleStep={handleToggleStep}
                onResetChecklist={handleResetChecklist}
                onCopySummary={handleCopySummary}
                copyFeedback={copyFeedback}
                onZoomImage={setLightboxAsset}
                onNavigateTab={navigateTab}
                onReplayIntro={handleReplayIntro}
              />
            )}
            {activeTab === 'ekonomi' && (
              <EconomyTab
                onZoomImage={setLightboxAsset}
                onNavigateTab={navigateTab}
              />
            )}
            {activeTab === 'visa' && (
              <VisaTab
                onZoomImage={setLightboxAsset}
                onNavigateTab={navigateTab}
              />
            )}
            {activeTab === 'perang' && (
              <WarTab
                onZoomImage={setLightboxAsset}
                onNavigateTab={navigateTab}
              />
            )}
            {activeTab === 'health' && (
              <HealthTab onNavigateTab={navigateTab} />
            )}
            {activeTab === 'akademi' && (
              <AcademyTab onZoomImage={setLightboxAsset} />
            )}
          </section>

          <ChapterPager activeTab={activeTab} onNavigateTab={navigateTab} />
        </main>
      </div>

      {/* Editorial Footer */}
      <footer className="border-t border-hairline bg-surface-inset pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <p>
            Edisi Komunitas Indonesia · {COMMUNITY_CONTACTS.party} · Basis{' '}
            {COMMUNITY_CONTACTS.baseCity} · {COMMUNITY_CONTACTS.questions}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              id="footerReplayIntroBtn"
              type="button"
              onClick={handleReplayIntro}
              className="inline-flex items-center gap-1.5 text-brand-ink font-medium hover:underline whitespace-nowrap"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              Putar Intro
            </button>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-positive-ink font-medium hover:underline whitespace-nowrap"
            >
              Grup WhatsApp ↗
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-ink-secondary hover:text-brand-ink whitespace-nowrap"
            >
              Kembali ke atas ↑
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile & Tablet Fixed Bottom Chapter Bar */}
      <nav
        id="mobileBottomNav"
        role="tablist"
        aria-label="Navigasi bab panduan"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-hairline bg-surface/95 backdrop-blur pb-safe"
      >
        <div className="grid grid-cols-6 max-w-2xl mx-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const { short, Icon } = MOBILE_NAV_META[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`tab-${tab.id}`}
                onClick={() => navigateTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[54px] px-1 py-1.5 text-[10px] leading-tight transition-colors ${
                  active
                    ? 'text-brand-ink font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {active && (
                  <span
                    className="absolute top-0 inset-x-2 h-[2px] rounded-b bg-brand"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full">{short}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ImageLightbox
        asset={lightboxAsset}
        onClose={() => setLightboxAsset(null)}
      />
    </div>
  );
}

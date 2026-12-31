import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Coins,
  Flag,
  GraduationCap,
  HeartPulse,
  MapPin,
  Menu,
  Swords,
} from 'lucide-react';
import {
  COMMUNITY_CONTACTS,
  DAY_ONE_CHECKLIST,
  GLOSSARY_ITEMS,
  PARTY_WHATSAPP_GROUP_URL,
  PDIP_STATES,
  TABS,
  WHATSAPP_GROUP_URL,
  type TabId,
} from './data/guideData';
import type { GuideImageAsset } from './data/guideMedia';
import {
  formatWhatsAppSummary,
  getNextResetCountdown,
  hasSeenTour,
  loadSavedChecklist,
  markRegistrationClicked,
  markTourSeen,
  saveChecklist,
  type SwipeDirection,
} from './utils/guideLogic';
import { useChapterSwipe } from './hooks/useChapterSwipe';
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
import { MenuDrawer } from './components/MenuDrawer';
import { OnboardingTour } from './components/OnboardingTour';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourMode, setTourMode] = useState<'tour' | 'avatar'>('tour');
  const tourSeenRef = useRef(hasSeenTour());
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<TabId>('hari-pertama');
  const [navDirection, setNavDirection] = useState<SwipeDirection | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadSavedChecklist());
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [lightboxAsset, setLightboxAsset] = useState<GuideImageAsset | null>(null);

  const handleLoadingDone = useCallback(() => {
    setShowLoading(false);
  }, []);

  // Trigger onboarding tour ONCE automatically after the initial loading intro finishes
  useEffect(() => {
    if (showLoading || tourSeenRef.current) return;
    const timer = window.setTimeout(() => {
      if (!tourSeenRef.current) {
        setShowTour(true);
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [showLoading]);

  const handleFinishTour = useCallback(() => {
    tourSeenRef.current = true;
    markTourSeen();
    setShowTour(false);
    setTourMode('tour');
  }, []);

  const handleReplayTour = useCallback(() => {
    setMenuOpen(false);
    setShowLoading(false);
    setTourMode('tour');
    setActiveTab('hari-pertama');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowTour(true);
  }, []);

  const handleRegistrationFromDrawer = useCallback(() => {
    markRegistrationClicked();
    setMenuOpen(false);
    setShowLoading(false);
    setTourMode('avatar');
    setShowTour(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setMenuOpen(false);
    setShowTour(false);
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
    saveChecklist(completedIds);
  }, [completedIds]);

  useEffect(() => {
    if (copyFeedback === 'idle') return;
    const timer = window.setTimeout(() => setCopyFeedback('idle'), 2600);
    return () => window.clearTimeout(timer);
  }, [copyFeedback]);

  const navigateTabInstant = useCallback((tab: TabId) => {
    setNavDirection(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const navigateTab = useCallback((tab: TabId) => {
    setNavDirection(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSwipeNavigate = useCallback((tab: TabId, direction: SwipeDirection) => {
    setNavDirection(direction);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const swipeDisabled =
    showLoading || showTour || menuOpen || lightboxAsset !== null;
  const { preview: swipePreview, swipeHandlers } = useChapterSwipe({
    activeTab,
    disabled: swipeDisabled,
    onSwipeNavigate: handleSwipeNavigate,
  });
  const swipeTargetMeta = swipePreview
    ? TABS.find((t) => t.id === swipePreview.targetTab) ?? null
    : null;

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleStep = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
    <div className="min-h-screen bg-canvas text-ink flex flex-col overflow-x-clip">
      {showLoading && (
        <LoadingScreen
          onDone={handleLoadingDone}
          replayToken={introReplayToken}
          fromUserGesture={introFromGesture}
        />
      )}

      {/* Masthead */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-surface">
        <div className="h-[3px] w-full bg-brand" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 sm:gap-8">
          <button
            id="brandBtn"
            type="button"
            onClick={() => navigateTab('hari-pertama')}
            className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap min-h-[40px]"
            aria-label="Kembali ke Hari Pertama"
          >
            <PdipLogo sizeClass="h-8 w-8" />
            <span className="font-serif text-base sm:text-lg font-semibold tracking-wide text-ink leading-none">
              DIPLOMACIA
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded border border-positive/45 px-3.5 py-2 text-xs font-semibold text-positive-ink hover:bg-positive-soft transition-colors whitespace-nowrap shrink-0"
            >
              Grup WA ↗
            </a>
            <button
              id="mainMenuBtn"
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu pengaturan dan pendataan"
              aria-expanded={menuOpen}
              aria-controls="mainMenuDrawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded border border-hairline text-ink hover:border-brand/60 hover:text-brand-ink transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Reading Progress Hairline */}
        <ReadingProgressBar activeTab={activeTab} />
      </header>

      {/* Operational Utility Strip */}
      <div id="utilityStrip" className="border-b border-hairline bg-surface-inset">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="grid grid-cols-2 md:grid-cols-[1.25fr_1fr_1fr_0.9fr] gap-x-6 gap-y-2.5 text-xs">
            <div>
              <span className="text-ink-muted block">Modal Awal</span>
              <span className="font-semibold text-ink tabular-nums">
                250K · 1K · 10K Pil
              </span>
            </div>
            <div>
              <span className="text-ink-muted block">Reset Kuota (07:00 WIB)</span>
              <ResetCountdown />
            </div>
            <div>
              <span className="text-ink-muted block">Kurs Pil Kesehatan</span>
              <span className="font-semibold text-ink tabular-nums">
                1 Berlian = 5 Pil
              </span>
            </div>
            <div>
              <span className="text-ink-muted block">Progres Hari Pertama</span>
              <span
                id="topProgressLabel"
                className="font-semibold text-ink tabular-nums"
              >
                {completedIds.length} / {DAY_ONE_CHECKLIST.length} Selesai
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric Editorial Broadsheet Shell */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 pb-12 lg:pb-16 flex-1 lg:grid lg:grid-cols-[224px_1fr] lg:gap-10 items-start">
        {/* Desktop Sticky Open Rail */}
        <aside className="hidden lg:block sticky top-[76px] space-y-7 lg:pr-6 lg:border-r lg:border-hairline">
          <nav
            id="desktopSidebarNav"
            className="space-y-0.5"
            role="tablist"
            aria-orientation="vertical"
            aria-label="Daftar isi panduan"
          >
            <p className="pb-2 text-xs font-semibold text-ink-muted">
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
                  className={`w-full flex items-center justify-between gap-2 border-b border-hairline/70 py-2.5 text-left text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'text-brand-ink font-semibold border-brand'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-brand-ink' : 'text-ink-muted'
                    }`}
                  >
                    {tab.index}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Mini Glossary */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-muted pb-1">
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
                <p className="text-xs text-ink-secondary mt-1.5 leading-[1.6]">
                  {item.definition}
                </p>
              </details>
            ))}
          </div>

          <div className="pt-4 border-t border-hairline text-xs text-ink-secondary leading-[1.6] space-y-2">
            <p className="text-ink font-semibold">
              {COMMUNITY_CONTACTS.party}
            </p>
            <div className="pt-1 space-y-1.5">
              <p className="font-medium text-ink-muted">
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
            <p className="pt-1">
              Order perang:{' '}
              <span className="text-ink font-medium">{COMMUNITY_CONTACTS.warOrder}</span>
            </p>
            <p>
              Tanya jawab:{' '}
              <span className="text-ink font-medium">{COMMUNITY_CONTACTS.questions}</span>
            </p>
            <div className="pt-1 flex flex-col items-start gap-1">
              <a
                href={PARTY_WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-brand-ink hover:underline font-semibold"
              >
                Grup WA Partai PDI-P ↗
              </a>
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-positive-ink hover:underline font-semibold"
              >
                Grup WA Komunitas ↗
              </a>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <main
          id="chapterMainArea"
          className="min-w-0 space-y-6"
          style={{ touchAction: 'pan-y' }}
          {...swipeHandlers}
        >
          {/* Tab Panels */}
          <section
            key={activeTab}
            id={`tab-${activeTab}`}
            role="tabpanel"
            aria-label={TABS.find((t) => t.id === activeTab)?.label}
            style={
              swipePreview
                ? {
                    transform: `translateX(${swipePreview.offsetX}px)`,
                    willChange: 'transform',
                  }
                : undefined
            }
            className={
              navDirection === 'next'
                ? 'panel-enter-next'
                : navDirection === 'prev'
                  ? 'panel-enter-prev'
                  : undefined
            }
          >
            {activeTab === 'hari-pertama' && (
              <DayOneTab
                completedIds={completedIds}
                onToggleStep={handleToggleStep}
                onCopySummary={handleCopySummary}
                copyFeedback={copyFeedback}
                onZoomImage={setLightboxAsset}
                onNavigateTab={navigateTab}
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
              <HealthTab
                onZoomImage={setLightboxAsset}
                onNavigateTab={navigateTab}
              />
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <p>
            Edisi Komunitas Indonesia · {COMMUNITY_CONTACTS.party} · Basis{' '}
            {COMMUNITY_CONTACTS.baseCity} · {COMMUNITY_CONTACTS.questions}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={PARTY_WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-ink font-medium hover:underline whitespace-nowrap"
            >
              Grup WA Partai ↗
            </a>
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-positive-ink font-medium hover:underline whitespace-nowrap"
            >
              Grup WA Komunitas ↗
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
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-hairline bg-surface pb-safe"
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
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[54px] px-1 py-1.5 text-[11px] leading-tight transition-colors ${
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

      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onReplayTour={handleReplayTour}
        onReplayIntro={handleReplayIntro}
        onRegistrationClick={handleRegistrationFromDrawer}
      />

      <OnboardingTour
        open={showTour && !showLoading}
        initialMode={tourMode}
        activeTab={activeTab}
        onNavigateTab={navigateTabInstant}
        onFinish={handleFinishTour}
      />

      {/* Minimal live swipe target indicator (visible only after passing horizontal dead-zone) */}
      {swipePreview && swipeTargetMeta && (
        <div
          id="chapterSwipeIndicator"
          aria-hidden="true"
          className="pointer-events-none fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded border border-hairline-strong bg-surface/95 px-3.5 py-2 shadow-lg backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-ink whitespace-nowrap">
            {swipePreview.direction === 'prev' && (
              <ArrowLeft className="h-3.5 w-3.5 text-brand-ink" />
            )}
            <span className="font-mono text-brand-ink">{swipeTargetMeta.index}</span>
            <span>{swipeTargetMeta.label}</span>
            {swipePreview.direction === 'next' && (
              <ArrowRight className="h-3.5 w-3.5 text-brand-ink" />
            )}
          </div>
          <div className="mt-1.5 h-[2px] w-full bg-hairline overflow-hidden rounded-full">
            <div
              className="h-full bg-brand origin-left transition-none"
              style={{ transform: `scaleX(${swipePreview.progress})` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

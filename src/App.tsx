import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  PDIP_STATES,
  TABS,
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
import { P5ClickBurst } from './components/P5ClickBurst';
import { P5ChapterTransition } from './components/P5ChapterTransition';
import {
  loadP5FxEnabled,
  loadP5SfxEnabled,
  resolveEffectiveP5Fx,
  saveP5FxEnabled,
  type IntroLifecyclePhase,
} from './utils/p5MenuLogic';
import { playP5Sfx } from './utils/p5Sfx';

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

function ResetCountdown({ paused = false }: { paused?: boolean }) {
  const [countdown, setCountdown] = useState(() => getNextResetCountdown().formatted);

  useEffect(() => {
    if (paused) return;
    const tick = () => setCountdown(getNextResetCountdown().formatted);
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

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
    <div className="h-[4px] w-full bg-surface-elevated overflow-hidden" aria-hidden="true">
      <div
        id="readingProgressBar"
        className="p5-active-stripe h-full w-full bg-[var(--p5-global-cyan)] origin-left transition-transform duration-75"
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
  const [introPhase, setIntroPhase] = useState<IntroLifecyclePhase>('waiting');
  const [introFading, setIntroFading] = useState(false);
  const [introReplayToken, setIntroReplayToken] = useState(0);
  const [introFromGesture, setIntroFromGesture] = useState(false);
  const [fxPreference, setFxPreference] = useState<boolean>(() => loadP5FxEnabled());
  const [tabHidden, setTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourMode, setTourMode] = useState<'tour' | 'avatar'>('tour');
  const tourSeenRef = useRef(hasSeenTour());
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<TabId>('hari-pertama');
  const [navDirection, setNavDirection] = useState<SwipeDirection | null>(null);
  const [wipeToken, setWipeToken] = useState(0);
  const [wipeDirection, setWipeDirection] = useState<SwipeDirection>('next');
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadSavedChecklist());
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [lightboxAsset, setLightboxAsset] = useState<GuideImageAsset | null>(null);

  const effectiveFxEnabled = resolveEffectiveP5Fx({
    userFxEnabled: fxPreference,
    introPhase: showLoading ? introPhase : 'done',
    tabHidden,
    prefersReduced,
  });

  // Pause animations automatically when browser tab is hidden & track OS reduced-motion preference
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMqChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq?.addEventListener?.('change', onMqChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      mq?.removeEventListener?.('change', onMqChange);
    };
  }, []);

  // Synchronously flip root CSS gates before paint so animations shut off instantaneously on Masuk/intro
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.p5Fx = effectiveFxEnabled ? 'on' : 'off';
    const hideMainForIntro = showLoading && introPhase === 'playing' && !introFading;
    root.dataset.introPlaying = hideMainForIntro ? 'true' : 'false';
  }, [effectiveFxEnabled, showLoading, introPhase, introFading]);

  const handleIntroPhaseChange = useCallback((phase: 'waiting' | 'ready' | 'playing') => {
    setIntroPhase(phase);
    if (phase !== 'playing') {
      setIntroFading(false);
    }
  }, []);

  const handleIntroFadeStart = useCallback(() => {
    setIntroFading(true);
  }, []);

  const handleLoadingDone = useCallback(() => {
    setShowLoading(false);
    setIntroPhase('done');
    setIntroFading(false);
  }, []);

  const handleToggleFx = useCallback(() => {
    setFxPreference((prev) => {
      const next = !prev;
      saveP5FxEnabled(next);
      return next;
    });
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
    setIntroPhase('done');
    setIntroFading(false);
    setTourMode('tour');
    setActiveTab('hari-pertama');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowTour(true);
  }, []);

  const handleRegistrationFromDrawer = useCallback(() => {
    markRegistrationClicked();
    setMenuOpen(false);
    setShowLoading(false);
    setIntroPhase('done');
    setIntroFading(false);
    setTourMode('avatar');
    setShowTour(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.p5Fx = 'off';
    }
    setMenuOpen(false);
    setShowTour(false);
    setIntroPhase('waiting');
    setIntroFading(false);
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
    setActiveTab((current) => {
      if (current === tab) return current;
      const fromIdx = TABS.findIndex((t) => t.id === current);
      const toIdx = TABS.findIndex((t) => t.id === tab);
      const dir: SwipeDirection = toIdx >= fromIdx ? 'next' : 'prev';
      setNavDirection(dir);
      if (effectiveFxEnabled) {
        setWipeDirection(dir);
        setWipeToken((n) => n + 1);
      }
      playP5Sfx('select', loadP5SfxEnabled());
      return tab;
    });
    window.scrollTo({ top: 0, behavior: effectiveFxEnabled ? 'smooth' : 'auto' });
  }, [effectiveFxEnabled]);

  const handleSwipeNavigate = useCallback((tab: TabId, direction: SwipeDirection) => {
    setNavDirection(direction);
    if (effectiveFxEnabled) {
      setWipeDirection(direction);
      setWipeToken((n) => n + 1);
    }
    playP5Sfx('select', loadP5SfxEnabled());
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [effectiveFxEnabled]);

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
    <>
      {showLoading && (
        <LoadingScreen
          onDone={handleLoadingDone}
          onPhaseChange={handleIntroPhaseChange}
          onFadeStart={handleIntroFadeStart}
          replayToken={introReplayToken}
          fromUserGesture={introFromGesture}
        />
      )}

      <div id="appMainShell" className="min-h-screen bg-canvas text-ink flex flex-col overflow-x-clip">
      {/* Masthead */}
      <header className="sticky top-0 z-40 border-b-[3px] border-hairline-strong bg-surface">
        <div className="h-[4px] w-full bg-brand" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 sm:gap-8">
          <button
            id="brandBtn"
            type="button"
            onClick={() => navigateTab('hari-pertama')}
            className="p5-tap group flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap min-h-[42px]"
            aria-label="Kembali ke Hari Pertama"
          >
            <span className="p5-logo-stamp p5-skew inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-brand bg-white p-1 shadow-[3px_3px_0_var(--brand)]">
              <span className="p5-unskew flex h-full w-full items-center justify-center">
                <PdipLogo sizeClass="h-full w-full" />
              </span>
            </span>
            <span className="p5-skew inline-block border-2 border-hairline-strong bg-ink px-2.5 py-1 shadow-[3px_3px_0_var(--brand)] group-hover:shadow-[4px_4px_0_var(--p5-global-cyan)] transition-shadow">
              <span className="p5-unskew p5-ransom-font block text-lg sm:text-xl uppercase tracking-wider text-canvas leading-none">
                DIPLO<span className="text-brand">MACIA</span>
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="mainMenuBtn"
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu pengaturan dan pendataan"
              aria-expanded={menuOpen}
              aria-controls="mainMenuDrawer"
              className="p5-menu-trigger inline-flex h-10 w-11 items-center justify-center shrink-0"
            >
              <span className="p5-unskew flex items-center justify-center">
                <Menu className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>

        {/* Reading Progress Bar (Electric Cyan) */}
        <ReadingProgressBar activeTab={activeTab} />
      </header>

      {/* Operational Utility Strip */}
      <div id="utilityStrip" className="border-b-2 border-hairline-strong bg-surface-inset">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5">
          <div className="grid grid-cols-2 md:grid-cols-[1.25fr_1fr_1fr_0.9fr] gap-x-6 gap-y-2 text-xs">
            <div className="md:border-r md:border-hairline md:pr-4">
              <span className="p5-display text-[11px] font-extrabold uppercase tracking-wider text-ink-muted block">
                Modal Awal
              </span>
              <span className="font-bold text-ink tabular-nums">
                250K · 1K · 10K Pil
              </span>
            </div>
            <div className="md:border-r md:border-hairline md:pr-4">
              <span className="p5-display text-[11px] font-extrabold uppercase tracking-wider text-ink-muted block">
                Reset Kuota (04:00 WIB)
              </span>
              <span className="inline-flex items-center gap-1.5 bg-brand/15 px-1.5 py-0.5 border border-brand/70 shadow-[2px_2px_0_var(--p5-global-shadow)]">
                <span className="p5-live-dot" aria-hidden="true" />
                <ResetCountdown paused={showLoading} />
              </span>
            </div>
            <div className="md:border-r md:border-hairline md:pr-4">
              <span className="p5-display text-[11px] font-extrabold uppercase tracking-wider text-ink-muted block">
                Kurs Pil Kesehatan
              </span>
              <span className="font-bold text-ink tabular-nums">
                1 Berlian = 5 Pil
              </span>
            </div>
            <div>
              <span className="p5-display text-[11px] font-extrabold uppercase tracking-wider text-ink-muted block">
                Progres Hari Pertama
              </span>
              <span
                id="topProgressLabel"
                className="font-bold text-ink tabular-nums"
              >
                {completedIds.length} / {DAY_ONE_CHECKLIST.length} Selesai
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric Editorial Broadsheet Shell */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 pb-12 lg:pb-16 flex-1 lg:grid lg:grid-cols-[224px_1fr] lg:gap-10 items-start">
        {/* Desktop Sticky Persona 5 Rail */}
        <aside className="hidden lg:block sticky top-[82px] space-y-6 lg:pr-5">
          <nav
            id="desktopSidebarNav"
            className="space-y-2"
            role="tablist"
            aria-orientation="vertical"
            aria-label="Daftar isi panduan"
          >
            <p className="p5-skew inline-block border-2 border-hairline-strong bg-ink px-2.5 py-0.5 shadow-[3px_3px_0_var(--brand)] mb-1">
              <span className="p5-unskew p5-ransom-font block text-xs uppercase tracking-wider text-canvas">
                Daftar Isi
              </span>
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
                  onMouseEnter={() => {
                    if (!active) playP5Sfx('hover', loadP5SfxEnabled());
                  }}
                  onClick={() => navigateTab(tab.id)}
                  className={`p5-sidebar-tab ${
                    active ? 'p5-sidebar-tab-active' : 'p5-sidebar-tab-idle'
                  } w-full flex items-center justify-between gap-2 px-3 py-2 text-left whitespace-nowrap`}
                >
                  <span className="p5-unskew flex items-center gap-1.5 min-w-0">
                    {active && (
                      <span
                        aria-hidden="true"
                        className="p5-arrow-pulse inline-block text-[11px] text-[var(--p5-global-cyan)] leading-none"
                      >
                        ▸
                      </span>
                    )}
                    <span className="p5-display text-[15px] font-extrabold italic uppercase leading-none truncate">
                      {tab.label}
                    </span>
                  </span>
                  <span
                    className={`p5-unskew font-mono text-[10px] font-bold tabular-nums px-1.5 py-0.5 shrink-0 ${
                      active
                        ? 'bg-[#070707] text-[#15eefc]'
                        : 'bg-brand text-[#fffaf5]'
                    }`}
                  >
                    {tab.index}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Mini Glossary */}
          <div className="space-y-2 pt-2 border-t-2 border-hairline-strong">
            <p className="p5-display text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Istilah Cepat
            </p>
            {GLOSSARY_ITEMS.map((item) => (
              <details
                key={item.term}
                className="border border-hairline bg-surface px-2.5 py-2 transition-colors open:border-brand"
              >
                <summary className="flex items-center justify-between gap-2 p5-display text-xs font-bold uppercase tracking-wide text-ink hover:text-brand-ink transition-colors">
                  <span>{item.term}</span>
                  <ChevronRight
                    className="chev h-3.5 w-3.5 shrink-0 text-brand transition-transform"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-xs text-ink-secondary mt-1.5 leading-[1.55]">
                  {item.definition}
                </p>
              </details>
            ))}
          </div>

          <div className="panel-card p-3.5 text-xs text-ink-secondary leading-[1.55] space-y-2">
            <p className="p5-display text-sm font-extrabold uppercase tracking-wide text-ink">
              {COMMUNITY_CONTACTS.party}
            </p>
            <div className="pt-0.5 space-y-1.5">
              <p className="p5-display text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                4 State Milik PDI-P
              </p>
              <ul className="grid grid-cols-2 gap-1.5">
                {PDIP_STATES.map((state) => (
                  <li key={state.id}>
                    <a
                      href={state.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p5-tap block border border-brand/60 bg-brand-soft px-2 py-1 text-[11px] font-bold text-brand-ink hover:bg-brand hover:text-[#fffaf5] hover:shadow-[2px_2px_0_var(--p5-global-cyan)] whitespace-nowrap text-center"
                    >
                      {state.name} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p className="pt-1 border-t border-hairline">
              Order perang:{' '}
              <span className="text-ink font-semibold">{COMMUNITY_CONTACTS.warOrder}</span>
            </p>
            <p>
              Tanya jawab:{' '}
              <span className="text-ink font-semibold">{COMMUNITY_CONTACTS.questions}</span>
            </p>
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
              showTour
                ? undefined
                : navDirection === 'next'
                  ? 'panel-enter-next p5-chapter-slam'
                  : navDirection === 'prev'
                    ? 'panel-enter-prev p5-chapter-slam'
                    : 'p5-chapter-slam'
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

      {/* Persona 5 Footer */}
      <footer className="border-t-[3px] border-brand bg-surface-inset pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <p className="font-medium">
            Edisi Komunitas Indonesia · {COMMUNITY_CONTACTS.party} · Basis{' '}
            {COMMUNITY_CONTACTS.baseCity} · {COMMUNITY_CONTACTS.questions}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p5-cta-btn bg-ink text-canvas px-3 py-1.5 p5-display text-xs font-extrabold italic uppercase tracking-wider hover:bg-brand hover:text-[#fffaf5] whitespace-nowrap"
            >
              <span className="block">Kembali ke atas ↑</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile & Tablet Fixed Bottom Chapter Bar */}
      <nav
        id="mobileBottomNav"
        role="tablist"
        aria-label="Navigasi bab panduan"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t-[3px] border-hairline-strong bg-surface pb-safe"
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
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[54px] px-1 py-1.5 text-[10px] p5-display font-extrabold uppercase tracking-wide leading-tight transition-colors ${
                  active
                    ? 'bg-brand text-[#fffaf5]'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {active && (
                  <span
                    className="p5-active-stripe absolute top-0 inset-x-0 h-[3px] bg-[var(--p5-global-cyan)]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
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
        activeTab={activeTab}
        onNavigateTab={navigateTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        fxEnabled={fxPreference}
        onToggleFx={handleToggleFx}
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
          className="pointer-events-none fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 p5-skew border-2 border-hairline-strong bg-ink px-4 py-2 shadow-[4px_4px_0_var(--p5-global-cyan)]"
        >
          <div className="p5-unskew flex items-center gap-2 p5-display text-sm font-extrabold italic uppercase text-canvas whitespace-nowrap">
            {swipePreview.direction === 'prev' && (
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--p5-global-cyan)]" />
            )}
            <span className="font-mono text-[var(--p5-global-cyan)]">{swipeTargetMeta.index}</span>
            <span>{swipeTargetMeta.label}</span>
            {swipePreview.direction === 'next' && (
              <ArrowRight className="h-3.5 w-3.5 text-[var(--p5-global-cyan)]" />
            )}
          </div>
          <div className="p5-unskew mt-1.5 h-[3px] w-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-[var(--p5-global-cyan)] origin-left transition-none"
              style={{ transform: `scaleX(${swipePreview.progress})` }}
            />
          </div>
        </div>
      )}
      <P5ChapterTransition
        triggerToken={wipeToken}
        direction={wipeDirection}
        enabled={effectiveFxEnabled}
      />
      <P5ClickBurst enabled={effectiveFxEnabled} />
      </div>
    </>
  );
}

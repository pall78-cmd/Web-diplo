import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  MEMBER_REGISTRATION_FORM_URL,
  REGISTRATION_BENEFITS,
  TOUR_STEPS,
  type TabId,
} from '../data/guideData';
import { GUIDE_IMAGES } from '../data/guideMedia';
import {
  hasClickedRegistration,
  markRegistrationClicked,
  resolveInitialRegistrationPhase,
  type RegistrationPhase,
} from '../utils/guideLogic';

const REGISTRATION_STEP_INDEX = (() => {
  const idx = TOUR_STEPS.findIndex((s) => s.kind === 'registration');
  return idx >= 0 ? idx : TOUR_STEPS.length - 1;
})();

interface OnboardingTourProps {
  open: boolean;
  initialMode?: 'tour' | 'avatar';
  activeTab: TabId;
  onNavigateTab: (tab: TabId) => void;
  onFinish: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
  mode: 'fixed' | 'absolute';
}

function isInsideFixedOrSticky(el: HTMLElement): boolean {
  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const pos = getComputedStyle(node).position;
    if (pos === 'fixed' || pos === 'sticky') {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

function findFirstVisibleTarget(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

/**
 * Editorial, non-obscuring interactive feature walkthrough for PDI-P Diplomacia Indonesia.
 *
 * - Steps 1–9 keep the live website 100% bright, uncovered, and freely scrollable with a crisp
 *   hairline highlight frame (no glowing blur or dark full-screen curtain).
 * - Internal text scroll resets synchronously to top on every Next/Back/reopen.
 * - Any Skip / Close / Escape on Steps 1–9 routes directly to the Step 10 official PDI-P
 *   registration poster so new members always see the Google Form.
 */
export function OnboardingTour({
  open,
  initialMode = 'tour',
  activeTab,
  onNavigateTab,
  onFinish,
}: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [regPhase, setRegPhase] = useState<RegistrationPhase>('form');
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const skipOriginRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const isRegistration = step.kind === 'registration';
  const progressPct = Math.round(((stepIndex + 1) / TOUR_STEPS.length) * 100);

  const goToRegistrationStep = useCallback(() => {
    setRegPhase(resolveInitialRegistrationPhase(hasClickedRegistration()));
    setStepIndex(REGISTRATION_STEP_INDEX);
  }, []);

  const skipToRegistration = useCallback(() => {
    skipOriginRef.current = stepIndex;
    goToRegistrationStep();
  }, [stepIndex, goToRegistrationStep]);

  const handleOpenAvatarGuide = useCallback((markClicked: boolean) => {
    if (markClicked) {
      markRegistrationClicked();
    }
    setRegPhase('avatar');
  }, []);

  const handleBackFromRegistration = useCallback(() => {
    if (skipOriginRef.current !== null) {
      const target = skipOriginRef.current;
      skipOriginRef.current = null;
      setStepIndex(target);
      return;
    }
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  useEffect(() => {
    if (open) {
      skipOriginRef.current = null;
      if (initialMode === 'avatar') {
        setStepIndex(REGISTRATION_STEP_INDEX);
        setRegPhase('avatar');
      } else {
        setStepIndex(0);
        setRegPhase(resolveInitialRegistrationPhase(hasClickedRegistration()));
      }
      setCopyState('idle');
    }
  }, [open, initialMode]);

  // Reset internal scrollable text AND wipe previous highlight box synchronously on every step/phase change
  useLayoutEffect(() => {
    if (!open) {
      setTargetRect(null);
      return;
    }
    setTargetRect(null);
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
    if (cardRef.current) {
      cardRef.current.scrollTop = 0;
    }
  }, [open, stepIndex, regPhase]);

  // Live-switch the active chapter behind the coach bar so the member sees the real feature
  useEffect(() => {
    if (!open || !step.tab) return;
    if (activeTab !== step.tab) {
      onNavigateTab(step.tab);
    }
  }, [open, step.tab, activeTab, onNavigateTab]);

  const measureTarget = useCallback(() => {
    if (!open || isRegistration) {
      setTargetRect(null);
      return;
    }
    const mobile = window.innerWidth < 640;
    setIsMobile(mobile);
    if (!step.targets.length) {
      setTargetRect(null);
      return;
    }
    const el = findFirstVisibleTarget(step.targets);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
      setTargetRect(null);
      return;
    }

    const fixedOrSticky = isInsideFixedOrSticky(el);
    const pad = el.id === 'dayOneHeroActions' ? 6 : 4;

    if (fixedOrSticky) {
      const left = Math.max(2, Math.round(r.left - pad));
      const top = Math.max(2, Math.round(r.top - pad));
      const right = Math.min(window.innerWidth - 2, Math.round(r.right + pad));
      const bottom = Math.min(window.innerHeight - 2, Math.round(r.bottom + pad));
      setTargetRect({
        top,
        left,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top),
        mode: 'fixed',
      });
    } else {
      // Weld highlight ring directly to document coordinates so it never drifts or floats during scroll
      const left = Math.max(4, Math.round(r.left + window.scrollX - pad));
      const top = Math.max(2, Math.round(r.top + window.scrollY - pad));
      const maxW = document.documentElement.clientWidth - left - 6;
      setTargetRect({
        top,
        left,
        width: Math.max(0, Math.min(maxW, Math.round(r.width + pad * 2))),
        height: Math.max(0, Math.round(r.height + pad * 2)),
        mode: 'absolute',
      });
    }
  }, [open, isRegistration, step.targets]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    if (isRegistration) {
      document.body.style.overflow = 'hidden';
    }

    // Wait until the active tab matches step.tab so measurements never lock to the outgoing tab
    const waitingForTab = Boolean(step.tab && activeTab !== step.tab);

    let rafId = 0;
    const scheduleMeasure = () => {
      if (waitingForTab || rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measureTarget();
      });
    };

    let settleRaf = 0;
    const scrollAndMeasure = () => {
      if (waitingForTab || isRegistration || !step.targets.length) {
        setTargetRect(null);
        return;
      }
      const el = findFirstVisibleTarget(step.targets);
      if (el) {
        const fixedOrSticky = isInsideFixedOrSticky(el);
        if (!fixedOrSticky) {
          const rect = el.getBoundingClientRect();
          const absoluteTop = rect.top + window.scrollY;
          const headerEl = document.querySelector('header');
          const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 64;
          const desiredTop = Math.max(0, Math.round(absoluteTop - headerHeight - 20));
          // Force instant scroll so CSS `scroll-behavior: smooth` never lags the highlight box
          window.scrollTo({ top: desiredTop, behavior: 'instant' as ScrollBehavior });
        } else if (el.id === 'desktopSidebarNav') {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
      settleRaf = window.requestAnimationFrame(() => {
        measureTarget();
      });
    };

    const t0 = window.setTimeout(scrollAndMeasure, 24);
    const tSettle = window.setTimeout(() => {
      if (!waitingForTab && !isRegistration) {
        measureTarget();
      }
    }, 180);

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    // Re-measure fixed/sticky targets on scroll so sticky sidebar stays tightly framed
    const onScroll = () => {
      const el = findFirstVisibleTarget(step.targets);
      if (!el) return;
      if (isInsideFixedOrSticky(el)) {
        scheduleMeasure();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isRegistration) {
          // Rule 2: Pressing Escape on the form modal redirects to the profile-photo guide first
          if (regPhase === 'form') {
            setRegPhase('avatar');
          } else {
            onFinish();
          }
        } else {
          skipToRegistration();
        }
      } else if (e.key === 'ArrowRight' && stepIndex < TOUR_STEPS.length - 1) {
        skipOriginRef.current = null;
        if (stepIndex + 1 === REGISTRATION_STEP_INDEX) {
          goToRegistrationStep();
        } else {
          setStepIndex((i) => i + 1);
        }
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        if (isRegistration) {
          handleBackFromRegistration();
        } else {
          setStepIndex((i) => i - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (isRegistration) {
        document.body.style.overflow = prevOverflow;
      }
      if (rafId) window.cancelAnimationFrame(rafId);
      if (settleRaf) window.cancelAnimationFrame(settleRaf);
      window.clearTimeout(t0);
      window.clearTimeout(tSettle);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    open,
    isRegistration,
    regPhase,
    step,
    stepIndex,
    activeTab,
    measureTarget,
    onFinish,
    goToRegistrationStep,
    skipToRegistration,
    handleBackFromRegistration,
  ]);

  useEffect(() => {
    if (copyState === 'idle') return;
    const t = window.setTimeout(() => setCopyState('idle'), 2400);
    return () => window.clearTimeout(t);
  }, [copyState]);

  const handleCopyFormLink = async () => {
    try {
      await navigator.clipboard.writeText(MEMBER_REGISTRATION_FORM_URL);
      setCopyState('copied');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = MEMBER_REGISTRATION_FORM_URL;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        setCopyState(ok ? 'copied' : 'error');
      } catch {
        setCopyState('error');
      }
    }
  };

  if (!open) return null;

  // Step 10 — Official PDI-P Registration Poster Modal (2-phase: Form -> Mandatory Profile Photo Agreement)
  if (isRegistration) {
    if (regPhase === 'avatar') {
      return (
        <div
          id="onboardingTourRoot"
          role="dialog"
          aria-modal="true"
          aria-label="Kesepakatan Foto Profil In-Game Berlogo PDI-P"
          className="fixed inset-0 z-[80]"
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[80] bg-black/72"
          />
          <div
            id="onboardingTourCard"
            ref={cardRef}
            className="fixed z-[85] left-1/2 top-1/2 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-none border-[3px] border-hairline-strong border-t-[6px] border-t-brand bg-surface p-6 shadow-[8px_8px_0_var(--brand)]"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-hairline">
              <div className="flex items-center gap-3 min-w-0">
                <div className="border-2 border-hairline-strong bg-surface-inset p-1 shadow-[3px_3px_0_var(--p5-global-shadow)] -rotate-2 shrink-0">
                  <img
                    src={GUIDE_IMAGES.pdipLogo.src}
                    alt="Logo Partai Demokrasi Indonesia-Pusat (PDI-P)"
                    className="h-9 w-9 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-accent">
                    Langkah Terakhir · Identitas Kader
                  </p>
                  <p className="text-xs text-ink-muted truncate">
                    Sesuai kesepakatan bersama PDI-P
                  </p>
                </div>
              </div>
              <button
                id="tourCloseBtn"
                type="button"
                onClick={onFinish}
                aria-label="Tutup panduan foto profil"
                className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none border-2 border-hairline-strong bg-surface-elevated text-ink hover:bg-brand hover:text-brand-solid-fg hover:shadow-[2px_2px_0_var(--p5-global-cyan)] transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-extrabold italic uppercase text-ink leading-[1.12] text-balance">
              Ganti Foto Profil In-Game dengan Logo Burung PDI-P
            </h2>
            <p className="mt-2 text-sm text-ink-secondary leading-[1.65]">
              Setelah mengisi pendataan, silakan ganti foto profil in-game Anda sesuai kesepakatan
              yang berlaku dengan menambahkan{' '}
              <strong className="font-semibold text-ink">logo burung PDI-P</strong>. Bebas dibuat
              memakai <strong className="font-semibold text-ink">AI</strong> atau{' '}
              <strong className="font-semibold text-ink">alat edit foto</strong> apa saja.
            </p>

            <figure className="mt-4">
              <div className="overflow-hidden rounded-none border-2 border-hairline-strong bg-surface-inset shadow-[4px_4px_0_var(--p5-global-shadow)]">
                <img
                  src={GUIDE_IMAGES.pdipProfileExample.src}
                  alt={GUIDE_IMAGES.pdipProfileExample.alt}
                  className="aspect-square w-full max-w-[250px] mx-auto object-cover"
                />
              </div>
              <figcaption className="mt-2 text-center font-mono text-[11px] text-ink-muted">
                Contoh pemasangan logo burung PDI-P pada foto profil in-game.
              </figcaption>
            </figure>

            <p className="mt-3 text-xs text-ink-secondary leading-[1.6] text-center">
              Unggah hasilnya melalui menu{' '}
              <strong className="font-semibold text-ink">Profil &gt; Pengaturan</strong> di dalam
              game Diplomacia.
            </p>

            <div className="mt-4 space-y-2">
              <a
                href="/assets/pdip_logo_transparent.png"
                download="logo-pdip-transparan.png"
                className="flex w-full items-center justify-center gap-2 rounded-none border-2 border-hairline-strong bg-surface-elevated px-4 py-2.5 text-xs font-bold uppercase tracking-[0.05em] text-ink shadow-[3px_3px_0_var(--p5-global-shadow)] hover:bg-ink hover:text-canvas hover:shadow-[4px_4px_0_var(--p5-global-cyan)] transition-all min-h-[42px]"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Unduh Logo PDI-P (PNG Transparan)
              </a>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-hairline pt-4">
              <button
                id="tourBackToFormBtn"
                type="button"
                onClick={() => setRegPhase('form')}
                className="inline-flex items-center gap-1 rounded-none border-2 border-hairline-strong px-3 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-ink-secondary hover:bg-ink hover:text-canvas transition-colors min-h-[38px]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Kembali ke Form
              </button>
              <button
                id="tourDoneBtn"
                type="button"
                onClick={onFinish}
                className="p5-cta-btn bg-brand px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] text-brand-solid-fg hover:bg-brand-hover min-h-[38px]"
              >
                <span>Siap &amp; Selesai</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        id="onboardingTourRoot"
        role="dialog"
        aria-modal="true"
        aria-label={`Pendataan Member: ${step.title}`}
        className="fixed inset-0 z-[80]"
      >
        <div
          id="tourBackdrop"
          aria-hidden="true"
          onClick={() => setRegPhase('avatar')}
          className="fixed inset-0 z-[80] bg-black/72"
        />
        <div
          id="onboardingTourCard"
          ref={cardRef}
          className="fixed z-[85] left-1/2 top-1/2 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-none border-[3px] border-hairline-strong border-t-[6px] border-t-brand bg-surface p-6 shadow-[8px_8px_0_var(--brand)]"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-hairline">
            <div className="flex items-center gap-3 min-w-0">
              <div className="border-2 border-hairline-strong bg-surface-inset p-1 shadow-[3px_3px_0_var(--p5-global-shadow)] -rotate-2 shrink-0">
                <img
                  src={GUIDE_IMAGES.pdipLogo.src}
                  alt="Logo Partai Demokrasi Indonesia-Pusat (PDI-P)"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-accent">
                  {skipOriginRef.current !== null ? 'Pendataan Member Baru PDI-P' : step.badge}
                </p>
                <p className="text-xs text-ink-muted truncate">
                  Partai Demokrasi Indonesia-Pusat
                </p>
              </div>
            </div>
            <button
              id="tourCloseBtn"
              type="button"
              onClick={() => setRegPhase('avatar')}
              aria-label="Lanjut ke tutorial ganti foto profil"
              className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none border-2 border-hairline-strong bg-surface-elevated text-ink hover:bg-brand hover:text-brand-solid-fg hover:shadow-[2px_2px_0_var(--p5-global-cyan)] transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <h2 className="mt-4 font-serif text-2xl font-extrabold italic uppercase text-ink leading-[1.12] text-balance">
            {step.title}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary leading-[1.65]">
            {skipOriginRef.current !== null
              ? 'Sebelum menjelajahi panduan sendiri, luangkan sekitar satu menit untuk mengisi Form Pendataan Member Baru agar resmi terdata sebagai kader Partai Demokrasi Indonesia-Pusat.'
              : step.description}
          </p>

          <ul className="mt-4 divide-y divide-hairline border-y-2 border-hairline text-xs sm:text-sm text-ink-secondary">
            {REGISTRATION_BENEFITS.map((benefit, idx) => (
              <li key={benefit} className="py-2 flex items-baseline gap-2.5 leading-snug">
                <span className="font-mono text-xs font-bold bg-brand px-1.5 py-0.5 text-brand-solid-fg tabular-nums shrink-0">
                  0{idx + 1}
                </span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2.5">
            <a
              id="tourFormLink"
              href={MEMBER_REGISTRATION_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleOpenAvatarGuide(true)}
              className="p5-cta-btn flex w-full items-center justify-center bg-brand px-4 py-2.5 text-sm font-bold uppercase tracking-[0.05em] text-brand-solid-fg hover:bg-brand-hover min-h-[44px]"
            >
              <span className="inline-flex items-center gap-2">
                <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
                Isi Form Pendataan Member
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
              </span>
            </a>

            <button
              id="tourAlreadyFilledBtn"
              type="button"
              onClick={() => handleOpenAvatarGuide(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-none border-2 border-accent bg-accent-soft px-3 py-2 text-xs font-bold uppercase tracking-[0.04em] text-accent hover:bg-accent hover:text-black transition-colors min-h-[38px]"
            >
              Sudah Mengisi Data? Lanjut Ganti Foto Profil →
            </button>

            <button
              type="button"
              onClick={handleCopyFormLink}
              className="flex w-full items-center justify-center gap-1.5 rounded-none border-2 border-hairline-strong px-3 py-2 text-xs font-bold uppercase tracking-[0.04em] text-ink-secondary hover:bg-ink hover:text-canvas transition-colors min-h-[38px]"
            >
              {copyState === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-positive-ink" aria-hidden="true" />
                  Link Form Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Salin Link Form
                </>
              )}
            </button>
            {copyState === 'error' && (
              <p className="text-xs text-brand-ink">
                Gagal menyalin otomatis. Buka tombol &ldquo;Isi Form Pendataan Member&rdquo; langsung.
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-hairline pt-4">
            <div className="flex-1 max-w-[120px]" aria-hidden="true">
              <div className="h-2 w-full border border-hairline-strong bg-surface-elevated overflow-hidden">
                <div
                  className="h-full bg-brand transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="tourPrevBtn"
                type="button"
                onClick={handleBackFromRegistration}
                className="inline-flex items-center gap-1 rounded-none border-2 border-hairline-strong px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-ink-secondary hover:bg-ink hover:text-canvas transition-colors min-h-[36px]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {skipOriginRef.current !== null ? 'Lanjut Tur' : 'Kembali'}
              </button>
              <button
                id="tourDoneBtn"
                type="button"
                onClick={() => setRegPhase('avatar')}
                className="rounded-none border-2 border-hairline-strong px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-ink hover:bg-brand hover:text-brand-solid-fg transition-colors min-h-[36px]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Steps 1–9 — Sharp Non-Glowing Highlight Frame + Solid Editorial Docked Bar
  const dockAtTopOnMobile = isMobile && step.targets.includes('#mobileBottomNav');

  return (
    <>
      {targetRect && (
        <div
          key={`ring-${stepIndex}-${step.id}`}
          id="tourHighlightRing"
          aria-hidden="true"
          className={`pointer-events-none rounded-none border-[3px] border-[var(--p5-global-cyan)] shadow-[0_0_0_2px_#000000] ${
            targetRect.mode === 'fixed' ? 'fixed z-[80]' : 'absolute z-[35]'
          }`}
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      <div id="onboardingTourRoot" className="pointer-events-none fixed inset-0 z-[80]">

      <aside
        id="onboardingTourCard"
        ref={cardRef}
        role="region"
        aria-label={`Tur fitur: ${step.title}`}
        className={`pointer-events-auto fixed z-[85] flex flex-col rounded-none border-[3px] border-hairline-strong border-t-[5px] border-t-brand bg-surface overflow-hidden shadow-[6px_6px_0_var(--p5-global-shadow)] ${
          dockAtTopOnMobile
            ? 'top-[max(0.75rem,env(safe-area-inset-top))] left-3 right-3 max-h-[46vh]'
            : 'bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-3 sm:left-1/2 sm:right-auto sm:w-[calc(100%-2rem)] sm:max-w-4xl sm:-translate-x-1/2 max-h-[44vh] sm:max-h-[40vh]'
        }`}
      >
        <div
          id="onboardingTourBody"
          ref={bodyRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 pt-3.5 pb-3 sm:px-5 sm:pt-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6">
            <div className="sm:w-[36%] shrink-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block -skew-x-10 bg-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-canvas tabular-nums shadow-[2px_2px_0_var(--p5-global-cyan)]">
                  <span className="inline-block skew-x-10">{step.badge}</span>
                </span>
                <button
                  id="tourCloseBtn"
                  type="button"
                  onClick={skipToRegistration}
                  aria-label="Lewati ke poster pendataan member"
                  className="sm:hidden inline-flex h-7 w-7 items-center justify-center rounded-none border-2 border-hairline-strong bg-surface-elevated text-ink hover:bg-brand hover:text-brand-solid-fg transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <h2 className="mt-2 font-serif text-lg sm:text-xl font-extrabold italic uppercase text-ink leading-[1.15]">
                {step.title}
              </h2>
              <p className="mt-1 text-xs sm:text-[13px] text-ink-secondary leading-[1.55]">
                {step.description}
              </p>
            </div>

            {step.items && step.items.length > 0 && (
              <ul className="flex-1 grid sm:grid-cols-2 gap-x-5 gap-y-2 border-t-2 sm:border-t-0 sm:border-l-2 border-hairline pt-2.5 sm:pt-0 sm:pl-5 text-xs">
                {step.items.map((item) => (
                  <li key={item.label} className="leading-[1.5]">
                    <span className="font-bold text-ink">{item.label}:</span>{' '}
                    <span className="text-ink-secondary">{item.detail}</span>
                  </li>
                ))}
              </ul>
            )}

            <button
              id="tourCloseBtnDesktop"
              type="button"
              onClick={skipToRegistration}
              aria-label="Lewati ke poster pendataan member"
              className="hidden sm:inline-flex -mr-1 -mt-0.5 h-8 w-8 shrink-0 items-center justify-center rounded-none border-2 border-hairline-strong bg-surface-elevated text-ink hover:bg-brand hover:text-brand-solid-fg hover:shadow-[2px_2px_0_var(--p5-global-cyan)] transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="shrink-0 flex items-center justify-between gap-3 border-t-2 border-hairline bg-surface-elevated px-4 py-3 pr-5 sm:px-5 sm:pr-6">
          <div className="flex items-center gap-2.5 flex-1 max-w-[180px]">
            <div className="h-2 flex-1 border border-hairline-strong bg-surface overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-brand transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="hidden sm:inline font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-muted whitespace-nowrap">
              Bebas gulir
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {!isFirst ? (
              <>
                <button
                  id="tourSkipBtn"
                  type="button"
                  onClick={skipToRegistration}
                  className="px-2 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-ink-muted hover:text-ink transition-colors min-h-[34px]"
                >
                  Lewati
                </button>
                <button
                  id="tourPrevBtn"
                  type="button"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-none border-2 border-hairline-strong bg-surface px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-ink hover:bg-ink hover:text-canvas transition-colors min-h-[34px]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Kembali
                </button>
              </>
            ) : (
              <button
                id="tourSkipBtn"
                type="button"
                onClick={skipToRegistration}
                className="px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-ink-muted hover:text-ink transition-colors min-h-[34px]"
              >
                Lewati
              </button>
            )}

            {!isLast && (
              <button
                id="tourNextBtn"
                type="button"
                onClick={() => {
                  if (stepIndex + 1 === REGISTRATION_STEP_INDEX) {
                    goToRegistrationStep();
                  } else {
                    setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
                  }
                }}
                className="p5-cta-btn inline-flex items-center bg-brand px-4 py-1.5 text-xs font-bold uppercase tracking-[0.06em] text-brand-solid-fg hover:bg-brand-hover min-h-[34px]"
              >
                <span className="inline-flex items-center gap-1">
                  Lanjut
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
    </>
  );
}

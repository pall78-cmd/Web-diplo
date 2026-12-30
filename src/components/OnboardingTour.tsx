import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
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

const REGISTRATION_STEP_INDEX = (() => {
  const idx = TOUR_STEPS.findIndex((s) => s.kind === 'registration');
  return idx >= 0 ? idx : TOUR_STEPS.length - 1;
})();

interface OnboardingTourProps {
  open: boolean;
  activeTab: TabId;
  onNavigateTab: (tab: TabId) => void;
  onFinish: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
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
  activeTab,
  onNavigateTab,
  onFinish,
}: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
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

  const skipToRegistration = useCallback(() => {
    skipOriginRef.current = stepIndex;
    setStepIndex(REGISTRATION_STEP_INDEX);
  }, [stepIndex]);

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
      setStepIndex(0);
      setCopyState('idle');
    }
  }, [open]);

  // Reset internal scrollable text back to top synchronously on every step change or reopen
  useLayoutEffect(() => {
    if (!open) return;
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
    if (cardRef.current) {
      cardRef.current.scrollTop = 0;
    }
  }, [open, stepIndex]);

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
    if (r.bottom < 0 || r.top > window.innerHeight) {
      setTargetRect(null);
      return;
    }
    const pad = 4;
    const left = Math.max(2, r.left - pad);
    const top = Math.max(2, r.top - pad);
    const right = Math.min(window.innerWidth - 2, r.right + pad);
    const bottom = Math.min(window.innerHeight - 2, r.bottom + pad);
    setTargetRect({
      top,
      left,
      width: Math.max(0, right - left),
      height: Math.max(0, bottom - top),
    });
  }, [open, isRegistration, step.targets]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    if (isRegistration) {
      document.body.style.overflow = 'hidden';
    }

    const scrollTargetIntoView = () => {
      if (isRegistration || !step.targets.length) {
        measureTarget();
        return;
      }
      const el = findFirstVisibleTarget(step.targets);
      if (el) {
        const pos = getComputedStyle(el).position;
        if (pos !== 'fixed' && pos !== 'sticky') {
          const rect = el.getBoundingClientRect();
          const absoluteTop = rect.top + window.scrollY;
          const headerOffset = 82;
          const desiredTop = Math.max(0, absoluteTop - headerOffset);
          if (rect.top < 70 || rect.top > window.innerHeight * 0.5) {
            window.scrollTo({ top: desiredTop, behavior: 'auto' });
          }
        }
      }
      measureTarget();
    };

    const t0 = window.setTimeout(scrollTargetIntoView, 40);
    const t1 = window.setTimeout(measureTarget, 140);
    const t2 = window.setTimeout(measureTarget, 280);

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isRegistration) {
          onFinish();
        } else {
          skipToRegistration();
        }
      } else if (e.key === 'ArrowRight' && stepIndex < TOUR_STEPS.length - 1) {
        skipOriginRef.current = null;
        setStepIndex((i) => i + 1);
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
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    open,
    isRegistration,
    step,
    stepIndex,
    activeTab,
    measureTarget,
    onFinish,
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

  // Step 10 — Official PDI-P Broadsheet Registration Poster Modal (no SaaS checkmark box / blur)
  if (isRegistration) {
    return (
      <div
        id="onboardingTourRoot"
        role="dialog"
        aria-modal="true"
        aria-label={`Pendataan Member: ${step.title}`}
        className="fixed inset-0 z-[80]"
      >
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[80] bg-black/72"
        />
        <div
          id="onboardingTourCard"
          ref={cardRef}
          className="fixed z-[85] left-1/2 top-1/2 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-md border border-hairline-strong border-t-4 border-t-brand bg-surface p-6"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-hairline">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={GUIDE_IMAGES.pdipLogo.src}
                alt="Logo Partai Demokrasi Indonesia-Pusat (PDI-P)"
                className="h-11 w-11 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-accent">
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
              onClick={onFinish}
              aria-label="Tutup pendataan member"
              className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-ink-muted hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <h2 className="mt-4 font-serif text-xl sm:text-[22px] font-semibold text-ink leading-[1.3] text-balance">
            {step.title}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary leading-[1.65]">
            {skipOriginRef.current !== null
              ? 'Sebelum menjelajahi panduan sendiri, luangkan sekitar satu menit untuk mengisi Form Pendataan Member Baru agar resmi terdata sebagai kader Partai Demokrasi Indonesia-Pusat.'
              : step.description}
          </p>

          <ul className="mt-4 divide-y divide-hairline border-y border-hairline text-xs sm:text-sm text-ink-secondary">
            {REGISTRATION_BENEFITS.map((benefit, idx) => (
              <li key={benefit} className="py-2 flex items-baseline gap-2.5 leading-snug">
                <span className="font-mono text-xs text-accent tabular-nums shrink-0">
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
              className="flex w-full items-center justify-center gap-2 rounded bg-brand px-4 py-2.5 text-sm font-semibold text-brand-solid-fg hover:bg-brand-hover transition-colors min-h-[44px]"
            >
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              Isi Form Pendataan Member
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyFormLink}
              className="flex w-full items-center justify-center gap-1.5 rounded border border-hairline-strong px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink transition-colors min-h-[38px]"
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

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-hairline pt-4">
            <div className="flex-1 max-w-[120px]" aria-hidden="true">
              <div className="h-1 w-full bg-surface-elevated overflow-hidden">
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
                className="inline-flex items-center gap-1 rounded border border-hairline-strong px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors min-h-[36px]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {skipOriginRef.current !== null ? 'Lanjut Tur' : 'Kembali'}
              </button>
              <button
                id="tourDoneBtn"
                type="button"
                onClick={onFinish}
                className="rounded border border-hairline-strong px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-brand transition-colors min-h-[36px]"
              >
                Selesai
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
    <div id="onboardingTourRoot" className="pointer-events-none fixed inset-0 z-[80]">
      {targetRect && (
        <div
          id="tourHighlightRing"
          aria-hidden="true"
          className="pointer-events-none fixed z-[80] rounded border-2 border-accent transition-all duration-200 ease-out"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      <aside
        id="onboardingTourCard"
        ref={cardRef}
        role="region"
        aria-label={`Tur fitur: ${step.title}`}
        className={`pointer-events-auto fixed z-[85] flex flex-col rounded-md border border-hairline-strong border-t-2 border-t-accent bg-surface overflow-hidden shadow-lg ${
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
                <span className="text-xs font-semibold text-accent tabular-nums">
                  {step.badge}
                </span>
                <button
                  id="tourCloseBtn"
                  type="button"
                  onClick={skipToRegistration}
                  aria-label="Lewati ke poster pendataan member"
                  className="sm:hidden inline-flex h-7 w-7 items-center justify-center rounded text-ink-muted hover:text-ink transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <h2 className="mt-1 font-serif text-base sm:text-lg font-semibold text-ink leading-snug">
                {step.title}
              </h2>
              <p className="mt-1 text-xs sm:text-[13px] text-ink-secondary leading-[1.6]">
                {step.description}
              </p>
            </div>

            {step.items && step.items.length > 0 && (
              <ul className="flex-1 grid sm:grid-cols-2 gap-x-5 gap-y-2 border-t sm:border-t-0 sm:border-l border-hairline pt-2.5 sm:pt-0 sm:pl-5 text-xs">
                {step.items.map((item) => (
                  <li key={item.label} className="leading-[1.5]">
                    <span className="font-semibold text-ink">{item.label}:</span>{' '}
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
              className="hidden sm:inline-flex -mr-1 -mt-0.5 h-8 w-8 shrink-0 items-center justify-center rounded text-ink-muted hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-hairline bg-surface px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2.5 flex-1 max-w-[180px]">
            <div className="h-1 flex-1 bg-surface-elevated overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-brand transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="hidden sm:inline text-xs text-ink-muted whitespace-nowrap">
              Bebas gulir
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isFirst ? (
              <>
                <button
                  id="tourSkipBtn"
                  type="button"
                  onClick={skipToRegistration}
                  className="px-2 py-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors min-h-[34px]"
                >
                  Lewati
                </button>
                <button
                  id="tourPrevBtn"
                  type="button"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded border border-hairline-strong px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors min-h-[34px]"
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
                className="px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors min-h-[34px]"
              >
                Lewati
              </button>
            )}

            {!isLast && (
              <button
                id="tourNextBtn"
                type="button"
                onClick={() => setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-solid-fg hover:bg-brand-hover transition-colors min-h-[34px]"
              >
                Lanjut
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

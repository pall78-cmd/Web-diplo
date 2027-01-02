import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ExternalLink,
  Volume2,
  VolumeX,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import {
  COMMUNITY_CONTACTS,
  MEMBER_REGISTRATION_FORM_URL,
  PARTY_WHATSAPP_GROUP_URL,
  TABS,
  WHATSAPP_GROUP_URL,
  type TabId,
} from '../data/guideData';
import {
  buildRansomGlyphs,
  loadP5SfxEnabled,
  saveP5SfxEnabled,
  wrapMenuIndex,
} from '../utils/p5MenuLogic';
import { playP5Sfx } from '../utils/p5Sfx';
import { PdipLogo } from './PdipLogo';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: TabId;
  onNavigateTab: (tab: TabId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  fxEnabled: boolean;
  onToggleFx: () => void;
  onReplayTour: () => void;
  onReplayIntro: () => void;
  onRegistrationClick: () => void;
}

const CHAPTER_TILTS = ['-3.5deg', '2.8deg', '-2.2deg', '3.4deg', '-3deg', '2.4deg'];
const CHAPTER_OFFSETS_DESKTOP = [
  'sm:-translate-x-4',
  'sm:translate-x-5',
  'sm:-translate-x-6',
  'sm:translate-x-4',
  'sm:-translate-x-3',
  'sm:translate-x-6',
];
const CHAPTER_MOBILE_SHORT: Record<TabId, string> = {
  'hari-pertama': 'Hari 1',
  ekonomi: 'Ekonomi',
  visa: 'Visa',
  perang: 'Perang',
  health: 'Health',
  akademi: 'Akademi',
};

function staggerStyle(ms: number): CSSProperties {
  return { '--p5-delay': `${ms}ms` } as CSSProperties;
}

function P5RansomText({
  text,
  sizeClass = 'text-[30px] sm:text-[38px] lg:text-[42px]',
  boxEvery = 4,
  maxBoxes = 2,
}: {
  text: string;
  sizeClass?: string;
  boxEvery?: number;
  maxBoxes?: number;
}) {
  const glyphs = useMemo(
    () => buildRansomGlyphs(text, { boxEvery, maxBoxes }),
    [text, boxEvery, maxBoxes]
  );

  return (
    <span className={`p5-ransom-font inline-flex flex-wrap items-baseline leading-[0.95] ${sizeClass}`}>
      {glyphs.map((g, idx) =>
        g.isSpace ? (
          <span key={`${idx}-sp`} className="inline-block w-[0.26em]" aria-hidden="true" />
        ) : (
          <span
            key={`${idx}-${g.char}`}
            className={`inline-block ${
              g.variant === 'box-dark'
                ? 'p5-glyph-box-dark mx-[1px]'
                : g.variant === 'box-light'
                  ? 'p5-glyph-box-light mx-[1px]'
                  : g.variant === 'box-red'
                    ? 'p5-glyph-box-red mx-[1px]'
                    : 'p5-glyph-stroke'
            }`}
            style={{
              transform: `rotate(${g.rotateDeg}deg) translateY(${g.offsetY}px) scale(${g.scale})`,
            }}
          >
            {g.char}
          </span>
        )
      )}
    </span>
  );
}

/**
 * Geometric black-and-white jagged sunburst motif inspired by Persona 5's pause menu backdrop.
 */
function P5StarburstBackdrop() {
  return (
    <svg
      viewBox="0 0 420 420"
      aria-hidden="true"
      className="pointer-events-none select-none w-full h-full"
    >
      {/* Outer white jagged rays */}
      <polygon
        fill="#ffffff"
        stroke="#070707"
        strokeWidth="6"
        points="210,8 242,96 334,42 292,130 398,136 312,188 408,246 306,250 356,342 260,296 244,404 196,308 118,386 138,286 38,310 108,224 14,174 114,160 66,68 162,116"
      />
      {/* Mid black spiky layer */}
      <polygon
        fill="#070707"
        points="210,48 236,120 310,80 274,154 358,158 286,202 362,248 282,250 322,320 246,280 232,364 194,288 134,348 150,268 74,286 128,220 56,182 134,172 96,100 172,138"
      />
      {/* Inner crisp white concentric rings echoing video 00:00 */}
      <circle cx="210" cy="210" r="102" fill="none" stroke="#ffffff" strokeWidth="14" strokeDasharray="36 18" />
      <circle cx="210" cy="210" r="78" fill="#e60c1f" stroke="#070707" strokeWidth="6" />
      <circle cx="210" cy="210" r="58" fill="#ffffff" stroke="#070707" strokeWidth="5" />
    </svg>
  );
}

/**
 * Diagonal electric-red zig-zag ribbon behind the 6 staggered chapter tiles
 * (inspired by the attached Persona 5 Characters reference layout).
 */
function P5ZigZagRibbon() {
  return (
    <svg
      viewBox="0 0 360 390"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <polyline
        points="18,16 332,96 28,176 332,258 42,356"
        fill="none"
        stroke="#070707"
        strokeWidth="36"
        strokeLinejoin="miter"
      />
      <polyline
        points="18,16 332,96 28,176 332,258 42,356"
        fill="none"
        stroke="#ff1e2d"
        strokeWidth="22"
        strokeLinejoin="miter"
      />
      <polyline
        points="18,16 332,96 28,176 332,258 42,356"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeDasharray="14 14"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/**
 * Full-screen Persona 5 System Menu inspired directly by the user's video frames,
 * card mockup, zig-zag Characters ribbon, and ffaneto/persona5-website-theme.
 */
export function MenuDrawer({
  open,
  onClose,
  activeTab,
  onNavigateTab,
  theme,
  onToggleTheme,
  fxEnabled,
  onToggleFx,
  onReplayTour,
  onReplayIntro,
  onRegistrationClick,
}: MenuDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => loadP5SfxEnabled());
  const sfxEnabledRef = useRef(sfxEnabled);
  const [exitingWipe, setExitingWipe] = useState(false);
  const exitTimerRef = useRef<number | null>(null);

  activeIndexRef.current = activeIndex;
  sfxEnabledRef.current = sfxEnabled;

  const mainCommands = useMemo(
    () => [
      {
        id: 'drawerFormLink',
        label: 'Isi Form',
        sub: 'Pendataan member baru PDI-P',
        kind: 'link' as const,
        href: MEMBER_REGISTRATION_FORM_URL,
      },
      {
        id: 'drawerThemeToggleBtn',
        label: theme === 'dark' ? 'Tema Gading' : 'Tema Arang',
        sub: `Aktif: ${theme === 'dark' ? 'Mode Arang (Gelap)' : 'Mode Gading (Terang)'}`,
        kind: 'button' as const,
        onClick: onToggleTheme,
      },
      {
        id: 'drawerReplayTourBtn',
        label: 'Tutorial',
        sub: 'Panduan interaktif fitur & pendataan',
        kind: 'button' as const,
        onClick: onReplayTour,
      },
      {
        id: 'drawerReplayIntroBtn',
        label: 'Putar Intro',
        sub: 'Animasi logo beserta audio sinematik',
        kind: 'button' as const,
        onClick: onReplayIntro,
      },
    ],
    [theme, onToggleTheme, onReplayTour, onReplayIntro]
  );

  const mainCommandsRef = useRef(mainCommands);
  mainCommandsRef.current = mainCommands;

  const triggerClose = useCallback(() => {
    playP5Sfx('close', sfxEnabledRef.current);
    onClose();
  }, [onClose]);

  const handleSelectChapter = useCallback(
    (tabId: TabId) => {
      playP5Sfx('select', sfxEnabledRef.current);
      if (!fxEnabled) {
        onNavigateTab(tabId);
        onClose();
        return;
      }
      setExitingWipe(true);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = window.setTimeout(() => {
        setExitingWipe(false);
        onNavigateTab(tabId);
        onClose();
      }, 170);
    },
    [fxEnabled, onNavigateTab, onClose]
  );

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    saveP5SfxEnabled(next);
    if (next) playP5Sfx('select', true);
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  // Open/close lifecycle: only resets selection & plays open SFX when `open` turns true
  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    activeIndexRef.current = 0;
    setExitingWipe(false);
    playP5Sfx('open', sfxEnabledRef.current);

    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const raf = window.requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose();
        return;
      }
      const list = mainCommandsRef.current;
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        e.preventDefault();
        const next = wrapMenuIndex(activeIndexRef.current, 1, list.length);
        activeIndexRef.current = next;
        setActiveIndex(next);
        playP5Sfx('hover', sfxEnabledRef.current);
        return;
      }
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        const next = wrapMenuIndex(activeIndexRef.current, -1, list.length);
        activeIndexRef.current = next;
        setActiveIndex(next);
        playP5Sfx('hover', sfxEnabledRef.current);
        return;
      }
      if (e.key === 'Enter' && document.activeElement === panelRef.current) {
        e.preventDefault();
        const cmd = list[activeIndexRef.current];
        if (!cmd) return;
        playP5Sfx('select', sfxEnabledRef.current);
        if (cmd.kind === 'link') {
          const el = document.getElementById(cmd.id) as HTMLAnchorElement | null;
          el?.click();
        } else {
          cmd.onClick();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open, triggerClose]);

  if (!open) return null;

  return (
    <div
      id="mainMenuDrawerRoot"
      className="fixed inset-0 z-[70] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu pengaturan dan pendataan member PDI-P"
    >
      {/* Dramatic jagged wipe slash on open */}
      {fxEnabled && <div aria-hidden="true" className="p5-wipe-layer" />}
      {fxEnabled && exitingWipe && (
        <div aria-hidden="true" className="p5-wipe-layer p5-wipe-layer-exit" />
      )}

      {/* Full-screen Persona 5 crimson stage */}
      <div
        ref={panelRef}
        id="mainMenuDrawer"
        tabIndex={-1}
        className="p5-stage relative flex h-full w-full flex-col overflow-y-auto overflow-x-hidden outline-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        {/* Top Header Ribbon (Menu System + SFX + Close) */}
        <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-8 sm:pt-5 lg:px-12">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p5-skew border-[2.5px] border-white bg-[#070707] px-3 py-1 shadow-[4px_4px_0_#070707]">
              <span className="p5-unskew p5-ransom-font block text-lg sm:text-2xl uppercase leading-none text-white tracking-wider">
                MENU <span className="text-[#ff2a3c]">SYSTEM</span>
              </span>
            </div>
            <p className="hidden sm:block truncate text-xs font-bold tracking-wide text-white/95 drop-shadow-[1px_1px_0_#070707]">
              Partai Demokrasi Indonesia-Pusat
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="p5FxToggleBtn"
              type="button"
              onClick={() => {
                playP5Sfx('select', sfxEnabledRef.current);
                onToggleFx();
              }}
              aria-label={fxEnabled ? 'Matikan animasi Persona 5' : 'Aktifkan animasi Persona 5'}
              title={fxEnabled ? 'Animasi: NYALA (klik untuk hemat daya)' : 'Animasi: MATI (mode ringan)'}
              aria-pressed={fxEnabled}
              className="group p5-icon-btn inline-flex h-10 w-10 items-center justify-center"
            >
              <span className="p5-unskew flex items-center justify-center">
                {fxEnabled ? (
                  <Zap
                    className="h-4 w-4 stroke-[2.5] text-[#15eefc] group-hover:text-[#00778c] group-focus-visible:text-[#00778c]"
                    aria-hidden="true"
                  />
                ) : (
                  <ZapOff
                    className="h-4 w-4 stroke-[2.5] text-white/80 group-hover:text-[#070707] group-focus-visible:text-[#070707]"
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>

            <button
              id="p5SfxToggleBtn"
              type="button"
              onClick={handleToggleSfx}
              aria-label={sfxEnabled ? 'Matikan efek suara menu' : 'Aktifkan efek suara menu'}
              aria-pressed={sfxEnabled}
              className="p5-icon-btn inline-flex h-10 w-10 items-center justify-center"
            >
              <span className="p5-unskew flex items-center justify-center">
                {sfxEnabled ? (
                  <Volume2 className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                )}
              </span>
            </button>

            <button
              id="closeMenuDrawerBtn"
              type="button"
              onClick={triggerClose}
              aria-label="Tutup menu"
              className="p5-icon-btn inline-flex h-10 w-10 items-center justify-center"
            >
              <span className="p5-unskew flex items-center justify-center">
                <X className="h-5 w-5 stroke-[2.8]" aria-hidden="true" />
              </span>
            </button>
          </div>
        </header>

        {/* Main Two-Column Composition */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 px-5 py-2 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-10 lg:px-12 lg:py-4">
          {/* LEFT: Iconic Ransom-Note Command Stack + Cyan Wiggle Pointer + WA Links */}
          <div className="flex flex-col justify-center space-y-3.5 sm:space-y-5 lg:space-y-6">
            <nav aria-label="Perintah utama menu" className="space-y-2 sm:space-y-3 pl-3 sm:pl-5">
              {mainCommands.map((cmd, idx) => {
                const isActive = activeIndex === idx;
                const sharedClass =
                  'p5-cmd-row p5-stagger group block w-fit max-w-full cursor-pointer text-left py-1 px-2 focus-visible:outline-none';

                const inner = (
                  <>
                    {isActive && (
                      <span aria-hidden="true" className="p5-cyan-wedge" />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5">
                      {isActive && (
                        <svg
                          viewBox="0 0 20 20"
                          aria-hidden="true"
                          className="p5-cyan-arrow h-5 w-5 sm:h-6 sm:w-6 shrink-0 -ml-5 sm:-ml-6"
                        >
                          <polygon
                            points="2,2 19,10 2,18 6,10"
                            fill="#0ce6f5"
                            stroke="#070707"
                            strokeWidth="2"
                          />
                        </svg>
                      )}
                      <span className="flex flex-col">
                        <P5RansomText
                          text={cmd.label}
                          sizeClass="text-[30px] sm:text-[38px] lg:text-[42px]"
                          boxEvery={4}
                          maxBoxes={2}
                        />
                        <span
                          className={`mt-1 inline-block w-fit text-[11px] font-bold tracking-wide px-1.5 py-0.5 ${
                            isActive
                              ? 'bg-[#070707] text-[#15eefc]'
                              : 'bg-[#070707]/80 text-white'
                          }`}
                        >
                          {cmd.sub}
                        </span>
                      </span>
                    </span>
                  </>
                );

                if (cmd.kind === 'link') {
                  return (
                    <a
                      key={cmd.id}
                      id={cmd.id}
                      href={cmd.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-active={isActive}
                      style={staggerStyle(40 + idx * 55)}
                      onMouseEnter={() => {
                        if (activeIndex !== idx) {
                          setActiveIndex(idx);
                          playP5Sfx('hover', sfxEnabled);
                        }
                      }}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => {
                        playP5Sfx('select', sfxEnabled);
                        onRegistrationClick();
                      }}
                      className={sharedClass}
                    >
                      {inner}
                    </a>
                  );
                }

                return (
                  <button
                    key={cmd.id}
                    id={cmd.id}
                    type="button"
                    data-active={isActive}
                    style={staggerStyle(40 + idx * 55)}
                    aria-label={
                      cmd.id === 'drawerThemeToggleBtn'
                        ? theme === 'dark'
                          ? 'Beralih ke Tema Gading (terang)'
                          : 'Beralih ke Tema Arang (gelap)'
                        : undefined
                    }
                    onMouseEnter={() => {
                      if (activeIndex !== idx) {
                        setActiveIndex(idx);
                        playP5Sfx('hover', sfxEnabled);
                      }
                    }}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => {
                      playP5Sfx('select', sfxEnabled);
                      cmd.onClick();
                    }}
                    className={sharedClass}
                  >
                    {inner}
                  </button>
                );
              })}
            </nav>

            {/* Download avatar logo note */}
            <div className="p5-stagger pl-3 sm:pl-5" style={staggerStyle(270)}>
              <p className="inline-block bg-[#070707]/85 px-2.5 py-1 text-[11px] font-medium text-white border border-white/25">
                Setelah isi form, ganti foto profil in-game dengan{' '}
                <a
                  href="/assets/pdip_logo_transparent.png"
                  download="logo-pdip-transparan.png"
                  className="font-bold text-[#15eefc] underline underline-offset-2 hover:text-white"
                >
                  logo burung PDI-P ↓
                </a>
              </p>
            </div>

            {/* Official WhatsApp Group Cutout Bars (exclusively in Masuk & Menu ≡) */}
            <div className="p5-stagger space-y-2.5 pl-3 sm:pl-5 max-w-md" style={staggerStyle(310)}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-white drop-shadow-[1px_1px_0_#070707]">
                <span>Perang: {COMMUNITY_CONTACTS.warOrder}</span>
                <span aria-hidden="true">·</span>
                <span>Tanya: {COMMUNITY_CONTACTS.questions}</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={PARTY_WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => playP5Sfx('hover', sfxEnabled)}
                  onClick={() => playP5Sfx('select', sfxEnabled)}
                  className="p5-wa-cutout-party flex min-h-[44px] items-center justify-between gap-2 px-3.5 py-2"
                >
                  <span className="p5-unskew p5-display text-[16px] font-extrabold italic uppercase leading-none whitespace-nowrap">
                    Grup WA Partai
                  </span>
                  <ExternalLink className="p5-unskew h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => playP5Sfx('hover', sfxEnabled)}
                  onClick={() => playP5Sfx('select', sfxEnabled)}
                  className="p5-wa-cutout-community flex min-h-[44px] items-center justify-between gap-2 px-3.5 py-2"
                >
                  <span className="p5-unskew p5-display text-[16px] font-extrabold italic uppercase leading-none whitespace-nowrap">
                    Grup WA Komunitas
                  </span>
                  <ExternalLink className="p5-unskew h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT: Swirling Starburst Crest + Red Zig-Zag Ribbon of 6 Chapters */}
          <div className="relative flex flex-col items-center justify-center pt-1 pb-2 lg:py-0">
            {/* Background Persona 5 Starburst + prominently visible PDI-P Crest Stamp */}
            <div className="pointer-events-none hidden lg:flex absolute -top-24 right-2 h-[310px] w-[310px] items-center justify-center opacity-95">
              <div className="p5-starburst-spin absolute inset-0">
                <P5StarburstBackdrop />
              </div>
            </div>
            <div className="pointer-events-none hidden lg:flex relative z-20 self-end -mb-5 mr-4 rotate-6 bg-white p-2 border-[4px] border-[#070707] shadow-[6px_6px_0_#e60c1f,10px_10px_0_#070707]">
              <PdipLogo sizeClass="h-14 w-14" />
            </div>

            {/* Staggered Zig-Zag Chapter Ribbon */}
            <div className="relative z-10 w-full max-w-[380px] p5-stagger" style={staggerStyle(180)}>
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="p5-skew inline-block border-2 border-white bg-[#070707] px-2.5 py-0.5 shadow-[3px_3px_0_#070707]">
                  <span className="p5-unskew p5-ransom-font block text-sm uppercase tracking-wider text-white">
                    BAB PANDUAN
                  </span>
                </span>
                <span className="font-mono text-[11px] font-bold bg-[#070707] text-[#15eefc] px-2 py-0.5 border border-white/40">
                  01–06
                </span>
              </div>

              <div className="relative px-2 py-2.5">
                <P5ZigZagRibbon />
                <nav
                  aria-label="Pindah bab panduan"
                  className="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-1 sm:gap-2.5"
                >
                  {TABS.map((tab, idx) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onMouseEnter={() => playP5Sfx('hover', sfxEnabled)}
                        onClick={() => handleSelectChapter(tab.id)}
                        style={{ transform: `rotate(${CHAPTER_TILTS[idx]})` }}
                        className={`${
                          isActive ? 'p5-ribbon-tile-active' : 'p5-ribbon-tile'
                        } ${CHAPTER_OFFSETS_DESKTOP[idx]} flex min-h-[42px] w-full sm:w-[82%] sm:mx-auto items-center justify-between gap-2 px-3 py-1.5 text-left`}
                      >
                        <span className="p5-display text-[15px] sm:text-[17px] font-extrabold italic uppercase leading-none whitespace-nowrap">
                          <span className="sm:hidden">{CHAPTER_MOBILE_SHORT[tab.id]}</span>
                          <span className="hidden sm:inline">{tab.label}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums px-1.5 py-0.5 bg-[#e60c1f] text-white">
                          {tab.index}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet bottom keyboard hint (desktop only) */}
        <footer className="relative z-20 hidden lg:flex items-center justify-between px-12 pb-4 text-[11px] font-bold text-white/95">
          <div className="flex items-center gap-4 drop-shadow-[1px_1px_0_#070707]">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-[#070707] border border-white/70 px-1.5 py-0.5 font-mono text-[10px] text-[#15eefc]">
                ↑↓
              </kbd>
              <span>Pilih</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-[#070707] border border-white/70 px-1.5 py-0.5 font-mono text-[10px] text-[#15eefc]">
                Enter
              </kbd>
              <span>Buka</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-[#070707] border border-white/70 px-1.5 py-0.5 font-mono text-[10px] text-[#15eefc]">
                Esc
              </kbd>
              <span>Tutup</span>
            </span>
          </div>
          <span className="p5-display italic uppercase tracking-wider text-xs px-2 py-0.5 bg-[#070707] text-white border border-white/70 shadow-[2px_2px_0_#e60c1f]">
            Vox Populi, Vox Dei
          </span>
        </footer>
      </div>
    </div>
  );
}

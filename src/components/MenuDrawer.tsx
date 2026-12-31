import { useEffect } from 'react';
import {
  ClipboardList,
  Compass,
  ExternalLink,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import {
  COMMUNITY_CONTACTS,
  MEMBER_REGISTRATION_FORM_URL,
  PARTY_WHATSAPP_GROUP_URL,
  WHATSAPP_GROUP_URL,
} from '../data/guideData';
import { PdipLogo } from './PdipLogo';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onReplayTour: () => void;
  onReplayIntro: () => void;
  onRegistrationClick: () => void;
}

/**
 * Editorial slide-over drawer triggered by the header hamburger button (≡).
 * Houses Tema Gading/Arang toggle, tour replay, intro replay, and member registration form.
 */
export function MenuDrawer({
  open,
  onClose,
  theme,
  onToggleTheme,
  onReplayTour,
  onReplayIntro,
  onRegistrationClick,
}: MenuDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="mainMenuDrawerRoot"
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Menu pengaturan dan pendataan member PDI-P"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-black/62"
      />

      <aside
        id="mainMenuDrawer"
        className="relative z-[70] flex h-full w-full max-w-[320px] flex-col border-l border-hairline-strong bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <PdipLogo sizeClass="h-8 w-8" />
            <div className="min-w-0">
              <p className="font-serif text-base font-semibold text-ink truncate leading-tight">
                Menu &amp; Pengaturan
              </p>
              <p className="text-xs text-ink-muted truncate">
                Partai Demokrasi Indonesia-Pusat
              </p>
            </div>
          </div>
          <button
            id="closeMenuDrawerBtn"
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-hairline text-ink-secondary hover:text-ink transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          <section className="space-y-2.5">
            <h2 className="text-xs font-semibold text-brand-ink">
              Pendataan Member Baru
            </h2>
            <p className="text-xs text-ink-secondary leading-[1.6]">
              Isi formulir resmi supaya terdata sebagai kader PDI-P dan mudah dibantu pengurus.
            </p>
            <a
              id="drawerFormLink"
              href={MEMBER_REGISTRATION_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onRegistrationClick}
              className="flex w-full items-center justify-between gap-2 rounded bg-brand px-3.5 py-2.5 text-xs font-semibold text-brand-solid-fg hover:bg-brand-hover transition-colors min-h-[42px]"
            >
              <span className="inline-flex items-center gap-2">
                <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
                Isi Form Pendataan
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
            </a>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              Setelah mengisi data, ganti foto profil in-game dengan{' '}
              <a
                href="/assets/pdip_logo_transparent.png"
                download="logo-pdip-transparan.png"
                className="text-accent font-medium hover:underline"
              >
                logo burung PDI-P ↓
              </a>
              .
            </p>
          </section>

          <section className="border-t border-hairline pt-5">
            <h2 className="text-xs font-semibold text-ink-muted mb-2">
              Tampilan &amp; Fitur
            </h2>

            <div className="divide-y divide-hairline border-y border-hairline">
              <button
                id="drawerThemeToggleBtn"
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  theme === 'dark'
                    ? 'Beralih ke Tema Gading (terang)'
                    : 'Beralih ke Tema Arang (gelap)'
                }
                className="flex w-full items-center gap-3 py-3 text-left text-xs text-ink hover:text-brand-ink transition-colors min-h-[48px]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                )}
                <span>
                  <span className="block font-semibold">
                    {theme === 'dark' ? 'Beralih ke Tema Gading' : 'Beralih ke Tema Arang'}
                  </span>
                  <span className="block text-xs text-ink-muted">
                    Aktif: {theme === 'dark' ? 'Mode Arang (Gelap)' : 'Mode Gading (Terang)'}
                  </span>
                </span>
              </button>

              <button
                id="drawerReplayTourBtn"
                type="button"
                onClick={onReplayTour}
                className="flex w-full items-center gap-3 py-3 text-left text-xs text-ink hover:text-brand-ink transition-colors min-h-[48px]"
              >
                <Compass className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Ulangi Tutorial Website</span>
                  <span className="block text-xs text-ink-muted">
                    Panduan interaktif fitur &amp; pendataan
                  </span>
                </span>
              </button>

              <button
                id="drawerReplayIntroBtn"
                type="button"
                onClick={onReplayIntro}
                className="flex w-full items-center gap-3 py-3 text-left text-xs text-ink hover:text-brand-ink transition-colors min-h-[48px]"
              >
                <Play className="h-4 w-4 shrink-0 text-brand-ink fill-current" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Putar Ulang Intro PDI-P</span>
                  <span className="block text-xs text-ink-muted">
                    Animasi logo beserta audio sinematik
                  </span>
                </span>
              </button>
            </div>
          </section>

          <section className="space-y-2 border-t border-hairline pt-5 text-xs text-ink-secondary">
            <h2 className="text-xs font-semibold text-ink">
              Komunitas Resmi
            </h2>
            <p>
              Order perang:{' '}
              <span className="font-medium text-ink">{COMMUNITY_CONTACTS.warOrder}</span>
            </p>
            <p>
              Tanya jawab:{' '}
              <span className="font-medium text-ink">{COMMUNITY_CONTACTS.questions}</span>
            </p>
            <div className="pt-2 space-y-2">
              <a
                href={PARTY_WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-between gap-2 rounded border border-brand/55 px-3.5 py-2.5 text-xs font-semibold text-brand-ink hover:bg-brand-soft transition-colors min-h-[42px]"
              >
                <span>Grup WA Partai PDI-P</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-between gap-2 rounded border border-positive/50 px-3.5 py-2.5 text-xs font-semibold text-positive-ink hover:bg-positive-soft transition-colors min-h-[42px]"
              >
                <span>Grup WA Komunitas</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}

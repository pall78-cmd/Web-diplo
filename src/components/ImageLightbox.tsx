import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { GuideImageAsset } from '../data/guideMedia';

interface ImageLightboxProps {
  asset: GuideImageAsset | null;
  onClose: () => void;
}

export function ImageLightbox({ asset, onClose }: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (asset && !dialog.open) {
      dialog.showModal();
    } else if (!asset && dialog.open) {
      dialog.close();
    }
  }, [asset]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={asset ? asset.caption : 'Pratinjau gambar'}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto w-[min(94vw,1080px)] max-h-[90vh] rounded-none border-[3px] border-hairline-strong bg-surface p-0 text-ink shadow-[10px_10px_0_var(--brand)]"
    >
      {asset && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b-2 border-brand bg-ink px-5 py-3 text-canvas">
            <p className="p5-display text-sm font-bold italic uppercase tracking-wide truncate">
              {asset.caption}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau gambar"
              className="p5-icon-btn inline-flex h-8 w-8 shrink-0 items-center justify-center"
            >
              <span className="p5-unskew flex items-center justify-center">
                <X className="h-4 w-4 stroke-[2.8]" aria-hidden="true" />
              </span>
            </button>
          </div>
          <div className="bg-surface-inset flex items-center justify-center overflow-auto p-3 sm:p-4">
            <img
              src={asset.src}
              alt={asset.alt}
              referrerPolicy="no-referrer"
              className="max-h-[72vh] w-auto border-2 border-hairline-strong object-contain"
            />
          </div>
          <div className="border-t-2 border-hairline-strong px-5 py-2.5 text-[11px] font-medium text-ink-muted">
            {asset.creditNote} · Tekan Esc atau klik luar area untuk menutup
          </div>
        </div>
      )}
    </dialog>
  );
}

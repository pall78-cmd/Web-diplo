import { useState } from 'react';
import { Maximize2, ImageOff } from 'lucide-react';
import type { GuideImageAsset } from '../data/guideMedia';

interface ZoomableFigureProps {
  asset: GuideImageAsset;
  onZoom: (asset: GuideImageAsset) => void;
  aspectClass?: string;
  showCaption?: boolean;
  className?: string;
  fit?: 'cover' | 'contain';
  loading?: 'eager' | 'lazy';
}

export function ZoomableFigure({
  asset,
  onZoom,
  aspectClass = 'aspect-[16/9]',
  showCaption = true,
  className = '',
  fit = 'cover',
  loading = 'lazy',
}: ZoomableFigureProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <button
        type="button"
        onClick={() => onZoom(asset)}
        aria-label={`Perbesar gambar: ${asset.caption}`}
        className={`p5-tap group relative block w-full overflow-hidden border-2 border-hairline-strong bg-surface-inset shadow-[5px_5px_0_var(--p5-global-shadow)] hover:shadow-[6px_6px_0_var(--p5-global-cyan)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all img-zoom text-left ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={asset.src}
            alt={asset.alt}
            referrerPolicy="no-referrer"
            loading={loading}
            decoding="async"
            onError={() => setFailed(true)}
            className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
              fit === 'contain' ? 'object-contain' : 'object-cover'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-elevated p-6 text-center text-ink-muted">
            <ImageOff className="h-6 w-6 text-brand/70" aria-hidden="true" />
            <span className="text-xs leading-relaxed max-w-xs">{asset.caption}</span>
          </div>
        )}
        <span
          className="pointer-events-none absolute bottom-3 right-3 p5-skew inline-flex items-center gap-1.5 border-2 border-white bg-[#070707] px-2.5 py-1 p5-display text-[11px] font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0_#e60c1f] transition-all group-hover:bg-[#e60c1f] group-hover:shadow-[4px_4px_0_#15eefc]"
          aria-hidden="true"
        >
          <span className="p5-unskew inline-flex items-center gap-1">
            <Maximize2 className="h-3 w-3 text-[#15eefc] group-hover:text-white" />
            Perbesar
          </span>
        </span>
      </button>
      {showCaption && (
        <figcaption className="mt-2.5 px-0.5 text-xs italic text-ink-muted leading-relaxed">
          {asset.caption}
        </figcaption>
      )}
    </figure>
  );
}

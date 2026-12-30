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
        className={`group relative block w-full overflow-hidden rounded border border-hairline bg-surface-inset img-zoom text-left ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={asset.src}
            alt={asset.alt}
            referrerPolicy="no-referrer"
            loading={loading}
            decoding="async"
            onError={() => setFailed(true)}
            className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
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
          className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-[#161212]/88 px-2.5 py-1 text-[11px] font-medium text-[#f3ede5] border border-white/15 opacity-90 transition-opacity duration-150 group-hover:opacity-100"
          aria-hidden="true"
        >
          <Maximize2 className="h-3 w-3" />
          Perbesar
        </span>
      </button>
      {showCaption && (
        <figcaption className="mt-2 px-0.5 text-xs font-serif italic text-ink-muted leading-relaxed">
          {asset.caption}
        </figcaption>
      )}
    </figure>
  );
}

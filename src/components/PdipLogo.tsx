import { GUIDE_IMAGES } from '../data/guideMedia';

interface PdipLogoProps {
  sizeClass?: string;
  ringClass?: string;
  alt?: string;
}

/**
 * Cleanly crops out the top/bottom letterbox bars baked into the source JPEG
 * by zooming inside an ivory medal mask.
 */
export function PdipLogo({
  sizeClass = 'h-9 w-9',
  ringClass = 'border border-hairline',
  alt = 'Logo Partai Demokrasi Indonesia-Pusat (PDI-P)',
}: PdipLogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${sizeClass} ${ringClass}`}
    >
      <img
        src={GUIDE_IMAGES.pdipLogo.src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover scale-[1.28] select-none"
      />
    </span>
  );
}

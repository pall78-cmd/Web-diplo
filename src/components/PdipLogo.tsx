import { GUIDE_IMAGES } from '../data/guideMedia';

interface PdipLogoProps {
  sizeClass?: string;
  className?: string;
  alt?: string;
  /** Retained as optional prop for backwards compatibility; ignored on transparent PNG. */
  ringClass?: string;
}

/**
 * Pure transparent PNG emblem of Partai Demokrasi Indonesia-Pusat (PDI-P) —
 * no white background box, no border ring, razor sharp on both dark & light themes.
 */
export function PdipLogo({
  sizeClass = 'h-9 w-9',
  className = '',
  alt = 'Logo Partai Demokrasi Indonesia-Pusat (PDI-P)',
}: PdipLogoProps) {
  return (
    <img
      src={GUIDE_IMAGES.pdipLogo.src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`inline-block shrink-0 object-contain select-none ${sizeClass} ${className}`}
    />
  );
}

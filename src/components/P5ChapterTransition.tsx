import { useEffect, useState } from 'react';

interface P5ChapterTransitionProps {
  /** Monotonically incremented token whenever user switches chapter */
  triggerToken: number;
  /** Direction of the chapter switch */
  direction: 'next' | 'prev';
  /** Whether decorative Persona 5 transitions are enabled */
  enabled?: boolean;
}

/**
 * Multi-layer diagonal stripe transition inspired by ffaneto/persona5-website-theme
 * and Persona 5 Royal's high-contrast slash wipes.
 */
export function P5ChapterTransition({
  triggerToken,
  direction,
  enabled = true,
}: P5ChapterTransitionProps) {
  const [activeKey, setActiveKey] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled || triggerToken <= 0) {
      setActiveKey(null);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    setActiveKey(triggerToken);
    const t = window.setTimeout(() => {
      setActiveKey((prev) => (prev === triggerToken ? null : prev));
    }, 390);
    return () => window.clearTimeout(t);
  }, [triggerToken, enabled]);

  if (!enabled || activeKey === null) return null;

  return (
    <div
      key={activeKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[150] overflow-hidden"
    >
      <div
        className={`p5-chapter-wipe ${
          direction === 'prev' ? 'p5-chapter-wipe-prev' : 'p5-chapter-wipe-next'
        }`}
      />
      <div
        className={`p5-chapter-wipe-cyan ${
          direction === 'prev' ? 'p5-chapter-wipe-prev' : 'p5-chapter-wipe-next'
        }`}
      />
    </div>
  );
}

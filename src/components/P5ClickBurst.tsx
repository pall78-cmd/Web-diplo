import { useEffect, useRef, useState } from 'react';

interface BurstItem {
  id: number;
  x: number;
  y: number;
  rot: number;
}

const MAX_BURSTS = 6;
const BURST_TTL_MS = 380;

interface P5ClickBurstProps {
  enabled?: boolean;
}

/**
 * Global lightweight Persona 5 comic star-slash click burst overlay.
 * Fires on interactive clicks/taps everywhere EXCEPT during the intro video playback phase
 * or when animations are turned off.
 */
export function P5ClickBurst({ enabled = true }: P5ClickBurstProps) {
  const [bursts, setBursts] = useState<BurstItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!enabled) {
      setBursts([]);
      for (const t of timersRef.current) {
        window.clearTimeout(t);
      }
      timersRef.current = [];
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;

      // Never overlay sparks during video intro playback/waiting
      const loading = document.getElementById('pdipLoadingScreen');
      if (loading) {
        const phase = loading.getAttribute('data-phase');
        if (phase === 'waiting' || phase === 'playing') return;
      }

      const id = nextIdRef.current++;
      const rot = ((id * 37) % 90) - 45;
      const item: BurstItem = {
        id,
        x: Math.round(e.clientX),
        y: Math.round(e.clientY),
        rot,
      };

      setBursts((prev) => [...prev.slice(-(MAX_BURSTS - 1)), item]);

      const t = window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, BURST_TTL_MS);
      timersRef.current.push(t);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      for (const t of timersRef.current) {
        window.clearTimeout(t);
      }
      timersRef.current = [];
    };
  }, [enabled]);

  if (!enabled || bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[220] overflow-hidden"
    >
      {bursts.map((b) => (
        <div
          key={b.id}
          className="p5-click-burst"
          style={{
            left: `${b.x}px`,
            top: `${b.y}px`,
          }}
        >
          <span
            className="p5-click-ring"
            style={{ transform: `translate(-50%, -50%) rotate(${b.rot}deg)` }}
          />
          <span
            className="p5-click-slash"
            style={{ transform: `translate(-50%, -50%) rotate(${b.rot - 26}deg)` }}
          />
          <svg
            viewBox="0 0 64 64"
            className="p5-click-star"
            style={{ transform: `translate(-50%, -50%) rotate(${b.rot}deg)` }}
          >
            <polygon
              points="32,2 39,22 61,18 44,33 58,52 37,43 32,62 27,43 6,52 20,33 3,18 25,22"
              fill="#e60c1f"
              stroke="#070707"
              strokeWidth="3.5"
              strokeLinejoin="miter"
            />
            <polygon
              points="32,12 36,25 50,23 39,33 47,45 35,39 32,51 29,39 17,45 25,33 14,23 28,25"
              fill="#15eefc"
            />
            <circle cx="32" cy="32" r="4.5" fill="#ffffff" />
          </svg>
        </div>
      ))}
    </div>
  );
}

import { useCallback, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react';
import { TABS, type TabId } from '../data/guideData';
import {
  computeSwipePreview,
  evaluateChapterSwipe,
  getAdjacentTabId,
  isSwipeEdgeBlocked,
  SWIPE_MAX_VERTICAL_PX,
  type SwipeDirection,
  type SwipePreviewState,
} from '../utils/guideLogic';

const TAB_ORDER: readonly TabId[] = TABS.map((t) => t.id);

const INTERACTIVE_TARGET_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[role="button"]',
  '[role="tab"]',
  '[role="slider"]',
  '[role="checkbox"]',
  '[contenteditable="true"]',
  '[data-no-swipe]',
].join(',');

interface GestureTrack {
  startX: number;
  startY: number;
  startTime: number;
  lockedVertical: boolean;
  cancelled: boolean;
}

function isInsideInteractiveOrHScroll(
  target: EventTarget | null,
  boundary: HTMLElement | null
): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(INTERACTIVE_TARGET_SELECTOR)) return true;

  let current: Element | null = target;
  while (current && current !== boundary) {
    if (current instanceof HTMLElement) {
      if (current.scrollWidth > current.clientWidth + 2) {
        const overflowX = window.getComputedStyle(current).overflowX;
        if (overflowX === 'auto' || overflowX === 'scroll') {
          return true;
        }
      }
    }
    current = current.parentElement;
  }
  return false;
}

export interface ChapterSwipePreview {
  direction: SwipeDirection;
  targetTab: TabId;
  progress: number;
  offsetX: number;
}

interface UseChapterSwipeOptions {
  activeTab: TabId;
  disabled: boolean;
  onSwipeNavigate: (tab: TabId, direction: SwipeDirection) => void;
}

export function useChapterSwipe({
  activeTab,
  disabled,
  onSwipeNavigate,
}: UseChapterSwipeOptions) {
  const trackRef = useRef<GestureTrack | null>(null);
  const [preview, setPreview] = useState<ChapterSwipePreview | null>(null);

  const clearSwipe = useCallback(() => {
    trackRef.current = null;
    setPreview((prev) => (prev === null ? prev : null));
  }, []);

  const onTouchStart = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      if (disabled) {
        clearSwipe();
        return;
      }
      if (event.touches.length !== 1) {
        clearSwipe();
        return;
      }
      const touch = event.touches[0];
      if (isSwipeEdgeBlocked(touch.clientX, window.innerWidth)) {
        trackRef.current = null;
        return;
      }
      if (isInsideInteractiveOrHScroll(event.target, event.currentTarget)) {
        trackRef.current = null;
        return;
      }
      const selectedText = window.getSelection?.()?.toString() ?? '';
      if (selectedText.trim().length > 0) {
        trackRef.current = null;
        return;
      }

      trackRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: Date.now(),
        lockedVertical: false,
        cancelled: false,
      };
    },
    [disabled, clearSwipe]
  );

  const onTouchMove = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      const track = trackRef.current;
      if (!track || track.cancelled || track.lockedVertical) return;

      if (disabled || event.touches.length !== 1) {
        track.cancelled = true;
        setPreview((prev) => (prev === null ? prev : null));
        return;
      }

      const touch = event.touches[0];
      const dx = touch.clientX - track.startX;
      const dy = touch.clientY - track.startY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      // Lock out chapter swiping once user clearly begins vertical scrolling
      if (absDy > SWIPE_MAX_VERTICAL_PX || (absDy > 14 && absDx < absDy * 1.4)) {
        track.lockedVertical = true;
        setPreview((prev) => (prev === null ? prev : null));
        return;
      }

      const direction: SwipeDirection = dx < 0 ? 'next' : 'prev';
      const targetTab = getAdjacentTabId(TAB_ORDER, activeTab, direction);
      const state: SwipePreviewState | null = computeSwipePreview(
        dx,
        dy,
        targetTab !== null
      );

      if (!state || !targetTab) {
        setPreview((prev) => (prev === null ? prev : null));
        return;
      }

      setPreview({
        direction: state.direction,
        targetTab,
        progress: state.progress,
        offsetX: state.offsetX,
      });
    },
    [activeTab, disabled]
  );

  const onTouchEnd = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      const track = trackRef.current;
      trackRef.current = null;
      setPreview((prev) => (prev === null ? prev : null));

      if (!track || track.cancelled || track.lockedVertical || disabled) return;
      const touch = event.changedTouches[0];
      if (!touch) return;

      const direction = evaluateChapterSwipe({
        startX: track.startX,
        startY: track.startY,
        endX: touch.clientX,
        endY: touch.clientY,
        durationMs: Date.now() - track.startTime,
        viewportWidth: window.innerWidth,
        multiTouch: event.touches.length > 0,
      });
      if (!direction) return;

      const nextTab = getAdjacentTabId(TAB_ORDER, activeTab, direction);
      if (nextTab) {
        onSwipeNavigate(nextTab, direction);
      }
    },
    [activeTab, disabled, onSwipeNavigate]
  );

  const onTouchCancel = useCallback(() => {
    clearSwipe();
  }, [clearSwipe]);

  return {
    preview,
    swipeHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
  };
}

import { useCallback, useEffect, useRef } from "react";

const BACK_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);

/**
 * Lets the page scroll only downwards. Upward wheel, touch and keyboard
 * scrolling is blocked, and any other way back up (scrollbar drag, etc.)
 * is snapped back to the furthest point reached.
 * Returns a function that unlocks and jumps back to the top.
 */
export const useOneWayScroll = () => {
  const maxY = useRef(0);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    maxY.current = 0;

    const onScroll = () => {
      const y = window.scrollY;
      if (y > maxY.current) maxY.current = y;
      else if (y < maxY.current - 1) window.scrollTo(0, maxY.current);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) e.preventDefault();
    };

    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchY;
      // Finger moving down = content moving up = scrolling back.
      if (y > touchY && e.cancelable) e.preventDefault();
      touchY = y;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (BACK_KEYS.has(e.key) || (e.key === " " && e.shiftKey)) {
        e.preventDefault();
      }
    };

    const onResize = () => {
      const limit =
        document.documentElement.scrollHeight - window.innerHeight;
      maxY.current = Math.min(maxY.current, Math.max(0, limit));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return useCallback(() => {
    maxY.current = 0;
    window.scrollTo(0, 0);
  }, []);
};

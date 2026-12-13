import { useEffect, useRef, useState } from 'react';

function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export default function useMobileChatViewport(onKeyboardOpen) {
  const [viewportStyle, setViewportStyle] = useState(undefined);
  const isKeyboardOpenRef = useRef(false);
  const settleTimersRef = useRef([]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const clearSettleTimers = () => {
      settleTimersRef.current.forEach((id) => window.clearTimeout(id));
      settleTimersRef.current = [];
    };

    const syncViewport = () => {
      if (!isMobileViewport()) {
        isKeyboardOpenRef.current = false;
        clearSettleTimers();
        setViewportStyle(undefined);
        return;
      }

      const vv = window.visualViewport;
      if (!vv) {
        setViewportStyle({ height: '100dvh' });
        return;
      }

      const nextHeight = Math.round(vv.height);
      const isKeyboardOpen = window.innerHeight - vv.height > 120;
      isKeyboardOpenRef.current = isKeyboardOpen;

      if (vv.offsetTop > 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }

      setViewportStyle((prev) => {
        const heightStr = `${nextHeight}px`;
        if (prev && prev.height === heightStr) {
          return prev;
        }
        return { height: heightStr };
      });

      if (isKeyboardOpen) {
        clearSettleTimers();
        [150, 380].forEach((delay) => {
          const id = window.setTimeout(() => {
            if ((window.visualViewport?.offsetTop ?? 0) > 0 || window.scrollY !== 0) {
              window.scrollTo(0, 0);
            }
            onKeyboardOpen?.();
          }, delay);
          settleTimersRef.current.push(id);
        });
      } else {
        clearSettleTimers();
      }
    };

    syncViewport();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);

    return () => {
      clearSettleTimers();
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, [onKeyboardOpen]);

  useEffect(() => {
    if (!viewportStyle) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      if (isKeyboardOpenRef.current) {
        onKeyboardOpen?.();
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [viewportStyle, onKeyboardOpen]);

  return viewportStyle;
}

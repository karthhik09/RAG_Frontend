import { useCallback, useEffect, useRef, useState } from 'react';

function isMobileAuthViewport() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(max-width: 767px)').matches ||
    (window.matchMedia('(pointer: coarse)').matches && window.innerHeight <= 760)
  );
}

function getMobileKeyboardPadding() {
  const vv = window.visualViewport;
  const keyboardOverlap = vv ? Math.max(0, window.innerHeight - vv.height) : 0;
  return Math.max(keyboardOverlap + 240, Math.round(window.innerHeight * 0.55));
}

function getInputScrollTarget(input, minDelta = 12) {
  if (!input || !isMobileAuthViewport()) return null;

  const vv = window.visualViewport;
  const vvHeight = vv ? vv.height : window.innerHeight;
  const vvOffsetTop = vv ? vv.offsetTop : 0;
  const rect = input.getBoundingClientRect();
  const visualCenter = (rect.top + rect.bottom) / 2 - vvOffsetTop;

  const safeTop = 80;
  const safeBottom = 150;
  const usableHeight = Math.max(80, vvHeight - safeTop - safeBottom);
  const targetCenter = vvHeight < 280
    ? Math.max(44, vvHeight * 0.38)
    : safeTop + Math.min(usableHeight * 0.32, 84);

  const delta = visualCenter - targetCenter;
  if (Math.abs(delta) <= minDelta) return null;

  return Math.max(0, window.scrollY + delta);
}

export default function useAuthFormNavigation() {
  const formRef = useRef(null);
  const activeInputRef = useRef(null);
  const blurTimerRef = useRef(null);
  const scrollTimersRef = useRef([]);
  const animFrameRef = useRef(null);
  const [mobileBottomSpace, setMobileBottomSpace] = useState(0);
  const [shouldAutoFocus] = useState(() => !isMobileAuthViewport());

  const cancelScrollAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const clearTimers = useCallback(() => {
    scrollTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    scrollTimersRef.current = [];
    cancelScrollAnimation();
  }, [cancelScrollAnimation]);

  const animateScrollToInput = useCallback((input, minDelta = 12) => {
    const targetY = getInputScrollTarget(input, minDelta);
    if (targetY === null) return;

    cancelScrollAnimation();

    const startY = window.scrollY;
    const distance = targetY - startY;
    if (Math.abs(distance) <= minDelta) return;

    const duration = 320;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        animFrameRef.current = window.requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = window.requestAnimationFrame(step);
  }, [cancelScrollAnimation]);

  const scheduleInputScroll = useCallback((input, isKeyboardAlreadyOpen) => {
    clearTimers();

    if (isKeyboardAlreadyOpen) {
      const primaryTimer = window.setTimeout(() => {
        animateScrollToInput(input, 12);
      }, 80);
      const settleTimer = window.setTimeout(() => {
        animateScrollToInput(input, 24);
      }, 440);
      scrollTimersRef.current.push(primaryTimer, settleTimer);
      return;
    }

    const primaryTimer = window.setTimeout(() => {
      animateScrollToInput(input, 12);
    }, 280);
    const settleTimer = window.setTimeout(() => {
      animateScrollToInput(input, 24);
    }, 640);
    scrollTimersRef.current.push(primaryTimer, settleTimer);
  }, [animateScrollToInput, clearTimers]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;

    const handleViewportResize = () => {
      if (!isMobileAuthViewport()) {
        setMobileBottomSpace(0);
        return;
      }

      const activeEl = document.activeElement;
      if (!(activeEl instanceof HTMLInputElement) || !formRef.current?.contains(activeEl)) {
        return;
      }

      activeInputRef.current = activeEl;
      setMobileBottomSpace(getMobileKeyboardPadding());
    };

    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  useEffect(() => {
    const handleTouchStart = () => cancelScrollAnimation();
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    return () => window.removeEventListener('touchstart', handleTouchStart);
  }, [cancelScrollAnimation]);

  useEffect(() => () => {
    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
    }
    clearTimers();
  }, [clearTimers]);

  const handleFocusCapture = useCallback((event) => {
    if (!isMobileAuthViewport()) return;
    if (!(event.target instanceof HTMLInputElement)) return;

    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }

    const isKeyboardAlreadyOpen = activeInputRef.current !== null;
    activeInputRef.current = event.target;
    setMobileBottomSpace(getMobileKeyboardPadding());
    scheduleInputScroll(event.target, isKeyboardAlreadyOpen);
  }, [scheduleInputScroll]);

  const handleBlurCapture = useCallback(() => {
    if (!isMobileAuthViewport()) return;

    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
    }

    blurTimerRef.current = window.setTimeout(() => {
      const activeEl = document.activeElement;
      if (!formRef.current?.contains(activeEl)) {
        activeInputRef.current = null;
        clearTimers();
        setMobileBottomSpace(0);
      }
    }, 150);
  }, [clearTimers]);

  const handleKeyDown = useCallback((event) => {
    if (event.key !== 'Enter' && event.keyCode !== 13) return;
    if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;

    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !formRef.current) return;

    const fields = Array.from(
      formRef.current.querySelectorAll('input:not([type="hidden"]):not(:disabled)')
    );
    const currentIndex = fields.indexOf(target);
    if (currentIndex === -1) return;

    event.preventDefault();

    if (currentIndex < fields.length - 1) {
      const nextField = fields[currentIndex + 1];
      nextField.focus({ preventScroll: isMobileAuthViewport() });
      return;
    }

    const submitButton = formRef.current.querySelector('button[type="submit"]');
    submitButton?.click();
  }, []);

  return {
    formRef,
    shouldAutoFocus,
    containerStyle: mobileBottomSpace > 0 ? { paddingBottom: `${mobileBottomSpace}px` } : undefined,
    formProps: {
      onKeyDown: handleKeyDown,
      onFocusCapture: handleFocusCapture,
      onBlurCapture: handleBlurCapture,
    },
  };
}

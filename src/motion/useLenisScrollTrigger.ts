import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { ensureGsapRegistered, gsap, ScrollTrigger } from './gsapConfig';

interface UseLenisScrollTriggerOptions {
  readonly reducedMotion: boolean;
  readonly modalOpen: boolean;
}

export function useLenisScrollTrigger({
  reducedMotion,
  modalOpen,
}: UseLenisScrollTriggerOptions) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    ensureGsapRegistered();

    if (reducedMotion) {
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
    };
  }, [reducedMotion]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (modalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [modalOpen]);

  const scrollToTarget = useCallback(
    (target: string | HTMLElement) => {
      const el =
        typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;

      if (reducedMotion || !lenisRef.current) {
        el.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
        return;
      }

      lenisRef.current.start();
      lenisRef.current.scrollTo(el, {
        offset: -16,
        duration: 1.05,
        force: true,
      });
    },
    [reducedMotion],
  );

  return { lenisRef, scrollToTarget };
}

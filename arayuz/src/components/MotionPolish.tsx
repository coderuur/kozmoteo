'use client';

import { useEffect } from 'react';
import gsap from 'gsap';

/**
 * Lightweight one-shot GSAP entrance choreography.
 * Runs once on mount and leaves zero continuous RAF/scroll/pointermove overhead.
 */
export const MotionPolish = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Sayfa yenilendiğinde her zaman ekranın en üstünden başla
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const revealEls = gsap.utils.toArray<HTMLElement>('[data-motion="reveal"]');
      if (revealEls.length > 0) {
        gsap.fromTo(
          revealEls,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    });

    return () => {
      ctx.revert();
    };
  }, []);

  return null;
};

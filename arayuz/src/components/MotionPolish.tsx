'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Checks whether a wheel/touch event target lives inside an independently
 * scrollable container (such as a modal dialog) so Lenis never hijacks modal scrolling.
 */
function isInsideScrollableContainer(node: HTMLElement | null): boolean {
  let el: HTMLElement | null = node;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute('data-lenis-prevent')) return true;
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * App-level Lenis smooth scrolling synchronized with GSAP ScrollTrigger,
 * plus restrained entrance and scroll-reveal choreography.
 */
export const MotionPolish = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // 1. Lenis smooth scroll synchronized with GSAP ticker & ScrollTrigger
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
      prevent: (node) =>
        document.documentElement.dataset.modalOpen === 'true' ||
        document.body.style.overflow === 'hidden' ||
        isInsideScrollableContainer(node as HTMLElement | null),
    });

    const syncModalScrollLock = () => {
      const locked =
        document.documentElement.dataset.modalOpen === 'true' ||
        document.body.style.overflow === 'hidden';
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    window.addEventListener('kozmo-modal-toggle', syncModalScrollLock);
    syncModalScrollLock();

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // 2. Initial hero & above-the-fold reveal + dynamic ScrollTrigger binding
    const animatedScrollEls = new WeakSet<HTMLElement>();
    let refreshTimer: number | null = null;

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

    const bindScrollReveals = () => {
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>('[data-motion="scroll-reveal"]')
      ).filter((el) => !animatedScrollEls.has(el));

      if (candidates.length === 0) return;

      candidates.forEach((el) => animatedScrollEls.add(el));

      ctx.add(() => {
        candidates.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      });

      ScrollTrigger.refresh();
    };

    bindScrollReveals();

    // Watch for view transitions (landing -> test -> results) to bind new scroll-reveal sections
    const observer = new MutationObserver(() => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        bindScrollReveals();
      }, 60);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      window.removeEventListener('kozmo-modal-toggle', syncModalScrollLock);
      observer.disconnect();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  return null;
};

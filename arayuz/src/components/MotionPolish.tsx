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

    // Mobil dokunmatik cihazlarda tarayıcının yerel donanım ivmeli kaydırmasını koru
    // (Android Chrome'da fixed alt çubuğun adres çubuğuyla birlikte zıplamasını/kaybolmasını önler)
    const isTouchMobile =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;

    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;
    let syncModalScrollLock: (() => void) | null = null;

    if (!isTouchMobile) {
      // 1. Masaüstünde Lenis smooth scroll + GSAP ScrollTrigger senkronizasyonu
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.35,
        prevent: (node) =>
          document.documentElement.dataset.modalOpen === 'true' ||
          document.body.style.overflow === 'hidden' ||
          isInsideScrollableContainer(node as HTMLElement | null),
      });

      syncModalScrollLock = () => {
        if (!lenis) return;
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

      onTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    }

    // 2. Initial hero & above-the-fold reveal + dynamic ScrollTrigger & Modal binding
    const animatedScrollEls = new WeakSet<HTMLElement>();
    const animatedModals = new WeakSet<HTMLElement>();
    let refreshTimer: number | null = null;

    const animateNewModals = (mutations: MutationRecord[]) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (animatedModals.has(node)) return;
          if (
            node.classList.contains('kozmo-mobile-nav') ||
            node.classList.contains('kozmo-mobile-sheet-backdrop') ||
            node.classList.contains('kozmo-pwa-install-wrap') ||
            node.classList.contains('kozmo-grain')
          ) {
            return;
          }
          const inlinePos = node.style?.position;
          const zVal = Number(node.style?.zIndex || 0);
          if (inlinePos === 'fixed' && zVal >= 900) {
            animatedModals.add(node);
            gsap.fromTo(
              node,
              { opacity: 0 },
              { opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity' }
            );
            const firstCard = node.firstElementChild;
            if (firstCard instanceof HTMLElement && node.style.inset === '0px') {
              gsap.fromTo(
                firstCard,
                { opacity: 0, y: 16, scale: 0.975 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.34,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                }
              );
            }
          }
        });
      }
    };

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

    // Watch for view transitions (landing -> test -> results) & newly opened modals
    const observer = new MutationObserver((mutations) => {
      animateNewModals(mutations);
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        bindScrollReveals();
      }, 60);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      if (syncModalScrollLock) {
        window.removeEventListener('kozmo-modal-toggle', syncModalScrollLock);
      }
      observer.disconnect();
      if (onTick) gsap.ticker.remove(onTick);
      lenis?.destroy();
      ctx.revert();
    };
  }, []);

  return null;
};

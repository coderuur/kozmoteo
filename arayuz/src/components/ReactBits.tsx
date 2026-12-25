'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';

/**
 * React Bits inspired BlurText:
 * Splits a headline into words and animates them in once with subtle blur + vertical glide.
 * Instant fallback when prefers-reduced-motion is enabled.
 */
interface BlurTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}

export const BlurText: React.FC<BlurTextProps> = ({
  text,
  as: Tag = 'h1',
  className,
  style,
  delay = 0.05,
}) => {
  const containerRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const words = el.querySelectorAll<HTMLElement>('[data-blur-word]');
    if (words.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0, y: 12, filter: 'blur(5px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.6,
          delay,
          stagger: 0.065,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, delay]);

  const words = text.split(' ');

  return (
    <Tag ref={containerRef as React.RefObject<HTMLHeadingElement>} className={className} style={style}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          data-blur-word=""
          style={{
            display: 'inline-block',
            marginRight: idx < words.length - 1 ? '0.28em' : 0,
            willChange: 'transform, opacity, filter',
          }}
        >
          {word}
        </span>
      ))}
    </Tag>
  );
};

/**
 * React Bits inspired SpotlightButton:
 * Tracks pointer position via CSS custom properties (--spot-x / --spot-y)
 * directly on the DOM node with zero React re-renders.
 */
interface SpotlightButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const SpotlightButton: React.FC<SpotlightButtonProps> = ({
  children,
  className = '',
  onPointerMove,
  ...rest
}) => {
  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    onPointerMove?.(e);
  };

  return (
    <button
      {...rest}
      onPointerMove={handlePointerMove}
      className={`kozmo-spotlight ${className}`.trim()}
    >
      {children}
    </button>
  );
};

/**
 * React Bits inspired MagneticButton:
 * Subtle pointer-follow magnetic micro-pull (max ±4px) on fine-pointer devices.
 */
interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 4,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    const el = btnRef.current;
    if (!el || typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reduced || !finePointer) return;

    enabledRef.current = true;
    xToRef.current = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3.out' });
    yToRef.current = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power3.out' });

    return () => {
      enabledRef.current = false;
      gsap.set(el, { x: 0, y: 0 });
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (enabledRef.current && xToRef.current && yToRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      xToRef.current(relX * strength * 2);
      yToRef.current(relY * strength * 2);
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (enabledRef.current && xToRef.current && yToRef.current) {
      xToRef.current(0);
      yToRef.current(0);
    }
    onPointerLeave?.(e);
  };

  return (
    <button
      ref={btnRef}
      {...rest}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </button>
  );
};

/**
 * React Bits inspired FadeContent:
 * Smooth GSAP fade + gentle vertical settle whenever `transitionKey` changes
 * (used for quote switching and question step transitions).
 */
interface FadeSlideContentProps {
  transitionKey: string | number;
  direction?: 'up' | 'forward' | 'back';
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const FadeSlideContent: React.FC<FadeSlideContentProps> = ({
  transitionKey,
  direction = 'up',
  className,
  style,
  children,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const fromVars =
      direction === 'forward'
        ? { opacity: 0, x: 24, y: 0 }
        : direction === 'back'
          ? { opacity: 0, x: -24, y: 0 }
          : { opacity: 0, x: 0, y: 10 };

    const ctx = gsap.context(() => {
      gsap.fromTo(el, fromVars, {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.42,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, ref);

    return () => ctx.revert();
  }, [transitionKey, direction]);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
};

/**
 * Smooth GSAP CountUpNumber:
 * Animates numeric match percentages smoothly on entrance (expo.out).
 */
interface CountUpNumberProps {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  target,
  prefix = '',
  suffix = '',
  duration = 0.95,
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = `${prefix}${Math.round(target)}${suffix}`;
      return;
    }

    const counter = { val: 0 };
    const tween = gsap.to(counter, {
      val: target,
      duration,
      ease: 'expo.out',
      onUpdate: () => {
        if (spanRef.current) {
          spanRef.current.textContent = `${prefix}${Math.round(counter.val)}${suffix}`;
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [target, prefix, suffix, duration]);

  return (
    <span ref={spanRef}>
      {prefix}
      {Math.round(target)}
      {suffix}
    </span>
  );
};

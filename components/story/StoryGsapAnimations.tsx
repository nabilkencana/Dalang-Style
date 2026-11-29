'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface StoryGsapAnimationsProps {
  filterKey?: string;
}

const q = (sel: string) => document.querySelectorAll(sel);

export default function StoryGsapAnimations({ filterKey = '' }: StoryGsapAnimationsProps) {
  // Mount-only: hero lighting + index header reveal (filtering never replays these)
  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // 1. Kelir hero: the blencong catches, then the shadows sharpen (same beat as /katalog)
    if (q('[data-gsap="kreasi-kelir-unlit"]').length) {
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .fromTo(
          '[data-gsap="kreasi-kelir-unlit"]',
          { opacity: 1 },
          { opacity: 0, duration: 1.1, ease: 'power2.inOut', clearProps: 'all' },
          0.1
        )
        .fromTo(
          '[data-gsap="kreasi-aksara"], [data-gsap="kreasi-title"]',
          { opacity: 0, filter: 'blur(10px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 0.9, stagger: 0.12, clearProps: 'opacity,filter' },
          '-=0.55'
        )
        .fromTo(
          '[data-gsap="kreasi-subtitle"]',
          { opacity: 0 },
          { opacity: 1, duration: 0.6, clearProps: 'opacity' },
          '-=0.4'
        );
    }

    // 2. Index header + sticky preview
    gsap.fromTo(
      '[data-gsap="kreasi-index-head"]',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: { trigger: '[data-gsap="kreasi-index-head"]', start: 'top 88%', once: true },
      }
    );
  }, []);

  // Cards: re-run on every filter change so the new set is dealt in, row by row,
  // each poster rising out of the dark like a puppet lifted onto the kelir
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ScrollTrigger.batch('[data-gsap="kreasi-card"]', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 60, opacity: 0, clipPath: 'inset(18% 0% 0% 0% round 12px)' },
            {
              y: 0,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0% round 12px)',
              stagger: 0.1,
              duration: 0.95,
              ease: 'expo.out',
              clearProps: 'all',
            }
          ),
      });
    },
    { dependencies: [filterKey] }
  );

  return null;
}

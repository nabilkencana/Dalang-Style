'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { GlassIconReveal } from '@/components/ui/liquid-glass-logo-reveal';

/**
 * Opening screen for /kredit: the Wayang Jawi gunungan rises through liquid glass, then the screen
 * fades away into the page. Lime like the page, so the hand-over is seamless. Click or any key skips.
 */
const noop = () => () => {};

export default function KreditLoader() {
  // Server render (and the first client paint) draws the screen in place so nothing flashes; once
  // hydrated it moves to <body>, out of the page transition's transform, so it covers the navbar too.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [phase, setPhase] = useState<'show' | 'leaving' | 'gone'>('show');

  const leave = useCallback(() => setPhase((p) => (p === 'show' ? 'leaving' : p)), []);

  // the reveal reports when it is done; hold the bare logo a beat before fading
  const onDone = useCallback(() => {
    window.setTimeout(leave, 450);
  }, [leave]);

  useEffect(() => {
    if (phase === 'gone') return;
    document.documentElement.style.overflow = 'hidden';
    // safety net in case the reveal never reports (slow device, lost context)
    const failsafe = window.setTimeout(leave, 7000);
    const onKey = () => leave();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(failsafe);
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [phase, leave]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const t = window.setTimeout(() => setPhase('gone'), 650);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'gone') return null;

  const screen = (
    <div
      role="status"
      aria-label="Memuat halaman kredit Wayang Jawi"
      onClick={leave}
      className={`fixed inset-0 z-[100] bg-[#dedf42] transition-opacity duration-[650ms] ease-out ${
        phase === 'leaving' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <GlassIconReveal
        logo="/images/wayang-gunungan-logo.png"
        label="Wayang Jawi"
        look="light"
        background="#dedf42"
        logoColor="#0b0604"
        tileSize={300}
        logoScale={0.62}
        finalScale={0.82}
        loop={false}
        speed={1.1}
        onDone={onDone}
        className="h-full w-full"
      />
      <div className="kredit-loader-caption pointer-events-none absolute inset-x-0 bottom-[16%] flex flex-col items-center gap-1 text-center">
        <p className="font-playfair text-2xl sm:text-3xl text-black">Wayang Jawi</p>
        <p className="text-[10px] sm:text-xs font-sans font-bold uppercase tracking-[0.3em] text-black/60">Sosok di Balik Layar</p>
      </div>
      <p className="pointer-events-none absolute bottom-6 inset-x-0 text-center text-[11px] font-sans text-black/45">
        Klik atau tekan tombol apa saja untuk melewati
      </p>
    </div>
  );

  return hydrated ? createPortal(screen, document.body) : screen;
}

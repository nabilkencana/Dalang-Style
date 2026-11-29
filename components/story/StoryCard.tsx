'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { type WayangStoryItem } from '@/lib/wayang-stories';

interface StoryCardProps {
  story: WayangStoryItem;
  number: string;
  name: string;
  alias?: string;
  tag?: string;
  onRead: (story: WayangStoryItem) => void;
}

/**
 * Poster card lit like a kelir: on hover-capable devices the art rests dimmed and desaturated,
 * a blencong spotlight follows the pointer, and the synopsis rises from below.
 * Touch devices get the lit, fully-open state by default.
 */
export function StoryCard({ story, number, name, alias, tag, onRead }: StoryCardProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--lamp-x', `${x}%`);
      el.style.setProperty('--lamp-y', `${y}%`);
    });
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onRead(story)}
      onPointerMove={handlePointerMove}
      aria-label={`Buka ${story.title}`}
      className="story-card group relative block w-full aspect-[4/5] sm:aspect-[3/4] overflow-hidden rounded-xl border border-[#dedf42]/15 bg-black text-left cursor-pointer transition-[border-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#dedf42]/60 hover:shadow-[0_24px_60px_-20px_rgba(222,223,66,0.25)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dedf42]"
    >
      {/* Art */}
      <Image
        src={story.coverImage}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="story-card-art object-cover"
      />

      {/* Blencong spotlight that follows the pointer */}
      <div
        aria-hidden="true"
        className="story-card-lamp pointer-events-none absolute inset-0"
      />

      {/* Legibility gradients */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/55 via-35% to-transparent to-70%" />

      {/* Top row */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-5 sm:p-6">
        <span className="flex items-center gap-2.5 text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-[#f4e7cd]/75">
          <span className="font-mono tabular-nums text-[#dedf42]">{number}</span>
          <span aria-hidden="true" className="h-px w-5 bg-[#dedf42]/50" />
          <span>{story.categoryLabel}</span>
        </span>
        {tag && (
          <span className="rounded-sm bg-[#dedf42] px-2 py-0.5 text-[10px] font-sans font-bold uppercase tracking-wider text-black">
            {tag}
          </span>
        )}
      </div>

      {/* Bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        {story.javaneseTitle && (
          <p lang="jv" className="font-serif text-xs sm:text-sm tracking-[0.2em] text-[#dedf42]/85 truncate">
            {story.javaneseTitle}
          </p>
        )}
        <h3 className="mt-2 font-playfair font-normal text-[1.75rem] sm:text-3xl leading-[1.05] tracking-tight text-white">
          {name}
        </h3>
        {alias && (
          <p className="mt-1 font-playfair italic text-base sm:text-lg text-[#dedf42]">{alias}</p>
        )}
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 text-[11px] sm:text-xs font-sans text-[#f4e7cd]/65">
          <span>{story.mainCharacter}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{story.readingTime.replace(' Baca', '').toLowerCase()}</span>
        </p>

        {/* Reveal: synopsis + CTA rise in on hover */}
        <div className="story-card-reveal grid">
          <div className="overflow-hidden">
            <p className="pt-4 text-[13px] leading-relaxed text-[#f4e7cd]/85 line-clamp-3">
              {story.synopsis}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[#dedf42]">
              <span className="relative">
                {tag === 'Pentas interaktif' ? 'Masuki pentas' : tag ? 'Buka edisi' : 'Baca lakon'}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#dedf42] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                />
              </span>
              <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

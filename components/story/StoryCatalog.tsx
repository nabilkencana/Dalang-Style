'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import {
  WAYANG_STORIES,
  STORY_CATEGORIES,
  type WayangStoryItem,
} from '@/lib/wayang-stories';
import StoryGsapAnimations from '@/components/story/StoryGsapAnimations';
import { StoryCard } from '@/components/story/StoryCard';

interface StoryCatalogProps {
  onSelectStory: (story: WayangStoryItem) => void;
}

/** Lakon that open a dedicated interactive page instead of the plain reader. */
const INTERACTIVE_LABEL: Record<string, string> = {
  'dewa-ruci': 'Pentas interaktif',
  'semar-mbangun-kayangan': 'Edisi interaktif',
};

const BOOKMARK_TAB = 'tersimpan';

/** "Lakon Dewa Ruci (Bima Suci)" -> { name: "Dewa Ruci", alias: "Bima Suci" } */
function splitTitle(title: string) {
  const bare = title.replace(/^Lakon\s+/i, '');
  const match = bare.match(/^(.*?)\s*\((.*)\)$/);
  return match ? { name: match[1], alias: match[2] } : { name: bare, alias: '' };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function StoryCatalog({ onSelectStory }: StoryCatalogProps) {
  const [selectedTab, setSelectedTab] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>([]);

  // Bookmarks are written by StoryReader
  useEffect(() => {
    try {
      const saved = localStorage.getItem('wayang_story_bookmarks');
      if (saved) setBookmarkedSlugs(JSON.parse(saved));
    } catch {
      // storage unavailable: no "Tersimpan" tab
    }
  }, []);

  const filteredStories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return WAYANG_STORIES.filter((story) => {
      const matchTab =
        selectedTab === 'semua' ||
        (selectedTab === BOOKMARK_TAB ? bookmarkedSlugs.includes(story.slug) : story.category === selectedTab);
      const matchSearch =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.mainCharacter.toLowerCase().includes(q) ||
        story.synopsis.toLowerCase().includes(q) ||
        story.categoryLabel.toLowerCase().includes(q) ||
        story.tagline.toLowerCase().includes(q) ||
        story.supportingCharacters.some((c) => c.toLowerCase().includes(q));
      return matchTab && matchSearch;
    });
  }, [selectedTab, searchQuery, bookmarkedSlugs]);

  const tabs = [
    ...STORY_CATEGORIES.map((cat) => ({
      id: cat.id,
      label: cat.label,
      count:
        cat.id === 'semua'
          ? WAYANG_STORIES.length
          : WAYANG_STORIES.filter((s) => s.category === cat.id).length,
    })),
    ...(bookmarkedSlugs.length > 0
      ? [{ id: BOOKMARK_TAB, label: 'Tersimpan', count: bookmarkedSlugs.length }]
      : []),
  ];

  const isFiltered = selectedTab !== 'semua' || !!searchQuery;
  const resetAll = () => {
    setSelectedTab('semua');
    setSearchQuery('');
  };

  return (
    <div className="w-full">
      <StoryGsapAnimations filterKey={`${selectedTab}-${searchQuery}`} />

      {/* ── Daftar lakon: poster cards lit by a pointer-following blencong ── */}
      <section
        aria-labelledby="daftar-lakon"
        className="px-4 sm:px-6 md:px-8 lg:px-10 pt-12 sm:pt-16 pb-24 sm:pb-32"
      >
        <div data-gsap="kreasi-index-head" className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] sm:text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#dedf42]">
              Pustaka Lakon
            </p>
            <h2
              id="daftar-lakon"
              className="mt-3 font-playfair font-normal text-4xl sm:text-5xl md:text-6xl text-white leading-none tracking-tight"
            >
              Daftar <span className="italic text-[#dedf42]">Lakon</span>
            </h2>
          </div>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative w-full md:w-80">
            <label htmlFor="cari-lakon" className="sr-only">
              Cari lakon
            </label>
            <Search
              aria-hidden="true"
              className="absolute left-0 top-1/2 size-4 -translate-y-1/2 text-[#dedf42]/70 pointer-events-none"
            />
            <input
              id="cari-lakon"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari lakon, tokoh, atau kisah"
              className="w-full appearance-none border-b border-[#dedf42]/35 bg-transparent py-2 pl-7 pr-8 font-sans text-sm sm:text-[15px] text-[#f4e7cd] placeholder:text-[#f4e7cd]/40 transition-colors focus:border-[#dedf42] focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#f4e7cd]/50 hover:text-[#dedf42] cursor-pointer focus:outline-none focus-visible:text-[#dedf42]"
              >
                <X className="size-4" />
              </button>
            )}
          </form>
        </div>

        <div
          data-gsap="kreasi-index-head"
          className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#dedf42]/15 pb-4"
        >
          <div role="group" aria-label="Golongan lakon" className="flex flex-wrap gap-x-6 gap-y-3">
            {tabs.map((tab) => {
              const isActive = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`border-b-2 pb-1.5 font-sans text-sm sm:text-[15px] transition-colors cursor-pointer rounded-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dedf42] ${
                    isActive
                      ? 'border-[#dedf42] text-[#dedf42]'
                      : 'border-transparent text-[#f4e7cd]/70 hover:text-[#f4e7cd]'
                  }`}
                >
                  {tab.label}
                  <span className={`ml-1.5 tabular-nums ${isActive ? 'text-[#dedf42]/70' : 'text-[#f4e7cd]/40'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-sans text-[#f4e7cd]/60 flex items-center gap-3">
            <span>
              Menampilkan <span className="font-bold text-[#dedf42] tabular-nums">{filteredStories.length}</span> lakon
            </span>
            {isFiltered && (
              <button
                type="button"
                onClick={resetAll}
                className="font-bold text-[#dedf42] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </p>
        </div>

        {filteredStories.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center">
            <h3 className="font-playfair text-2xl text-[#dedf42] font-normal">Lakon tidak ditemukan</h3>
            <p className="mt-2 text-xs sm:text-sm text-[#f4e7cd]/70 max-w-md">
              Tidak ada lakon yang cocok dengan &ldquo;{searchQuery}&rdquo;. Coba nama tokoh seperti Bima, Semar,
              atau Petruk.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 px-5 py-2.5 rounded-sm bg-[#dedf42] text-black text-xs font-sans font-bold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
            >
              Tampilkan semua lakon
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 pt-8">
            {filteredStories.map((story) => {
              const { name, alias } = splitTitle(story.title);
              return (
                <div key={story.id} data-gsap="kreasi-card">
                  <StoryCard
                    story={story}
                    number={pad(WAYANG_STORIES.indexOf(story) + 1)}
                    name={name}
                    alias={alias}
                    tag={INTERACTIVE_LABEL[story.slug]}
                    onRead={onSelectStory}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

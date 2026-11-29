'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { StoryCatalog } from '@/components/story/StoryCatalog';
import { StoryReader } from '@/components/story/StoryReader';
import KatalogKelir from '@/components/views/KatalogKelir';
import {
  WAYANG_STORIES,
  getStoryBySlug,
  type WayangStoryItem,
} from '@/lib/wayang-stories';
import { BookOpen } from 'lucide-react';
import { scrollToPageTop } from '@/lib/utils';

function StoryPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const storySlugParam = searchParams.get('slug') || searchParams.get('id') || searchParams.get('prompt') || '';

  const [activeStory, setActiveStory] = useState<WayangStoryItem | null>(() => {
    if (storySlugParam) {
      return (
        getStoryBySlug(storySlugParam) ||
        WAYANG_STORIES.find((s) => s.title.toLowerCase().includes(storySlugParam.toLowerCase())) ||
        null
      );
    }
    return null;
  });

  // Sync with search parameter if user navigates via browser history
  useEffect(() => {
    if (storySlugParam) {
      const match =
        getStoryBySlug(storySlugParam) ||
        WAYANG_STORIES.find((s) => s.title.toLowerCase().includes(storySlugParam.toLowerCase()));
      if (match?.slug === 'semar-mbangun-kayangan') {
        router.replace('/kreasi/semar-mbangun-kayangan');
        return;
      }
      if (match) {
        setActiveStory(match);
        scrollToPageTop(true);
      }
    } else {
      setActiveStory(null);
      scrollToPageTop(true);
    }
  }, [storySlugParam, router]);

  const handleSelectStory = (story: WayangStoryItem) => {
    if (story.slug === 'dewa-ruci') {
      router.push('/kreasi/pentas-dewa-ruci');
      return;
    }
    if (story.slug === 'semar-mbangun-kayangan') {
      router.push('/kreasi/semar-mbangun-kayangan');
      return;
    }
    setActiveStory(story);
    router.push(`/kreasi?slug=${encodeURIComponent(story.slug)}`, { scroll: true });
    scrollToPageTop(true);
  };

  const handleBackToCatalog = () => {
    setActiveStory(null);
    router.push('/kreasi', { scroll: true });
    scrollToPageTop(true);
  };

  return (
    <div className="relative min-h-screen bg-[#050303] text-[#f4e7cd] overflow-x-clip selection:bg-[#dedf42] selection:text-black font-sans">
      {/* Ambient stage vignette, shared with /katalog and /berita */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_rgba(222,223,66,0.08)_0%,_rgba(11,6,4,0.7)_50%,_#050303_100%)]" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-repeat opacity-[0.03] bg-[radial-gradient(#dedf42_1px,transparent_1px)] [background-size:24px_24px]" />

      {activeStory ? (
        <div className="relative z-10 w-full">
          <StoryReader
            story={activeStory}
            onBackToCatalog={handleBackToCatalog}
            onSelectStory={handleSelectStory}
          />
        </div>
      ) : (
        <div className="relative z-10 w-full">
          {/* Hero: the kelir lit by the blencong */}
          <div className="px-4 sm:px-6 md:px-8 lg:px-10 pt-24 sm:pt-28">
            <KatalogKelir
              gsapPrefix="kreasi"
              aksara="ꦥꦸꦱ꧀ꦠꦏ ꦭꦏꦺꦴꦤ꧀ ꦮꦪꦁ"
              title="Pustaka Lakon Wayang"
              subtitle="Sembilan lakon dari jagad pakeliran, dituturkan ulang babak demi babak. Pilih satu kisah, lalu baca atau masuki pentasnya."
            />
          </div>

          <StoryCatalog onSelectStory={handleSelectStory} />
        </div>
      )}
    </div>
  );
}

export default function KreasiStoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050303] text-[#dedf42] flex items-center justify-center p-6">
          <div className="flex items-center gap-3 font-mono text-sm">
            <BookOpen className="w-5 h-5 animate-pulse text-[#dedf42]" />
            <span>Memuat Pustaka Kisah Wayang...</span>
          </div>
        </div>
      }
    >
      <StoryPageContent />
    </Suspense>
  );
}

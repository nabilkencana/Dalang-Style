import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StoryMagazine from '@/components/story/StoryMagazine';
import { WAYANG_STORIES, getStoryBySlug } from '@/lib/wayang-stories';
import { getMagazine } from '@/lib/story-magazine';

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return WAYANG_STORIES.filter((s) => getMagazine(s.slug)).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story || story.slug !== slug) return { title: 'Kisah Tidak Ditemukan | Wayang Jawi' };
  return {
    title: `Majalah Kisah: ${story.title} | Wayang Jawi`,
    description: story.synopsis,
  };
}

export default async function StoryMagazinePage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  // getStoryBySlug also matches tokoh slugs and names; only exact story slugs get a page
  if (!story || story.slug !== slug || !getMagazine(slug)) notFound();
  return <StoryMagazine slug={slug} />;
}

import { notFound } from 'next/navigation';
import { getStoryBySlug } from '@/content/stories/loader';
import { StoryRunner } from '@/features/stories/components/story-runner';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) {
    return buildPageMetadata({
      title: 'История не найдена',
      description: 'Интерактивная история на лезгинском языке.',
      path: `/stories/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: `${story.title_ru} (${story.title_lez}) — Истории`,
    description: story.subtitle_ru,
    path: `/stories/${story.slug}`,
  });
}

export default async function StoryReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) notFound();

  return <StoryRunner story={story} />;
}

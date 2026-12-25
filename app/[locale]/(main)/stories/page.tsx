import { loadStories } from '@/content/stories/loader';
import { getPublishedUnitsWithLessons } from '@/features/learning/queries';
import { LearnModeTabs } from '@/features/learning/components/learn-mode-tabs';
import { StoriesShelf } from '@/features/stories/components/stories-shelf';
import { LearnTwilightBackdrop } from '@/components/course/LearnTwilightBackdrop';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Истории Lezgica — живые диалоги на лезгинском языке',
  description:
    'Интерактивные истории и диалоги на лезгинском языке с подсказками к каждому слову, транскрипцией и проверкой понимания.',
  path: '/stories',
  keywords: [
    'лезгинские диалоги',
    'истории на лезгинском языке',
    'чтение на лезгинском',
  ],
});

export default async function StoriesPage() {
  const [stories, units] = await Promise.all([
    Promise.resolve(loadStories()),
    getPublishedUnitsWithLessons(),
  ]);

  return (
    <div className="relative -mx-4 -mt-6 -mb-28 min-h-[calc(100dvh-4rem)] px-4 pt-2 pb-28 md:mx-0 md:-mt-8 md:-mb-12 md:px-0 md:pt-3 md:pb-14">
      <LearnTwilightBackdrop />
      <div className="relative z-10">
        <LearnModeTabs storiesCount={stories.length} unitsCount={units.length} />
        <StoriesShelf stories={stories} />
      </div>
    </div>
  );
}

import { loadStories } from '@/content/stories/loader';
import { StoriesShelf } from '@/features/stories/components/stories-shelf';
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

export default function StoriesPage() {
  const stories = loadStories();
  return <StoriesShelf stories={stories} />;
}

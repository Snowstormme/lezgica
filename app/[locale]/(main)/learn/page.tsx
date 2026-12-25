import {
  getClaimedMilestoneKeys,
  getPublishedUnitsWithLessons,
} from '@/features/learning/queries';
import { CoursePathMap } from '@/features/learning/components/course-path-map';
import { LearnModeTabs } from '@/features/learning/components/learn-mode-tabs';
import { UnitHeaderBanner } from '@/features/learning/components/unit-header-banner';
import { LearnTwilightBackdrop } from '@/components/course/LearnTwilightBackdrop';
import { loadStories } from '@/content/stories/loader';
import { buildPageMetadata, getAbsoluteUrl } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Курс лезгинского языка — уроки и модули',
  description:
    'Интерактивный курс лезгинского языка с нуля: 15 модулей, 120 уроков и живые истории — приветствия, семья, числа, быт, животные, тело, ремёсла и времена глаголов.',
  path: '/learn',
  keywords: [
    'курс лезгинского языка',
    'уроки лезгинского языка онлайн',
    'лезгинский язык для начинающих',
  ],
});

export default async function UnitMapPage() {
  const [units, claimedMilestoneKeys] = await Promise.all([
    getPublishedUnitsWithLessons(),
    getClaimedMilestoneKeys(),
  ]);
  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: 'Курс лезгинского языка с нуля',
    description:
      'Пошаговые уроки лезгинского языка с нуля: 15 модулей и 120 уроков для русскоязычных учеников.',
    provider: {
      '@type': 'Organization',
      name: 'Lezgica',
      url: getAbsoluteUrl('/'),
    },
    inLanguage: ['ru', 'lez'],
    url: getAbsoluteUrl('/learn'),
  };

  return (
    <div className="relative -mx-4 -mt-6 -mb-28 min-h-[calc(100dvh-4rem)] px-4 pt-2 pb-28 md:mx-0 md:-mt-8 md:-mb-12 md:px-0 md:pt-3 md:pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <LearnTwilightBackdrop />
      <div className="relative z-10">
        <LearnModeTabs
          storiesCount={loadStories().length}
          unitsCount={units.length}
        />
      </div>
      <div className="relative z-10 space-y-10 md:space-y-6">
        {units.map((unit) => (
          <section
            id={`unit-${unit.order_index}`}
            key={unit.slug}
            className="relative scroll-mt-20"
          >
            <div className="relative z-10 mx-auto w-full max-w-xl space-y-6 md:max-w-[560px] md:space-y-1">
              <UnitHeaderBanner unit={unit} allUnits={units} />

              <CoursePathMap
                lessons={unit.lessons}
                unitOrderIndex={unit.order_index}
                initialClaimedChests={claimedMilestoneKeys}
              />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

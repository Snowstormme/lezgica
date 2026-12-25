import { loadAndValidateContentBundle } from '@/content/loader';
import { VoiceStudio, type StudioWordItem } from '@/features/audio/components/voice-studio';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Студия озвучки слов — Lezgica',
  description:
    'Запись произношения лезгинских слов носителями языка для словаря, уроков и историй.',
  path: '/studio',
  noIndex: true,
});

export default function VoiceStudioPage() {
  const bundle = loadAndValidateContentBundle();

  const courseSlugs = new Set<string>();
  const courseLemmas = new Set<string>();
  for (const lesson of bundle.lessons) {
    for (const ex of lesson.exercises) {
      if (ex.word_slug) courseSlugs.add(ex.word_slug);
      const tws = ex.payload.teach_words;
      if (tws) {
        for (const tw of tws) {
          courseLemmas.add(tw.lez.toLowerCase());
        }
      }
    }
  }

  const studioWords: StudioWordItem[] = [];
  for (const w of bundle.words) {
    if (w.status !== 'published' || w.part_of_speech === 'numeral') continue;
    studioWords.push({
      slug: w.slug,
      lemma_lez: w.lemma_lez,
      translation_ru: w.translation_ru,
      transcription_ru: w.transcription_ru ?? null,
      part_of_speech: w.part_of_speech ?? null,
      image_path: w.image_path ?? null,
      in_course:
        courseSlugs.has(w.slug) || courseLemmas.has(w.lemma_lez.toLowerCase()),
    });
  }

  return <VoiceStudio words={studioWords} />;
}

import { loadAndValidateContentBundle } from '@/content/loader';
import { VoiceStudio, type StudioWordItem } from '@/features/audio/components/voice-studio';
import { normalizeAudioKey } from '@/features/audio/native-audio-store';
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

  const courseWordSet = new Set<string>();
  for (const lesson of bundle.lessons) {
    for (const ex of lesson.exercises) {
      if (ex.word_slug) courseWordSet.add(ex.word_slug);
      for (const tw of ex.payload.teach_words ?? []) {
        courseWordSet.add(normalizeAudioKey(tw.lez));
      }
    }
  }

  const studioWords: StudioWordItem[] = bundle.words
    .filter((w) => w.status === 'published' && w.part_of_speech !== 'numeral')
    .map((w) => ({
      slug: w.slug,
      lemma_lez: w.lemma_lez,
      translation_ru: w.translation_ru,
      transcription_ru: w.transcription_ru ?? null,
      part_of_speech: w.part_of_speech ?? null,
      image_path: w.image_path ?? null,
      in_course:
        courseWordSet.has(w.slug) ||
        courseWordSet.has(normalizeAudioKey(w.lemma_lez)),
    }));

  return <VoiceStudio words={studioWords} />;
}

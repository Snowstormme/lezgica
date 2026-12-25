import { VoiceStudio } from '@/features/audio/components/voice-studio';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Студия озвучки слов — Lezgica',
  description:
    'Запись произношения лезгинских слов носителями языка для словаря, уроков и историй.',
  path: '/studio',
  noIndex: true,
});

export default function VoiceStudioPage() {
  return <VoiceStudio />;
}

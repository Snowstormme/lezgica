import { inspectAndNormalizeLezgiText } from '@/lib/lezgi-orthography';
import { runDatabaseMlTranslation, runDatabaseMlTranslationAsync } from './ml-engine';
import type { MlDirection, MlTranslationOutput } from './ml-types';

/**
 * Unified Translation Orchestrator (supports ru_to_lez & lez_to_ru directly;
 * explicitly reports unsupported status for az/en until verified corpora exist).
 * Kept in its own module so non-translation edge routes do not parse the 3.1 MB
 * ML runtime artifact on cold Cloudflare Worker startups.
 */
export function translateUnified(params: {
  text: string;
  sourceLang: 'ru' | 'lez' | 'az' | 'en';
  targetLang: 'ru' | 'lez' | 'az' | 'en';
}): {
  supported: boolean;
  notice?: string;
  result?: MlTranslationOutput;
  orthography?: ReturnType<typeof inspectAndNormalizeLezgiText>;
} {
  const { text, sourceLang, targetLang } = params;
  if (sourceLang === targetLang) {
    return {
      supported: false,
      notice: 'Исходный и целевой языки совпадают.',
    };
  }

  let direction: MlDirection | null = null;
  if (sourceLang === 'ru' && targetLang === 'lez') direction = 'ru_to_lez';
  if (sourceLang === 'lez' && targetLang === 'ru') direction = 'lez_to_ru';

  if (!direction) {
    return {
      supported: false,
      notice: `Направление ${sourceLang.toUpperCase()} — ${targetLang.toUpperCase()} пока не поддерживается (отсутствует проверенный параллельный корпус; синтетические переводы не подставляются).`,
    };
  }

  const orthography =
    sourceLang === 'lez' ? inspectAndNormalizeLezgiText(text) : undefined;
  const result = runDatabaseMlTranslation(
    orthography ? orthography.canonical : text,
    direction
  );

  return {
    supported: true,
    result,
    orthography,
  };
}

/**
 * Async variant of `translateUnified` backed by Supabase pgvector retrieval
 * with automatic local fallback.
 */
export async function translateUnifiedAsync(params: {
  text: string;
  sourceLang: 'ru' | 'lez' | 'az' | 'en';
  targetLang: 'ru' | 'lez' | 'az' | 'en';
}): Promise<{
  supported: boolean;
  notice?: string;
  result?: MlTranslationOutput;
  orthography?: ReturnType<typeof inspectAndNormalizeLezgiText>;
}> {
  const { text, sourceLang, targetLang } = params;
  if (sourceLang === targetLang) {
    return {
      supported: false,
      notice: 'Исходный и целевой языки совпадают.',
    };
  }

  let direction: MlDirection | null = null;
  if (sourceLang === 'ru' && targetLang === 'lez') direction = 'ru_to_lez';
  if (sourceLang === 'lez' && targetLang === 'ru') direction = 'lez_to_ru';

  if (!direction) {
    return {
      supported: false,
      notice: `Направление ${sourceLang.toUpperCase()} — ${targetLang.toUpperCase()} пока не поддерживается (отсутствует проверенный параллельный корпус; синтетические переводы не подставляются).`,
    };
  }

  const orthography =
    sourceLang === 'lez' ? inspectAndNormalizeLezgiText(text) : undefined;
  const result = await runDatabaseMlTranslationAsync(
    orthography ? orthography.canonical : text,
    direction
  );

  return {
    supported: true,
    result,
    orthography,
  };
}

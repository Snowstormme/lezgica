import { describe, expect, it, vi } from 'vitest';
import corpusEmb from '@/content/ml/lezgi-mt-corpus-emb.json';
import {
  getMlModelMetadata,
  runDatabaseMlTranslation,
  runDatabaseMlTranslationAsync,
  setCorpusEmbeddings,
} from '@/features/ai/ml-engine';
import {
  respondAsAiTutor,
  startTutorDialogue,
} from '@/features/ai/tutor-engine';
import { buildTutorGroundingContext } from '@/features/ai/tutor-llm';

describe('Database-trained Lezgi ML translation model', () => {
  setCorpusEmbeddings(corpusEmb.corpusRuEmbB64, corpusEmb.corpusLezEmbB64);
  it('loads trained weights exclusively derived from the 2446-word database corpus', () => {
    const meta = getMlModelMetadata();
    expect(meta.stats.dictionaryWords).toBe(2446);
    expect(meta.stats.totalPairs).toBeGreaterThan(4000);
    expect(meta.stats.top1Accuracy).toBeGreaterThanOrEqual(80);

    // Newly promoted verified vocabulary works in both directions
    expect(runDatabaseMlTranslation('ттар', 'lez_to_ru').translatedText.toLowerCase()).toContain('дерево');
    expect(runDatabaseMlTranslation('серг', 'lez_to_ru').translatedText.toLowerCase()).toContain('чеснок');
    expect(runDatabaseMlTranslation('гам', 'lez_to_ru').translatedText.toLowerCase()).toContain('ковёр');
    expect(runDatabaseMlTranslation('мас', 'lez_to_ru').translatedText.toLowerCase()).toMatch(/цена|стоимость/);
  });

  it('recognizes both numeric digits and spelled-out Russian numerals 1–1000', () => {
    expect(runDatabaseMlTranslation('11', 'ru_to_lez').translatedText).toBe('ЦӀусад');
    expect(runDatabaseMlTranslation('одиннадцать', 'ru_to_lez').translatedText).toBe('ЦӀусад');
    expect(runDatabaseMlTranslation('25', 'ru_to_lez').translatedText).toBe('Къанни вад');
    expect(runDatabaseMlTranslation('двадцать пять', 'ru_to_lez').translatedText).toBe('Къанни вад');
    expect(runDatabaseMlTranslation('200', 'ru_to_lez').translatedText).toBe('Кьве виш');
    expect(runDatabaseMlTranslation('двести', 'ru_to_lez').translatedText).toBe('Кьве виш');
    expect(runDatabaseMlTranslation('457', 'ru_to_lez').translatedText).toBe('Кьуд вишни яхцӀурни цӀерид');
    expect(runDatabaseMlTranslation('четыреста пятьдесят семь', 'ru_to_lez').translatedText).toBe('Кьуд вишни яхцӀурни цӀерид');
    expect(runDatabaseMlTranslation('999', 'ru_to_lez').translatedText).toBe('КӀуьд вишни кьудкъанни цӀекӀуьд');
    expect(runDatabaseMlTranslation('девятьсот девяносто девять', 'ru_to_lez').translatedText).toBe('КӀуьд вишни кьудкъанни цӀекӀуьд');
    expect(runDatabaseMlTranslation('1000', 'ru_to_lez').translatedText).toBe('Агъзур');
    expect(runDatabaseMlTranslation('тысяча', 'ru_to_lez').translatedText).toBe('Агъзур');
    expect(runDatabaseMlTranslation('цӀусад', 'lez_to_ru').translatedText).toBe('Одиннадцать');
    expect(runDatabaseMlTranslation('кьуд вишни яхцӀурни цӀерид', 'lez_to_ru').translatedText).toBe('Четыреста пятьдесят семь');
  });

  it('translates novel compositional and inflected Russian phrases into Lezgi', () => {
    const res = runDatabaseMlTranslation('мой старший брат дома', 'ru_to_lez');
    expect(res.translatedText).toContain('Зи');
    expect(res.translatedText).toContain('чӀехи');
    expect(res.translatedText).toContain('стха');
    expect(res.translatedText).toContain('кӀвале');
    expect(res.unknownTokens).toHaveLength(0);
    expect(res.confidence).toBeGreaterThanOrEqual(80);

    // Gender-invariant adjectives + unseen animal combinations + plural + numeral + possessive
    expect(runDatabaseMlTranslation('большая белка', 'ru_to_lez').translatedText).toBe('ЧӀехи цуцӀул');
    expect(runDatabaseMlTranslation('маленькая ласточка', 'ru_to_lez').translatedText).toBe('ГъвечӀи чубарук');
    expect(runDatabaseMlTranslation('быстрые соколы', 'ru_to_lez').translatedText).toBe('Йигин кардар');
    expect(runDatabaseMlTranslation('две белки', 'ru_to_lez').translatedText).toBe('Кьве цуцӀул');
    expect(runDatabaseMlTranslation('три овцы', 'ru_to_lez').translatedText).toBe('Пуд хеб');
    expect(runDatabaseMlTranslation('у меня есть буйвол', 'ru_to_lez').translatedText).toBe('Захъ гамуш ава');
    expect(runDatabaseMlTranslation('старая собака', 'ru_to_lez').translatedText).toBe('Кьуьзуь кицӀ');

    // Multi-section Ergative, Dative, Directional, Negation, Feminine Accusative, Plurals & SOV
    expect(runDatabaseMlTranslation('я хочу холодную рыбу', 'ru_to_lez').translatedText).toMatch(/^Заз къайи (гъед|балугъ|кӀезри) кӀанзава$/);
    expect(runDatabaseMlTranslation('мы не хотим кофе', 'ru_to_lez').translatedText).toBe('Чаз къагьве кӀанзавач');
    expect(runDatabaseMlTranslation('она ест сладкую грушу', 'ru_to_lez').translatedText).toBe('Ада ширин чуьхвер незва');
    expect(runDatabaseMlTranslation('мы пьём холодную воду', 'ru_to_lez').translatedText).toBe('Чна къайи яд хъвазва');
    expect(runDatabaseMlTranslation('вы читаете новые книги', 'ru_to_lez').translatedText).toBe('Куьне цӀийи ктабар кӀелзава');
    expect(runDatabaseMlTranslation('мы идём в школу', 'ru_to_lez').translatedText).toBe('Чун мектебдиз физва');
    expect(runDatabaseMlTranslation('ты живёшь в городе', 'ru_to_lez').translatedText).toBe('Вун шегьерда яшамиш жезва');
    expect(runDatabaseMlTranslation('чистые руки', 'ru_to_lez').translatedText).toBe('Михьи гъилер.');
    expect(runDatabaseMlTranslation('тёплые руки', 'ru_to_lez').translatedText).toBe('Чими гъилер');
  });

  it('translates Lezgi sentences into Russian and retrieves nearest corpus examples', () => {
    const res = runDatabaseMlTranslation('Салам, зи чӀехи стха!', 'lez_to_ru');
    expect(res.translatedText.toLowerCase()).toContain('привет');
    expect(res.translatedText.toLowerCase()).toContain('мой');
    expect(res.translatedText.toLowerCase()).toContain('брат');
    expect(res.nearestExamples.length).toBeGreaterThan(0);
  });

  it('never hallucinates Lezgi words for out-of-database vocabulary', () => {
    const res = runDatabaseMlTranslation('привет синхрофазотрон', 'ru_to_lez');
    expect(res.unknownTokens).toContain('синхрофазотрон');
    expect(res.mode).toBe('partial_unknown');
    expect(res.translatedText.toLowerCase()).toContain('салам');
  });

  it('AI Tutor explains numbers, grammar rules from lessons, and evaluates dialogues', () => {
    const numResp = respondAsAiTutor({ message: 'Как сказать 47?' });
    expect(numResp.lezHighlight).toBe('яхцӀурни ирид');

    const grammarResp = respondAsAiTutor({ message: 'Объясни эргатив' });
    expect(grammarResp.textRu.length).toBeGreaterThan(20);
    expect(grammarResp.lessonLink?.slug).toBeTruthy();

    const start = startTutorDialogue('greetings');
    expect(start.lezHighlight).toContain('Салам');
    const step2 = respondAsAiTutor({
      message: 'Алейкум салам!',
      activeScenarioId: 'greetings',
      activeStepIndex: 0,
    });
    expect(step2.dialogue?.stepIndex).toBe(1);
  });

  it('builds verified RAG grounding context (ML + dictionary + numerals + grammar) for the open-source LLM tutor', () => {
    const ctx = buildTutorGroundingContext('Переведи: В горах есть большой орёл');
    expect(ctx.contextBlock).toContain('лекь');
    expect(ctx.contextBlock).toContain('ML-переводчик');

    const numCtx = buildTutorGroundingContext('Как сказать 47 по-лезгински?');
    expect(numCtx.contextBlock).toContain('яхцӀурни ирид');
  });

  it('runDatabaseMlTranslationAsync uses Supabase pgvector RPC when configured and falls back cleanly on error', async () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-test-key';

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          {
            id: 0,
            ru: 'привет',
            lez: 'салам',
            transcription_ru: 'сала́м',
            source_kind: 'dictionary',
            cross_sim: 0.91,
            self_sim: 0.99,
            combined: 0.94,
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    try {
      const rpcRes = await runDatabaseMlTranslationAsync('привет', 'ru_to_lez');
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('/rest/v1/rpc/match_ml_corpus');
      expect(rpcRes.translatedText.toLowerCase()).toBe('салам');
      expect(rpcRes.nearestExamples[0]?.lez).toBe('салам');

      fetchSpy.mockRejectedValueOnce(new Error('network down'));
      const fallbackRes = await runDatabaseMlTranslationAsync('привет', 'ru_to_lez');
      expect(fallbackRes.translatedText.toLowerCase()).toBe('салам');
    } finally {
      fetchSpy.mockRestore();
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey;
    }
  });
});

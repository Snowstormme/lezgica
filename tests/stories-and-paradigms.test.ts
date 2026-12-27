import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadAndValidateContentBundle } from '@/content/loader';
import { getStoryBySlug, loadStories } from '@/content/stories/loader';
import { generateWordParadigm } from '@/features/nlp/paradigm-generator';

describe('Duolingo-style Stories & Lezgi Morphology Paradigm Generator', () => {
  it('validates all 6 interactive stories with 100% proprietary commercial-safe license and valid word_slug references', () => {
    const stories = loadStories();
    const bundle = loadAndValidateContentBundle();
    const nonCcWordSlugs = new Set(
      bundle.words
        .filter((w) => w.license !== 'CC-BY-SA-4.0')
        .map((w) => w.slug)
    );

    expect(stories).toHaveLength(6);

    for (const story of stories) {
      expect(story.license).toBe(
        'All Rights Reserved — Copyright (c) 2026 Snowstormme (Lezgica)'
      );
      expect(getStoryBySlug(story.slug)?.title_ru).toBe(story.title_ru);
      expect(['A0', 'A1', 'A1+']).toContain(story.level);

      const sceneDiskPath = path.join(
        process.cwd(),
        'public',
        story.scene_image.replace(/^\//, '')
      );
      expect(fs.existsSync(sceneDiskPath)).toBe(true);

      for (const ch of story.characters) {
        expect(ch.avatar_path).toBeTruthy();
        expect(['left', 'right']).toContain(ch.side);
        const avatarDiskPath = path.join(
          process.cwd(),
          'public',
          (ch.avatar_path ?? '').replace(/^\//, '')
        );
        expect(fs.existsSync(avatarDiskPath)).toBe(true);
      }

      // Every story includes interactive comprehension / vocabulary beats
      const hasInteractiveCheck = story.beats.some(
        (b) =>
          b.kind === 'question_mc' ||
          b.kind === 'fill_blank' ||
          b.kind === 'match_pairs'
      );
      expect(hasInteractiveCheck).toBe(true);

      // Every linked word_slug references an existing non-CC-BY-SA dictionary word
      for (const beat of story.beats) {
        if (beat.kind === 'narration' || beat.kind === 'dialogue') {
          for (const tok of beat.tokens) {
            if (tok.word_slug) {
              expect(
                nonCcWordSlugs.has(tok.word_slug),
                `Story ${story.slug} token "${tok.lez}" references missing/CC-BY-SA slug "${tok.word_slug}"`
              ).toBe(true);
            }
          }
        }
      }
    }
  });

  it('ensures Units 14 and 15 only reference 100% proprietary non-CC-BY-SA dictionary words', () => {
    const bundle = loadAndValidateContentBundle();
    const wordBySlug = new Map(bundle.words.map((w) => [w.slug, w]));

    const newLessons = bundle.lessons.filter(
      (l) =>
        l.unit_slug === 'unit-14-crafts-life' ||
        l.unit_slug === 'unit-15-verb-tenses'
    );
    expect(newLessons).toHaveLength(16);

    for (const lesson of newLessons) {
      for (const ex of lesson.exercises) {
        if (ex.word_slug) {
          const w = wordBySlug.get(ex.word_slug);
          expect(w).toBeDefined();
          expect(w?.license).not.toBe('CC-BY-SA-4.0');
        }
      }
    }
  });

  it('generates accurate Lezgi declension and verb conjugation tables', () => {
    // Pronoun paradigm
    const zun = generateWordParadigm('зун', 'pronoun', null);
    expect(zun?.kind).toBe('declension');
    expect(zun?.verifiedStem).toBe(true);
    expect(zun?.rows.find((r) => r.labelRu === 'Эргатив')?.formLez).toBe('за');
    expect(zun?.rows.find((r) => r.labelRu === 'Дательный')?.formLez).toBe('заз');

    // Irregular body noun paradigm (тӀуб -> тупӀу / тупӀар)
    const tub = generateWordParadigm('тӀуб', 'body', 'Мн. ч.: тупӀар.');
    expect(tub?.kind).toBe('declension');
    expect(tub?.verifiedStem).toBe(true);
    expect(tub?.rows.find((r) => r.labelRu === 'Эргатив')?.formLez).toBe('тупӀу');
    expect(tub?.rows.find((r) => r.labelRu === 'Мн. число')?.formLez).toBe('тупӀар');

    // Irregular verb paradigm (фин -> физва / фена / фида / фимир)
    const fin = generateWordParadigm('фин', 'verb', null);
    expect(fin?.kind).toBe('conjugation');
    expect(fin?.verifiedStem).toBe(true);
    expect(fin?.rows.find((r) => r.labelRu === 'Прошедшее')?.formLez).toBe('фена');

    // Compound verb paradigm (таниш хьун -> таниш жезва / таниш хьана)
    const tanish = generateWordParadigm('таниш хьун', 'verb', null);
    expect(tanish?.kind).toBe('conjugation');
    expect(tanish?.rows.find((r) => r.labelRu === 'Настоящее')?.formLez).toBe(
      'таниш жезва'
    );
    expect(tanish?.rows.find((r) => r.labelRu === 'Прошедшее')?.formLez).toBe(
      'таниш хьана'
    );
  });
});

import { z } from 'zod';
import { lezgiTextSchema, slugSchema } from '@/content/schema';

export const storyTokenSchema = z.object({
  lez: lezgiTextSchema,
  ru: z.string().min(1),
  tr: z.string().optional(),
  word_slug: slugSchema.optional(),
});

export const storyCharacterSchema = z.object({
  id: z.string().min(1),
  name_ru: z.string().min(1),
  role_ru: z.string().min(1),
  accent: z.enum(['amber', 'emerald', 'sky', 'rose', 'violet']),
  avatar_path: z.string().optional(),
  side: z.enum(['left', 'right']).optional(),
});

export const storyBeatSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string().min(1),
    kind: z.literal('narration'),
    lez: lezgiTextSchema,
    ru: z.string().min(1),
    tokens: z.array(storyTokenSchema).min(1),
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('dialogue'),
    speaker_id: z.string().min(1),
    lez: lezgiTextSchema,
    ru: z.string().min(1),
    tokens: z.array(storyTokenSchema).min(1),
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('question_mc'),
    prompt_ru: z.string().min(1),
    options_ru: z.array(z.string().min(1)).min(2).max(4),
    correct_index: z.number().int().nonnegative(),
    explanation_ru: z.string().min(1),
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('fill_blank'),
    speaker_id: z.string().optional(),
    prompt_ru: z.string().min(1),
    before_lez: z.string(),
    after_lez: z.string(),
    translation_ru: z.string().min(1),
    options_lez: z.array(lezgiTextSchema).min(2).max(4),
    correct_index: z.number().int().nonnegative(),
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('match_pairs'),
    prompt_ru: z.string().min(1),
    pairs: z
      .array(
        z.object({
          lez: lezgiTextSchema,
          ru: z.string().min(1),
        })
      )
      .min(3)
      .max(5),
  }),
]);

export const storySeedSchema = z.object({
  slug: slugSchema,
  order_index: z.number().int().positive(),
  level: z.enum(['A0', 'A1', 'A1+']),
  title_lez: lezgiTextSchema,
  title_ru: z.string().min(1),
  subtitle_ru: z.string().min(1),
  theme_ru: z.string().min(1),
  cover_diorama: z.string().min(1),
  scene_image: z.string().min(1),
  xp_reward: z.number().int().positive(),
  estimated_minutes: z.number().int().positive(),
  license: z.literal('All Rights Reserved — Copyright (c) 2026 Snowstormme (Lezgica)'),
  characters: z.array(storyCharacterSchema).min(1),
  beats: z.array(storyBeatSchema).min(6),
});

export const storiesFileSchema = z.array(storySeedSchema).min(1);

export type StoryToken = z.infer<typeof storyTokenSchema>;
export type StoryCharacter = z.infer<typeof storyCharacterSchema>;
export type StoryBeat = z.infer<typeof storyBeatSchema>;
export type StorySeed = z.infer<typeof storySeedSchema>;

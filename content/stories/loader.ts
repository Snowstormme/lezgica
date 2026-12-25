import rawStories from './stories.json';
import { storiesFileSchema, type StorySeed } from './schema';

let cachedStories: StorySeed[] | null = null;

export function loadStories(): StorySeed[] {
  if (cachedStories) return cachedStories;
  if (process.env.NODE_ENV === 'production') {
    cachedStories = rawStories as StorySeed[];
    return cachedStories;
  }
  cachedStories = storiesFileSchema.parse(rawStories);
  return cachedStories;
}

export function getStoryBySlug(slug: string): StorySeed | null {
  const stories = loadStories();
  return stories.find((s) => s.slug === slug) ?? null;
}

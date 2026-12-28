import type { MetadataRoute } from 'next';
import { loadStories } from '@/content/stories/loader';
import { getAbsoluteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const stories = loadStories();

  const sections: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
  }> = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/learn', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/stories', changeFrequency: 'weekly', priority: 0.92 },
    ...stories.map((s) => ({
      path: `/stories/${s.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    { path: '/dictionary', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/translate', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/privacy', changeFrequency: 'monthly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'monthly', priority: 0.3 },
    { path: '/licenses', changeFrequency: 'monthly', priority: 0.3 },
  ];

  return sections.map((section) => ({
    url: getAbsoluteUrl(section.path),
    lastModified: now,
    changeFrequency: section.changeFrequency,
    priority: section.priority,
  }));
}

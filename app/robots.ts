import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/learn', '/stories', '/dictionary', '/translate', '/privacy', '/terms', '/licenses'],
        disallow: ['/api/', '/review', '/lesson/', '/studio', '/ai', '/profile', '/login'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

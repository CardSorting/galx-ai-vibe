import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/', '/account/settings'],
      },
    ],
    sitemap: 'https://galx.ai/sitemap.xml',
    host: 'https://galx.ai',
  };
}

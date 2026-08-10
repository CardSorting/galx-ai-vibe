import { MetadataRoute } from 'next';
import { userOwnershipService, AppOwnership } from '@/lib/lumi/user-ownership';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://galx.ai';
  const now = new Date();

  // Static core routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/explore`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/create`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/account`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ];

  // User Profile routes
  const users = userOwnershipService.getAllUsers();
  const userProfileRoutes: MetadataRoute.Sitemap = users.map((u) => ({
    url: `${baseUrl}${LumiUrlSchema.getUserProfileUrl(u.username)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  // User App routes
  const publicApps = userOwnershipService.getPublicApps();
  const appRoutes: MetadataRoute.Sitemap = publicApps.map((app) => ({
    url: `${baseUrl}${LumiUrlSchema.getUserAppUrl(app.ownerUsername, app.appSlug)}`,
    lastModified: new Date(app.updatedAt || now),
    changeFrequency: 'hourly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...userProfileRoutes, ...appRoutes];
}

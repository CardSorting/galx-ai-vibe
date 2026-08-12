import { IncrementalCodeModifier } from './incremental_modifier';

export interface LumiUrlParams {
  username?: string;
  appSlug?: string;
  appId?: string;
  passId?: number;
  sessionId?: string;
  prompt?: string;
  template?: string;
  fork?: string;
  subRoute?: 'embed' | 'diff' | 'qr' | 'pass' | 'none';
}

export const RESERVED_HANDLES = new Set([
  'api',
  'studio',
  'create',
  'new',
  'build',
  'v',
  'u',
  'account',
  'settings',
  'admin',
  'auth',
  'login',
  'signup',
  'explore',
  'trending',
  'developer',
  'dashboard',
  'help',
  'docs',
  'static',
  'widget',
  'og',
  'app',
  'apps',
]);

export class LumiUrlSchema {
  /**
   * Normalize raw user input username into clean canonical handle without '@'.
   */
  static normalizeUsername(input: string): string {
    if (!input) return 'anonymous';
    const trimmed = input.trim().toLowerCase().replace(/^@+/, '');
    const clean = trimmed.replace(/[^a-z0-9_]/g, '');
    return clean || 'anonymous';
  }

  /**
   * Sanitizes redirect parameters to prevent open-redirect security vulnerabilities.
   * Ensures target URL is a safe, relative internal route starting with a single '/'.
   */
  static sanitizeRedirectUrl(targetUrl: string | null | undefined, fallback: string = '/account'): string {
    if (!targetUrl || typeof targetUrl !== 'string') return fallback;
    let trimmed = targetUrl.trim();

    try {
      if (trimmed.includes('%')) {
        trimmed = decodeURIComponent(trimmed).trim();
      }
    } catch {
      // Ignore decoding exceptions
    }

    // Must start with '/' and NOT '//' (protocol relative URL) and NOT contain ':' before query string
    const pathPart = trimmed.split('?')[0];
    if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !pathPart.includes(':')) {
      return trimmed;
    }
    return fallback;
  }

  /**
   * Validates if username handle follows format rules (3-30 chars, alphanumeric + underscores, non-reserved).
   */
  static validateUsername(username: string): { valid: boolean; error?: string } {
    const handle = this.normalizeUsername(username);
    if (handle.length < 3) {
      return { valid: false, error: 'Username must be at least 3 characters long.' };
    }
    if (handle.length > 30) {
      return { valid: false, error: 'Username must be at most 30 characters long.' };
    }
    if (RESERVED_HANDLES.has(handle)) {
      return { valid: false, error: `'${handle}' is a reserved route keyword.` };
    }
    return { valid: true };
  }

  /**
   * Slugify raw app title or prompt into a clean URL slug.
   */
  static slugifyAppSlug(title: string): string {
    const cleanTitle = IncrementalCodeModifier.extractCleanPrompt(title);
    return (
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'app'
    );
  }

  /**
   * Generates Homepage URL with optional prompt or template parameters: /
   */
  static getHomepageUrl(options?: { prompt?: string; template?: string; fork?: string }): string {
    const search = new URLSearchParams();
    if (options?.prompt) search.set('prompt', options.prompt);
    if (options?.template) search.set('template', options.template);
    if (options?.fork) search.set('fork', options.fork);
    const qs = search.toString();
    return qs ? `/?${qs}` : '/';
  }

  /**
   * Generates App Creation URL: /create or /create?prompt=...
   */
  static getCreateAppUrl(options?: { prompt?: string; template?: string; fork?: string; sessionId?: string }): string {
    const search = new URLSearchParams();
    if (options?.prompt) search.set('prompt', options.prompt);
    if (options?.template) search.set('template', options.template);
    if (options?.fork) search.set('fork', options.fork);
    if (options?.sessionId) search.set('sessionId', options.sessionId);
    const qs = search.toString();
    return qs ? `/create?${qs}` : '/create';
  }

  /**
   * Generates Modern Canonical Auth URLs
   */
  static getLoginUrl(redirect?: string): string {
    return redirect ? `/auth/login?redirect=${encodeURIComponent(redirect)}` : '/auth/login';
  }

  static getSignupUrl(redirect?: string): string {
    return redirect ? `/auth/signup?redirect=${encodeURIComponent(redirect)}` : '/auth/signup';
  }

  static getForgotPasswordUrl(): string {
    return '/auth/forgot-password';
  }

  static getResetPasswordUrl(): string {
    return '/auth/reset-password';
  }

  static getAuthCallbackUrl(): string {
    return '/auth/callback';
  }

  /**
   * Generates Dedicated Checkout URL: /checkout?plan=pro&cycle=annual
   */
  static getCheckoutUrl(planId: string = 'pro', cycle: string = 'annual', redirect?: string): string {
    const search = new URLSearchParams({ plan: planId, cycle });
    if (redirect) search.set('redirect', redirect);
    return `/checkout?${search.toString()}`;
  }

  /**
   * Generates User Profile URL: /u/[username]
   */
  static getUserProfileUrl(username: string): string {
    const handle = this.normalizeUsername(username);
    return `/u/${handle}`;
  }

  /**
   * Generates User Profile Tab URL: /u/[username]/(apps|stars|forks|activity)
   */
  static getUserProfileTabUrl(username: string, tab?: 'apps' | 'stars' | 'forks' | 'activity'): string {
    const handle = this.normalizeUsername(username);
    if (!tab || tab === 'apps') return `/u/${handle}`;
    return `/u/${handle}/${tab}`;
  }

  /**
   * Generates User Account Settings & Sub-Page URLs: /account, /account/profile, /account/apps, /account/security
   */
  static getUserAccountUrl(): string {
    return '/account';
  }

  static getAccountUrl(sub?: 'overview' | 'profile' | 'apps' | 'security'): string {
    if (!sub || sub === 'overview') return '/account';
    return `/account/${sub}`;
  }

  static getAccountProfileUrl(): string {
    return '/account/profile';
  }

  static getAccountAppsUrl(): string {
    return '/account/apps';
  }

  static getAccountSecurityUrl(): string {
    return '/account/security';
  }

  static getDeveloperKeysUrl(): string {
    return '/account/developer';
  }

  static getAdminShipPortalUrl(): string {
    return '/admin/ship';
  }

  static getOpenApiSchemaUrl(): string {
    return '/api/admin/ship/schema';
  }

  static getExperimentRunnerUrl(appSlug: string): string {
    return `/v/${this.slugifyAppSlug(appSlug)}`;
  }

  static getCategoryExploreUrl(category: string): string {
    return `/explore?category=${encodeURIComponent(category)}`;
  }

  /**
   * Generates Modern Canonical User-Owned App URL: /u/[username]/[appSlug]
   */
  static getUserAppUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/u/${handle}/${slug}`;
  }

  /**
   * Generates canonical URL for any app object (user-owned or legacy app ID)
   */
  static getCanonicalAppUrl(app: { username?: string; appSlug?: string; appId?: string }): string {
    if (app.username && app.appSlug) {
      return this.getUserAppUrl(app.username, app.appSlug);
    }
    if (app.appId) {
      return `/v/${app.appId}`;
    }
    return '/explore';
  }

  /**
   * Generates immutable pass snapshot permalink for User Owned App: /u/[username]/[appSlug]/v/[passId]
   */
  static getUserPassPermalink(username: string, appSlug: string, passId: number): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/u/${handle}/${slug}/v/${passId}`;
  }

  /**
   * Generates clean full-bleed embed route for User Owned App: /u/[username]/[appSlug]/embed
   */
  static getUserEmbedUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/u/${handle}/${slug}/embed`;
  }

  /**
   * Generates AST code diff inspection route for User Owned App: /u/[username]/[appSlug]/diff
   */
  static getUserDiffUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/u/${handle}/${slug}/diff`;
  }

  /**
   * Generates mobile phone QR pairing route for User Owned App: /u/[username]/[appSlug]/qr
   */
  static getUserQrUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/u/${handle}/${slug}/qr`;
  }

  /**
   * Generates Vanity User Profile URL with @ prefix: /@[username]
   */
  static getVanityUserUrl(username: string): string {
    const handle = this.normalizeUsername(username);
    return `/@${handle}`;
  }

  /**
   * Generates Vanity User App URL with @ prefix: /@[username]/[appSlug]
   */
  static getVanityAppUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/@${handle}/${slug}`;
  }

  /**
   * Generates Short Root Handle User Profile URL: /[username]
   */
  static getShortUserUrl(username: string): string {
    const handle = this.normalizeUsername(username);
    return `/${handle}`;
  }

  /**
   * Generates Short Root Handle User App URL: /[username]/[appSlug]
   */
  static getShortAppUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `/${handle}/${slug}`;
  }

  /**
   * Generates full production galx.ai User Profile URL: https://galx.ai/@username
   */
  static getGalxUserUrl(username: string): string {
    const handle = this.normalizeUsername(username);
    return `https://galx.ai/@${handle}`;
  }

  /**
   * Generates full production galx.ai User App URL: https://galx.ai/@username/appSlug
   */
  static getGalxAppUrl(username: string, appSlug: string): string {
    const handle = this.normalizeUsername(username);
    const slug = this.slugifyAppSlug(appSlug);
    return `https://galx.ai/@${handle}/${slug}`;
  }

  /**
   * Generates full absolute Canonical URL for SEO indexing: https://galx.ai/u/[path]
   */
  static getCanonicalUrl(path: string): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `https://galx.ai${cleanPath.replace(/\/+$/, '')}`;
  }

  /**
   * Generates dynamic OpenGraph SVG image URL for link previews: https://galx.ai/api/og?username=...&slug=...
   */
  static getSeoOgImageUrl(username: string, appSlug?: string): string {
    const handle = this.normalizeUsername(username);
    const params = new URLSearchParams({ username: handle });
    if (appSlug) params.set('slug', this.slugifyAppSlug(appSlug));
    return `https://galx.ai/api/og?${params.toString()}`;
  }

  /**
   * Generates schema.org/BreadcrumbList JSON-LD structured data for Google Search rich snippets.
   */
  static getBreadcrumbJsonLd(username: string, appSlug?: string) {
    const handle = this.normalizeUsername(username);
    const items = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://galx.ai',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: `@${handle}`,
        item: `https://galx.ai/u/${handle}`,
      },
    ];

    if (appSlug) {
      const slug = this.slugifyAppSlug(appSlug);
      const title = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      items.push({
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: `https://galx.ai/u/${handle}/${slug}`,
      });
    }

    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items,
    };
  }

  /**
   * Generates schema.org/WebApplication JSON-LD structured data for Web App SEO indexing.
   */
  static getWebApplicationJsonLd(app: { title: string; description: string; ownerUsername: string; appSlug: string }) {
    const handle = this.normalizeUsername(app.ownerUsername);
    const slug = this.slugifyAppSlug(app.appSlug);
    const canonicalUrl = `https://galx.ai/u/${handle}/${slug}`;

    return {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: app.title,
      description: app.description,
      url: canonicalUrl,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any (Web Browser)',
      author: {
        '@type': 'Person',
        name: handle,
        url: `https://galx.ai/u/${handle}`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GALX AI',
        url: 'https://galx.ai',
      },
    };
  }

  /**
   * Generates schema.org/WebSite JSON-LD with Sitelinks Search Box for Google Search results.
   */
  static getWebSiteJsonLd() {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'GALX AI',
      alternateName: ['galx.ai', 'GALX AI Vibecoding Engine'],
      url: 'https://galx.ai',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://galx.ai/explore?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    };
  }

  /**
   * Generates schema.org/SoftwareApplication JSON-LD for platform indexing.
   */
  static getSoftwareApplicationJsonLd() {
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'GALX AI — Voice AI Web App Builder',
      operatingSystem: 'Web Browser',
      applicationCategory: 'DeveloperApplication',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        reviewCount: '1280',
      },
    };
  }

  /**
   * Generates a human-readable, highly legible studio session slug.
   * e.g. "Build a Web Audio synthesizer" -> "web-audio-synthesizer-4a2b"
   */
  static generateLegibleSessionSlug(prompt?: string): string {
    if (prompt && prompt.trim()) {
      const slug = this.slugifyAppSlug(prompt);
      const stopWords = new Set(['a', 'an', 'the', 'with', 'and', 'for', 'in', 'of', 'to', 'build', 'create', 'generate', 'make']);
      const words = slug.split('-').filter((w) => w.length > 1 && !stopWords.has(w));
      const cleanSlug = words.slice(0, 4).join('-') || 'custom-app';
      const hash = Math.random().toString(36).substring(2, 6);
      return `${cleanSlug}-${hash}`;
    }

    const readablePresets = [
      'audio-synthesizer',
      'interactive-canvas',
      'analytics-dashboard',
      'ai-saas-landing',
      'cyberpunk-studio',
      'particle-visualizer',
      'retro-arcade-game',
      'e-commerce-store',
    ];
    const preset = readablePresets[Math.floor(Math.random() * readablePresets.length)];
    const hash = Math.random().toString(36).substring(2, 6);
    return `${preset}-${hash}`;
  }

  /**
   * Normalizes raw session ID strings (including ugly timestamp patterns like "s_1786387694661_9pmdm")
   * into clean, human-readable session slugs (e.g. "web-audio-synthesizer-9pmdm" or "app-studio-9pmdm").
   */
  static normalizeSessionSlug(rawSessionId: string, prompt?: string): string {
    if (!rawSessionId || rawSessionId === 'new') {
      return this.generateLegibleSessionSlug(prompt);
    }

    // Check for ugly timestamp IDs like "s_1786387694661_9pmdm" or raw numerical IDs
    const isUglyId = /^s_\d+_[a-z0-9]+$/i.test(rawSessionId) || /^s_\d+$/i.test(rawSessionId) || /^\d+$/.test(rawSessionId);

    if (!isUglyId) {
      return rawSessionId;
    }

    // Extract tail hash (e.g. "9pmdm" from "s_1786387694661_9pmdm")
    const hash = rawSessionId.split('_').pop() || Math.random().toString(36).substring(2, 6);

    if (prompt && prompt.trim()) {
      const slug = this.slugifyAppSlug(prompt);
      const stopWords = new Set(['a', 'an', 'the', 'with', 'and', 'for', 'in', 'of', 'to', 'build', 'create', 'generate', 'make']);
      const words = slug.split('-').filter((w) => w.length > 1 && !stopWords.has(w));
      const cleanSlug = words.slice(0, 4).join('-') || 'custom-app';
      return `${cleanSlug}-${hash}`;
    }

    return `app-studio-${hash}`;
  }

  /**
   * Generates stateful discovery session URL: /studio/[sessionId]
   */
  static getStudioSessionUrl(sessionId: string, options?: { prompt?: string; passId?: number }): string {
    const search = new URLSearchParams();
    if (options?.prompt) search.set('prompt', options.prompt);
    if (options?.passId) search.set('pass', String(options.passId));
    const qs = search.toString();
    return qs ? `/studio/${sessionId}?${qs}` : `/studio/${sessionId}`;
  }

  /**
   * Modern route parser: inspects route pathname and extracts components.
   */
  static parseLumiUrl(pathname: string): LumiUrlParams {
    const parts = pathname.split('/').filter(Boolean);

    // /u/[username]
    if (parts[0] === 'u' && parts[1]) {
      const username = this.normalizeUsername(parts[1]);

      // /u/[username]/[appSlug]
      if (parts[2]) {
        const appSlug = parts[2];
        if (parts[3] === 'v' && parts[4]) {
          return {
            username,
            appSlug,
            passId: parseInt(parts[4], 10) || 1,
            subRoute: 'pass',
          };
        }
        if (parts[3] === 'embed') {
          return { username, appSlug, subRoute: 'embed' };
        }
        if (parts[3] === 'diff') {
          return { username, appSlug, subRoute: 'diff' };
        }
        if (parts[3] === 'qr') {
          return { username, appSlug, subRoute: 'qr' };
        }
        return { username, appSlug, subRoute: 'none' };
      }

      return { username, subRoute: 'none' };
    }

    // Legacy /v/[appId]
    if (parts[0] === 'v' && parts[1]) {
      const appId = parts[1];
      if (parts[2] === 'v' && parts[3]) {
        return { appId, passId: parseInt(parts[3], 10) || 1, subRoute: 'pass' };
      }
      if (parts[2] === 'embed') return { appId, subRoute: 'embed' };
      if (parts[2] === 'diff') return { appId, subRoute: 'diff' };
      if (parts[2] === 'qr') return { appId, subRoute: 'qr' };
      return { appId, subRoute: 'none' };
    }

    // /studio or /studio/[sessionId]
    if (parts[0] === 'studio') {
      return { sessionId: parts[1] || 'new' };
    }

    // /create or /new
    if (parts[0] === 'create' || parts[0] === 'new') {
      return { subRoute: 'none' };
    }

    // Vanity /@username or /@username/[appSlug]
    if (parts[0] && parts[0].startsWith('@')) {
      const username = this.normalizeUsername(parts[0]);
      if (parts[1]) {
        return { username, appSlug: parts[1], subRoute: 'none' };
      }
      return { username, subRoute: 'none' };
    }

    // Root handle /username or /username/appSlug (if non-reserved)
    if (parts[0] && !RESERVED_HANDLES.has(parts[0].toLowerCase())) {
      const username = this.normalizeUsername(parts[0]);
      if (parts[1]) {
        return { username, appSlug: parts[1], subRoute: 'none' };
      }
      return { username, subRoute: 'none' };
    }

    return {};
  }
}


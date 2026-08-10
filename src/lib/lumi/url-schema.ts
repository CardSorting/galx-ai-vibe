export interface LumiUrlParams {
  username?: string;
  appSlug?: string;
  appId?: string;
  passId?: number;
  sessionId?: string;
  subRoute?: 'embed' | 'diff' | 'qr' | 'pass' | 'none';
}

export const RESERVED_HANDLES = new Set([
  'api',
  'studio',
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
  'dashboard',
  'help',
  'docs',
  'static',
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
    return (
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'app'
    );
  }

  /**
   * Generates User Profile URL: /u/[username]
   */
  static getUserProfileUrl(username: string): string {
    const handle = this.normalizeUsername(username);
    return `/u/${handle}`;
  }

  /**
   * Generates User Account Settings / Dashboard URL: /account
   */
  static getUserAccountUrl(): string {
    return '/account';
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
   * Generates stateful discovery session URL: /studio/[sessionId]
   */
  static getStudioSessionUrl(sessionId: string): string {
    return `/studio/${sessionId}`;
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

    if (parts[0] === 'studio' && parts[1]) {
      return { sessionId: parts[1] };
    }

    return {};
  }
}


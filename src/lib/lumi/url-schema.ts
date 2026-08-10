export interface LumiUrlParams {
  appId?: string;
  passId?: number;
  sessionId?: string;
}

export class LumiUrlSchema {
  /**
   * Slugify raw app title or prompt into a clean URL parameter.
   */
  static slugifyAppId(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'app';
  }

  /**
   * Generates canonical playable app URL: /v/[appId]
   */
  static getAppUrl(appId: string): string {
    const cleanId = this.slugifyAppId(appId);
    return `/v/${cleanId}`;
  }

  /**
   * Generates immutable pass snapshot permalink: /v/[appId]/v/[passId]
   */
  static getPassPermalink(appId: string, passId: number): string {
    const cleanId = this.slugifyAppId(appId);
    return `/v/${cleanId}/v/${passId}`;
  }

  /**
   * Generates clean full-bleed embed route: /v/[appId]/embed
   */
  static getEmbedUrl(appId: string): string {
    const cleanId = this.slugifyAppId(appId);
    return `/v/${cleanId}/embed`;
  }

  /**
   * Generates AST code diff inspection route: /v/[appId]/diff
   */
  static getDiffUrl(appId: string): string {
    const cleanId = this.slugifyAppId(appId);
    return `/v/${cleanId}/diff`;
  }

  /**
   * Generates mobile phone QR pairing route: /v/[appId]/qr
   */
  static getQrUrl(appId: string): string {
    const cleanId = this.slugifyAppId(appId);
    return `/v/${cleanId}/qr`;
  }

  /**
   * Generates stateful discovery session URL: /studio/[sessionId]
   */
  static getStudioSessionUrl(sessionId: string): string {
    return `/studio/${sessionId}`;
  }
}

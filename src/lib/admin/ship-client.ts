/**
 * GALX AI Enterprise Admin Ship Client SDK (v4.0)
 * World-class programmatic SDK for shipping, multi-file VFS bundling, batch deployment,
 * health audits, automated revision rollbacks, OpenAPI schema inspection, and webhook dispatching.
 */

export interface VfsFileMap {
  [filename: string]: string;
}

export interface ShipAppOptions {
  title: string;
  app_slug?: string;
  category?: 'Sound & Audio' | 'AI Tools' | 'Games' | 'Data Viz' | 'Interactive Art' | 'Utility' | 'General' | string;
  sandbox_type?: 'iframe_url' | 'html_bundle' | 'r2_sandbox' | 'react_component';
  sandbox_url?: string;
  html_content?: string;
  files?: VfsFileMap;
  description?: string;
  cover_image_url?: string;
  tags?: string[];
  is_featured?: boolean;
  visibility?: 'public' | 'unlisted' | 'private';
  target?: 'production' | 'preview';
}

export interface ShippedAppResult {
  success: boolean;
  message?: string;
  app?: any;
  deployment?: any;
  health?: any;
  inline_url?: string;
  error?: string;
}

export class AdminShipClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(options?: { baseUrl?: string; apiKey?: string }) {
    this.baseUrl = options?.baseUrl || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    this.apiKey = options?.apiKey || process.env.ADMIN_API_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiKey) {
      headers['x-admin-api-key'] = this.apiKey;
    }
    return headers;
  }

  /**
   * Programmatically ship a single sandbox experiment or VFS bundle
   */
  async shipApp(options: ShipAppOptions): Promise<ShippedAppResult> {
    try {
      const res = await fetch(`${this.baseUrl}/api/admin/ship`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(options),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || `HTTP ${res.status}` };
      }
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Network request failed' };
    }
  }

  /**
   * Ship multi-file Virtual File System (VFS) map (e.g. index.html, styles.css, script.js)
   */
  async shipVfsBundle(title: string, files: VfsFileMap, options?: Partial<ShipAppOptions>): Promise<ShippedAppResult> {
    return this.shipApp({
      title,
      files,
      sandbox_type: 'html_bundle',
      ...options,
    });
  }

  /**
   * Bulk ship multiple sandbox apps in a single atomic call
   */
  async shipBatch(items: ShipAppOptions[]): Promise<{ success: boolean; shipped_count: number; shipped_apps: any[]; errors?: any[] }> {
    try {
      const res = await fetch(`${this.baseUrl}/api/admin/ship/batch`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ items }),
      });

      return await res.json();
    } catch (err: any) {
      return { success: false, shipped_count: 0, shipped_apps: [], errors: [{ error: err.message }] };
    }
  }

  /**
   * Instantly rollback live app to any previous pass snapshot
   */
  async rollback(idOrSlug: { app_id?: string; app_slug?: string }, pass_number: number): Promise<ShippedAppResult> {
    try {
      const res = await fetch(`${this.baseUrl}/api/admin/ship/rollback`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ ...idOrSlug, pass_number }),
      });

      return await res.json();
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Inspect status, health trajectory, and VFS size for an app
   */
  async getStatus(idOrSlug: { app_id?: string; app_slug?: string }, checkHealth: boolean = true) {
    try {
      const params = new URLSearchParams();
      if (idOrSlug.app_id) params.set('app_id', idOrSlug.app_id);
      if (idOrSlug.app_slug) params.set('app_slug', idOrSlug.app_slug);
      if (checkHealth) params.set('check_health', 'true');

      const res = await fetch(`${this.baseUrl}/api/admin/ship/status?${params.toString()}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      return await res.json();
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Get self-documenting OpenAPI 3.0 specification for the API suite
   */
  async getOpenApiSchema() {
    try {
      const res = await fetch(`${this.baseUrl}/api/admin/ship/schema`);
      return await res.json();
    } catch (err: any) {
      return { error: err.message };
    }
  }

  /**
   * Trigger a test webhook dispatch
   */
  async triggerTestWebhook(target_url: string, app_slug?: string) {
    try {
      const res = await fetch(`${this.baseUrl}/api/admin/ship/webhooks`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ target_url, app_slug, event: 'app.shipped' }),
      });

      return await res.json();
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Query or list shipped apps
   */
  async listApps(query?: { limit?: number; offset?: number; category?: string; search?: string; featured?: boolean }) {
    try {
      const params = new URLSearchParams();
      if (query?.limit) params.set('limit', String(query.limit));
      if (query?.offset) params.set('offset', String(query.offset));
      if (query?.category) params.set('category', query.category);
      if (query?.search) params.set('search', query.search);
      if (query?.featured) params.set('featured', String(query.featured));

      const res = await fetch(`${this.baseUrl}/api/admin/ship?${params.toString()}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      return await res.json();
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete a shipped app by ID or slug
   */
  async deleteApp(idOrSlug: { id?: string; app_slug?: string }): Promise<ShippedAppResult> {
    try {
      const params = new URLSearchParams();
      if (idOrSlug.id) params.set('id', idOrSlug.id);
      if (idOrSlug.app_slug) params.set('app_slug', idOrSlug.app_slug);

      const res = await fetch(`${this.baseUrl}/api/admin/ship?${params.toString()}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });

      return await res.json();
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
}

import { LumiUrlSchema } from './url-schema';

export interface DomainMapping {
  hostname: string; // e.g. 'alex.dreambees.ai' or 'retrogame.dev'
  targetUsername: string;
  targetAppSlug?: string;
  isVerified: boolean;
  createdAt: number;
}

const DEFAULT_DOMAINS: DomainMapping[] = [
  {
    hostname: 'alex.galx.ai',
    targetUsername: 'alex_dev',
    isVerified: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30,
  },
  {
    hostname: 'retro-canvas.alex.galx.ai',
    targetUsername: 'alex_dev',
    targetAppSlug: 'retro-canvas-game',
    isVerified: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 15,
  },
  {
    hostname: 'sara.galx.ai',
    targetUsername: 'sara_vibes',
    isVerified: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 60,
  },
];

class DomainMappingService {
  private domainsMap: Map<string, DomainMapping> = new Map();

  constructor() {
    this.initStore();
  }

  private initStore() {
    DEFAULT_DOMAINS.forEach((d) => this.domainsMap.set(d.hostname.toLowerCase(), d));

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem('lumi_domains');
        if (saved) {
          const parsed = JSON.parse(saved) as DomainMapping[];
          parsed.forEach((d) => this.domainsMap.set(d.hostname.toLowerCase(), d));
        }
      } catch (e) {
        console.warn('Could not load domain mappings from localStorage:', e);
      }
    }
  }

  private persist() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem('lumi_domains', JSON.stringify(Array.from(this.domainsMap.values())));
      } catch (e) {
        console.warn('Could not persist domain mappings:', e);
      }
    }
  }

  public getMapping(hostname: string): DomainMapping | null {
    const cleanHost = hostname.toLowerCase().split(':')[0];
    return this.domainsMap.get(cleanHost) || null;
  }

  public addMapping(hostname: string, targetUsername: string, targetAppSlug?: string): DomainMapping {
    const cleanHost = hostname.toLowerCase().trim();
    const handle = LumiUrlSchema.normalizeUsername(targetUsername);
    const slug = targetAppSlug ? LumiUrlSchema.slugifyAppSlug(targetAppSlug) : undefined;

    const mapping: DomainMapping = {
      hostname: cleanHost,
      targetUsername: handle,
      targetAppSlug: slug,
      isVerified: true,
      createdAt: Date.now(),
    };

    this.domainsMap.set(cleanHost, mapping);
    this.persist();
    return mapping;
  }

  public removeMapping(hostname: string): boolean {
    const cleanHost = hostname.toLowerCase().trim();
    const existed = this.domainsMap.delete(cleanHost);
    if (existed) this.persist();
    return existed;
  }

  public getMappingsByUsername(username: string): DomainMapping[] {
    const handle = LumiUrlSchema.normalizeUsername(username);
    return Array.from(this.domainsMap.values()).filter((d) => d.targetUsername === handle);
  }

  // --------------------------------------------------------
  // Supabase Backend Integration Helpers
  // --------------------------------------------------------
  public async fetchMappingFromSupabase(hostname: string): Promise<DomainMapping | null> {
    const cleanHost = hostname.toLowerCase().split(':')[0];
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return this.getMapping(cleanHost);

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('app_domains')
        .select('*')
        .eq('hostname', cleanHost)
        .maybeSingle();

      if (error || !data) return this.getMapping(cleanHost);

      const row = data as any;
      return {
        hostname: row.hostname,
        targetUsername: row.target_username,
        targetAppSlug: row.target_app_slug || undefined,
        isVerified: row.is_verified,
        createdAt: new Date(row.created_at).getTime(),
      };
    } catch {
      return this.getMapping(cleanHost);
    }
  }

  public async syncMappingToSupabase(mapping: DomainMapping): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any).from('app_domains').upsert({
        hostname: mapping.hostname.toLowerCase(),
        target_username: mapping.targetUsername,
        target_app_slug: mapping.targetAppSlug || null,
        is_verified: mapping.isVerified,
      });

      return !error;
    } catch {
      return false;
    }
  }

  public async removeMappingFromSupabase(hostname: string): Promise<boolean> {
    const cleanHost = hostname.toLowerCase().split(':')[0];
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any)
        .from('app_domains')
        .delete()
        .eq('hostname', cleanHost);

      return !error;
    } catch {
      return false;
    }
  }
}

export const domainMappingService = new DomainMappingService();

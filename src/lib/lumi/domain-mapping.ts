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
}

export const domainMappingService = new DomainMappingService();

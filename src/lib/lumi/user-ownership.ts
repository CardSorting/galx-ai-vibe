import { LumiUrlSchema } from './url-schema';
import { IncrementalCodeModifier } from './incremental_modifier';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  website?: string;
  github?: string;
  joinedAt: number;
  stats: {
    totalApps: number;
    totalStars: number;
    totalForks: number;
    totalViews: number;
  };
  badges: string[];
}

export type AppVisibility = 'public' | 'private' | 'unlisted';

export interface Collaborator {
  username: string;
  displayName: string;
  avatarUrl: string;
  role: 'editor' | 'viewer';
  addedAt: number;
}

export interface TransferRecord {
  fromUsername: string;
  toUsername: string;
  transferredAt: number;
}

export interface AppThemeConfig {
  accentColor?: string;
  glassOpacity?: number;
  fontFamily?: string;
}

export interface AppOwnership {
  appId: string;
  appSlug: string;
  title: string;
  description: string;
  ownerUsername: string;
  ownerDisplayName: string;
  ownerAvatarUrl: string;
  visibility: AppVisibility;
  category?: string;
  coverImageUrl?: string;
  themeConfig?: AppThemeConfig;
  forkedFrom?: {
    ownerUsername: string;
    appSlug: string;
    title: string;
  };
  collaborators?: Collaborator[];
  transferHistory?: TransferRecord[];
  rootAppOrigin?: {
    ownerUsername: string;
    appSlug: string;
  };
  starsCount: number;
  forksCount: number;
  viewsCount?: number;
  passesCount: number;
  currentPassId: number;
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

const DEFAULT_USERS: UserProfile[] = [
  {
    id: 'usr_alex',
    username: 'alex_dev',
    displayName: 'Alex Chen',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    bio: 'Creative technologist & generative canvas dev. Vibecoding retroactive web apps with LUMI AI.',
    website: 'https://alexchen.dev',
    github: 'alexchen-dev',
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 120,
    stats: {
      totalApps: 4,
      totalStars: 342,
      totalForks: 28,
      totalViews: 12450,
    },
    badges: ['PRO VIBECODER', 'CREATOR', 'EARLY ADOPTER'],
  },
  {
    id: 'usr_sara',
    username: 'sara_vibes',
    displayName: 'Sara Lin',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
    bio: 'AI Artist & UI Engineer building interactive soundscapes and procedural visuals.',
    website: 'https://saralin.design',
    github: 'saralin-ui',
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 90,
    stats: {
      totalApps: 3,
      totalStars: 589,
      totalForks: 45,
      totalViews: 18900,
    },
    badges: ['TOP CONTRIBUTOR', 'DESIGN COPILOT'],
  },
  {
    id: 'usr_lumi',
    username: 'lumi_official',
    displayName: 'LUMI Official Studio',
    avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
    bio: 'Official showcase templates & AI-synthesized starter architectures for GALX.AI Vibecoding.',
    website: 'https://galx.ai',
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 365,
    stats: {
      totalApps: 5,
      totalStars: 2450,
      totalForks: 310,
      totalViews: 85000,
    },
    badges: ['OFFICIAL', 'SYSTEM ENGINE'],
  },
];

const DEFAULT_APPS: AppOwnership[] = [
  {
    appId: 'app_retro_canvas',
    appSlug: 'retro-canvas-game',
    title: '3D Retro Particle Stage',
    description: 'High performance HTML5 particle engine with dynamic color shifting & interactive controls.',
    ownerUsername: 'alex_dev',
    ownerDisplayName: 'Alex Chen',
    ownerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    visibility: 'public',
    starsCount: 142,
    forksCount: 18,
    passesCount: 4,
    currentPassId: 4,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30,
    updatedAt: Date.now() - 1000 * 60 * 60 * 2,
    tags: ['Canvas', 'Particles', 'Retro', 'Interactive'],
  },
  {
    appId: 'app_synthwave_drum',
    appSlug: 'synthwave-drum-machine',
    title: 'Synthwave Neon Drum Machine',
    description: 'WebAudio API 80s drum synth with custom step sequencer and visual reactive neon meters.',
    ownerUsername: 'alex_dev',
    ownerDisplayName: 'Alex Chen',
    ownerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    visibility: 'public',
    starsCount: 200,
    forksCount: 10,
    passesCount: 2,
    currentPassId: 2,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 15,
    updatedAt: Date.now() - 1000 * 60 * 60 * 10,
    tags: ['Audio', 'WebAudio', 'Sequencer', 'Neon'],
  },
  {
    appId: 'app_neon_fractal',
    appSlug: 'neon-fractal-explorer',
    title: 'Neon Fractal WebGL Explorer',
    description: 'Interactive Julia/Mandelbrot shader canvas with smooth pinch-zoom and audio reactiveness.',
    ownerUsername: 'sara_vibes',
    ownerDisplayName: 'Sara Lin',
    ownerAvatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
    visibility: 'public',
    starsCount: 589,
    forksCount: 45,
    passesCount: 6,
    currentPassId: 6,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 45,
    updatedAt: Date.now() - 1000 * 60 * 60 * 5,
    tags: ['WebGL', 'Shaders', 'Fractals', 'Art'],
  },
  {
    appId: 'app_lumi_starter',
    appSlug: 'lumi-vibe-starter',
    title: 'LUMI Vibecoding Starter Template',
    description: 'Canonical starter template with AST auto-agency engine and multi-persona swarm.',
    ownerUsername: 'lumi_official',
    ownerDisplayName: 'LUMI Official Studio',
    ownerAvatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
    visibility: 'public',
    starsCount: 1250,
    forksCount: 210,
    passesCount: 10,
    currentPassId: 10,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 90,
    updatedAt: Date.now() - 1000 * 60 * 60 * 1,
    tags: ['Starter', 'AI', 'Monolith', 'Vfs'],
  },
];

class UserOwnershipService {
  private usersMap: Map<string, UserProfile> = new Map();
  private appsMap: Map<string, AppOwnership> = new Map();
  private activeUsername: string = 'alex_dev';

  constructor() {
    this.initStore();
  }

  private initStore() {
    DEFAULT_USERS.forEach((u) => {
      this.usersMap.set(u.username, { ...u });
    });

    DEFAULT_APPS.forEach((a) => {
      const key = `${a.ownerUsername}/${a.appSlug}`;
      this.appsMap.set(key, { ...a });
    });

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedUsers = window.localStorage.getItem('lumi_users');
        const savedApps = window.localStorage.getItem('lumi_apps');
        const savedActive = window.localStorage.getItem('lumi_active_user');

        if (savedUsers) {
          const parsed = JSON.parse(savedUsers) as UserProfile[];
          parsed.forEach((u) => this.usersMap.set(u.username, u));
        }

        if (savedApps) {
          const parsed = JSON.parse(savedApps) as AppOwnership[];
          parsed.forEach((a) => this.appsMap.set(`${a.ownerUsername}/${a.appSlug}`, a));
        }

        if (savedActive) {
          this.activeUsername = savedActive;
        }
      } catch (e) {
        console.warn('Could not load user ownership from localStorage:', e);
      }
    }
  }

  private persist() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem('lumi_users', JSON.stringify(Array.from(this.usersMap.values())));
        window.localStorage.setItem('lumi_apps', JSON.stringify(Array.from(this.appsMap.values())));
        window.localStorage.setItem('lumi_active_user', this.activeUsername);
      } catch (e) {
        console.warn('Could not persist user ownership state:', e);
      }
    }
  }

  public getActiveUser(): UserProfile {
    return this.getUser(this.activeUsername) || DEFAULT_USERS[0];
  }

  public setActiveUser(username: string): void {
    const handle = LumiUrlSchema.normalizeUsername(username);
    if (this.usersMap.has(handle)) {
      this.activeUsername = handle;
      this.persist();
    }
  }

  public getUser(username: string): UserProfile | null {
    const handle = LumiUrlSchema.normalizeUsername(username);
    return this.usersMap.get(handle) || null;
  }

  public getAllUsers(): UserProfile[] {
    return Array.from(this.usersMap.values());
  }

  public getPublicApps(): AppOwnership[] {
    return Array.from(this.appsMap.values()).filter((app) => app.visibility === 'public');
  }

  public getAppsByOwner(ownerUsername: string, viewerUsername?: string): AppOwnership[] {
    const handle = LumiUrlSchema.normalizeUsername(ownerUsername);
    const viewer = viewerUsername ? LumiUrlSchema.normalizeUsername(viewerUsername) : null;
    const isOwner = viewer === handle;

    return Array.from(this.appsMap.values()).filter((app) => {
      if (app.ownerUsername !== handle) return false;
      if (isOwner) return true;
      if (app.visibility === 'public' || app.visibility === 'unlisted') return true;
      return false;
    });
  }

  public getAppBySlug(ownerUsername: string, appSlug: string): AppOwnership | null {
    const handle = LumiUrlSchema.normalizeUsername(ownerUsername);
    const slug = LumiUrlSchema.slugifyAppSlug(appSlug);
    const key = `${handle}/${slug}`;

    if (this.appsMap.has(key)) {
      return this.appsMap.get(key)!;
    }

    for (const app of this.appsMap.values()) {
      if (app.appSlug === slug) {
        return app;
      }
    }

    return null;
  }

  public createOwnedApp(params: {
    title: string;
    description?: string;
    ownerUsername?: string;
    visibility?: AppVisibility;
    tags?: string[];
  }): AppOwnership {
    const owner = this.getUser(params.ownerUsername || this.activeUsername) || this.getActiveUser();
    const cleanTitle = IncrementalCodeModifier.extractCleanPrompt(params.title);
    const cleanDesc = params.description
      ? IncrementalCodeModifier.extractCleanPrompt(params.description)
      : `Playable ${cleanTitle} created by @${owner.username}`;
    const appSlug = LumiUrlSchema.slugifyAppSlug(cleanTitle);
    const appId = `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newApp: AppOwnership = {
      appId,
      appSlug,
      title: cleanTitle,
      description: cleanDesc,
      ownerUsername: owner.username,
      ownerDisplayName: owner.displayName,
      ownerAvatarUrl: owner.avatarUrl,
      visibility: params.visibility || 'public',
      starsCount: 0,
      forksCount: 0,
      passesCount: 1,
      currentPassId: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: params.tags || ['Vibecoded', 'LUMI'],
    };

    const key = `${owner.username}/${appSlug}`;
    this.appsMap.set(key, newApp);

    owner.stats.totalApps += 1;
    this.usersMap.set(owner.username, owner);

    this.persist();
    return newApp;
  }

  public transferOwnership(
    appSlug: string,
    currentOwnerUsername: string,
    newOwnerUsername: string
  ): { success: boolean; error?: string; app?: AppOwnership } {
    const currentHandle = LumiUrlSchema.normalizeUsername(currentOwnerUsername);
    const newHandle = LumiUrlSchema.normalizeUsername(newOwnerUsername);

    const validation = LumiUrlSchema.validateUsername(newHandle);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const appKey = `${currentHandle}/${appSlug}`;
    const app = this.appsMap.get(appKey);
    if (!app) {
      return { success: false, error: 'App not found under current owner.' };
    }

    const targetUser = this.getUser(newHandle);
    if (!targetUser) {
      return { success: false, error: `Target user '@${newHandle}' does not exist.` };
    }

    this.appsMap.delete(appKey);

    if (!app.transferHistory) {
      app.transferHistory = [];
    }
    app.transferHistory.push({
      fromUsername: currentHandle,
      toUsername: targetUser.username,
      transferredAt: Date.now(),
    });

    app.ownerUsername = targetUser.username;
    app.ownerDisplayName = targetUser.displayName;
    app.ownerAvatarUrl = targetUser.avatarUrl;
    app.updatedAt = Date.now();

    const newKey = `${targetUser.username}/${app.appSlug}`;
    this.appsMap.set(newKey, app);

    const oldOwner = this.getUser(currentHandle);
    if (oldOwner && oldOwner.stats.totalApps > 0) {
      oldOwner.stats.totalApps -= 1;
      this.usersMap.set(oldOwner.username, oldOwner);
    }
    targetUser.stats.totalApps += 1;
    this.usersMap.set(targetUser.username, targetUser);

    this.persist();
    return { success: true, app };
  }

  public addCollaborator(
    ownerUsername: string,
    appSlug: string,
    collaboratorUsername: string,
    role: 'editor' | 'viewer' = 'editor'
  ): AppOwnership | null {
    const app = this.getAppBySlug(ownerUsername, appSlug);
    if (!app) return null;

    const collabUser = this.getUser(collaboratorUsername);
    if (!collabUser) return null;

    if (!app.collaborators) {
      app.collaborators = [];
    }

    const existingIndex = app.collaborators.findIndex((c) => c.username === collabUser.username);
    if (existingIndex >= 0) {
      app.collaborators[existingIndex].role = role;
    } else {
      app.collaborators.push({
        username: collabUser.username,
        displayName: collabUser.displayName,
        avatarUrl: collabUser.avatarUrl,
        role,
        addedAt: Date.now(),
      });
    }

    app.updatedAt = Date.now();
    this.persist();
    return app;
  }

  public removeCollaborator(ownerUsername: string, appSlug: string, collaboratorUsername: string): AppOwnership | null {
    const app = this.getAppBySlug(ownerUsername, appSlug);
    if (!app || !app.collaborators) return null;

    const handle = LumiUrlSchema.normalizeUsername(collaboratorUsername);
    app.collaborators = app.collaborators.filter((c) => c.username !== handle);
    app.updatedAt = Date.now();
    this.persist();
    return app;
  }

  public toggleStarApp(ownerUsername: string, appSlug: string): AppOwnership | null {
    const app = this.getAppBySlug(ownerUsername, appSlug);
    if (!app) return null;

    app.starsCount += 1;
    app.updatedAt = Date.now();

    const owner = this.getUser(app.ownerUsername);
    if (owner) {
      owner.stats.totalStars += 1;
      this.usersMap.set(owner.username, owner);
    }

    this.persist();
    return app;
  }

  public forkApp(ownerUsername: string, appSlug: string, newOwnerUsername?: string): AppOwnership | null {
    const sourceApp = this.getAppBySlug(ownerUsername, appSlug);
    if (!sourceApp) return null;

    const targetOwner = this.getUser(newOwnerUsername || this.activeUsername) || this.getActiveUser();
    const newAppSlug = `${sourceApp.appSlug}-fork`;

    const forkedApp: AppOwnership = {
      appId: `app_fork_${Date.now()}`,
      appSlug: newAppSlug,
      title: `${sourceApp.title} (Fork)`,
      description: `Forked from @${sourceApp.ownerUsername}/${sourceApp.appSlug}: ${sourceApp.description}`,
      ownerUsername: targetOwner.username,
      ownerDisplayName: targetOwner.displayName,
      ownerAvatarUrl: targetOwner.avatarUrl,
      visibility: 'public',
      forkedFrom: {
        ownerUsername: sourceApp.ownerUsername,
        appSlug: sourceApp.appSlug,
        title: sourceApp.title,
      },
      starsCount: 0,
      forksCount: 0,
      passesCount: 1,
      currentPassId: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [...sourceApp.tags, 'Fork'],
    };

    sourceApp.forksCount += 1;
    this.appsMap.set(`${sourceApp.ownerUsername}/${sourceApp.appSlug}`, sourceApp);

    this.appsMap.set(`${targetOwner.username}/${newAppSlug}`, forkedApp);
    targetOwner.stats.totalForks += 1;
    targetOwner.stats.totalApps += 1;
    this.usersMap.set(targetOwner.username, targetOwner);

    this.persist();
    return forkedApp;
  }

  public updateVisibility(ownerUsername: string, appSlug: string, visibility: AppVisibility): AppOwnership | null {
    const app = this.getAppBySlug(ownerUsername, appSlug);
    if (!app) return null;

    app.visibility = visibility;
    app.updatedAt = Date.now();
    this.persist();
    return app;
  }

  public getForkTree(ownerUsername: string, appSlug: string): {
    current: AppOwnership;
    parent?: AppOwnership | null;
    children: AppOwnership[];
  } | null {
    const current = this.getAppBySlug(ownerUsername, appSlug);
    if (!current) return null;

    let parent: AppOwnership | null = null;
    if (current.forkedFrom) {
      parent = this.getAppBySlug(current.forkedFrom.ownerUsername, current.forkedFrom.appSlug);
    }

    const children = Array.from(this.appsMap.values()).filter(
      (a) => a.forkedFrom?.ownerUsername === current.ownerUsername && a.forkedFrom?.appSlug === current.appSlug
    );

    return { current, parent, children };
  }

  public getTrendingApps(): AppOwnership[] {
    return Array.from(this.appsMap.values())
      .filter((a) => a.visibility === 'public')
      .sort((a, b) => b.starsCount * 2 + b.forksCount * 3 - (a.starsCount * 2 + a.forksCount * 3));
  }

  public searchApps(query?: string, tag?: string): AppOwnership[] {
    const q = query ? query.toLowerCase().trim() : '';
    const t = tag ? tag.toLowerCase().trim() : '';

    return Array.from(this.appsMap.values()).filter((a) => {
      if (a.visibility !== 'public') return false;

      const matchesQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.ownerUsername.toLowerCase().includes(q) ||
        a.appSlug.toLowerCase().includes(q);

      const matchesTag = !t || a.tags.some((tag) => tag.toLowerCase() === t);

      return matchesQuery && matchesTag;
    });
  }

  public incrementAppViews(ownerUsername: string, appSlug: string): void {
    const app = this.getAppBySlug(ownerUsername, appSlug);
    if (!app) return;

    app.viewsCount = (app.viewsCount || 0) + 1;
    const owner = this.getUser(app.ownerUsername);
    if (owner) {
      owner.stats.totalViews += 1;
      this.usersMap.set(owner.username, owner);
    }
    this.persist();
  }

  // --------------------------------------------------------
  // Supabase Backend Integration Helpers
  // --------------------------------------------------------
  public async fetchUserProfileFromSupabase(username: string): Promise<UserProfile | null> {
    const handle = LumiUrlSchema.normalizeUsername(username);
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return this.getUser(handle);

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('*')
        .eq('username', handle)
        .maybeSingle();

      if (error || !data) return this.getUser(handle);

      const row = data as any;
      const userApps = await this.fetchAppsFromSupabase();
      const ownerApps = userApps.filter((a) => a.ownerUsername === handle);

      return {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        avatarUrl: row.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        bio: row.bio || '',
        website: row.website || '',
        github: row.github || '',
        joinedAt: new Date(row.created_at).getTime(),
        stats: {
          totalApps: ownerApps.length,
          totalStars: ownerApps.reduce((acc, a) => acc + (a.starsCount || 0), 0),
          totalForks: ownerApps.reduce((acc, a) => acc + (a.forksCount || 0), 0),
          totalViews: ownerApps.reduce((acc, a) => acc + (a.viewsCount || 0), 0),
        },
        badges: row.badges || ['VIBECODER'],
      };
    } catch {
      return this.getUser(handle);
    }
  }

  public async fetchAppBySlugFromSupabase(ownerUsername: string, appSlug: string): Promise<AppOwnership | null> {
    const handle = LumiUrlSchema.normalizeUsername(ownerUsername);
    const slug = LumiUrlSchema.slugifyAppSlug(appSlug);
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return this.getAppBySlug(handle, slug);

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('apps')
        .select('*')
        .eq('owner_username', handle)
        .eq('app_slug', slug)
        .maybeSingle();

      if (error || !data) return this.getAppBySlug(handle, slug);

      const row = data as any;
      return {
        appId: row.id,
        appSlug: row.app_slug,
        title: row.title,
        description: row.description || '',
        ownerUsername: row.owner_username,
        ownerDisplayName: row.owner_username,
        ownerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        visibility: row.visibility,
        themeConfig: row.theme_config as any,
        forkedFrom: row.forked_from as any,
        collaborators: row.collaborators as any,
        transferHistory: row.transfer_history as any,
        rootAppOrigin: row.root_app_origin as any,
        starsCount: row.stars_count,
        forksCount: row.forks_count,
        viewsCount: row.views_count,
        passesCount: row.passes_count,
        currentPassId: row.current_pass_id,
        createdAt: new Date(row.created_at).getTime(),
        updatedAt: new Date(row.updated_at).getTime(),
        tags: row.tags || [],
      };
    } catch {
      return this.getAppBySlug(handle, slug);
    }
  }

  public async incrementAppViewsInSupabase(appId: string): Promise<void> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return;

      const supabase = createClient();
      await (supabase as any).rpc('increment_app_views', { p_app_id: appId });
    } catch (e) {
      console.warn('Could not increment app views in Supabase:', e);
    }
  }

  public async starAppInSupabase(appId: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any).rpc('star_app', { p_app_id: appId });
      return !error;
    } catch {
      return false;
    }
  }

  public async unstarAppInSupabase(appId: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any).rpc('unstar_app', { p_app_id: appId });
      return !error;
    } catch {
      return false;
    }
  }

  public async transferAppInSupabase(appId: string, newOwnerUsername: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { data: newOwnerProfile } = await (supabase as any)
        .from('profiles')
        .select('*')
        .eq('username', newOwnerUsername)
        .maybeSingle();

      if (!newOwnerProfile) return false;

      const { error } = await (supabase as any)
        .from('apps')
        .update({
          owner_id: newOwnerProfile.id,
          owner_username: newOwnerProfile.username,
        })
        .eq('id', appId);

      return !error;
    } catch {
      return false;
    }
  }

  public async addCollaboratorInSupabase(appId: string, collaboratorUsername: string, role: 'editor' | 'viewer' = 'editor'): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { data: collabProfile } = await (supabase as any)
        .from('profiles')
        .select('*')
        .eq('username', collaboratorUsername)
        .maybeSingle();

      if (!collabProfile) return false;

      const { error } = await (supabase as any)
        .from('app_collaborators')
        .upsert({
          app_id: appId,
          user_id: collabProfile.id,
          role,
        });

      return !error;
    } catch {
      return false;
    }
  }

  public async removeCollaboratorInSupabase(appId: string, collaboratorUsername: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { data: collabProfile } = await (supabase as any)
        .from('profiles')
        .select('*')
        .eq('username', collaboratorUsername)
        .maybeSingle();

      if (!collabProfile) return false;

      const { error } = await (supabase as any)
        .from('app_collaborators')
        .delete()
        .eq('app_id', appId)
        .eq('user_id', collabProfile.id);

      return !error;
    } catch {
      return false;
    }
  }

  public async syncAppPassToSupabase(appId: string, passNumber: number, passTitle: string, buildspec: any, sourceFiles: any = {}): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any)
        .from('app_passes')
        .upsert({
          app_id: appId,
          pass_number: passNumber,
          pass_title: passTitle,
          buildspec,
          source_files: sourceFiles,
        });

      return !error;
    } catch {
      return false;
    }
  }

  public async fetchAppPassesFromSupabase(appId: string): Promise<any[]> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return [];

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('app_passes')
        .select('*')
        .eq('app_id', appId)
        .order('pass_number', { ascending: true });

      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  }

  public async addAppCommentToSupabase(appId: string, userId: string, username: string, commentText: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any)
        .from('app_comments')
        .insert({
          app_id: appId,
          user_id: userId,
          user_username: username,
          comment_text: commentText,
        });

      return !error;
    } catch {
      return false;
    }
  }

  public async fetchAppCommentsFromSupabase(appId: string): Promise<any[]> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return [];

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('app_comments')
        .select('*')
        .eq('app_id', appId)
        .order('created_at', { ascending: false });

      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  }

  public async recordAppDeploymentToSupabase(appId: string, ownerId: string, deploymentUrl: string, status: 'queued' | 'building' | 'live' | 'failed' = 'live', buildLogs: string = ''): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any)
        .from('app_deployments')
        .insert({
          app_id: appId,
          owner_id: ownerId,
          deployment_url: deploymentUrl,
          status,
          build_logs: buildLogs,
        });

      return !error;
    } catch {
      return false;
    }
  }

  public async fetchAppsFromSupabase(): Promise<AppOwnership[]> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return this.getPublicApps();

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('apps')
        .select('*')
        .order('created_at', { ascending: false });

      if (error || !data) return this.getPublicApps();

      return (data as any[]).map((row) => ({
        appId: row.id,
        appSlug: row.app_slug,
        title: row.title,
        description: row.description || '',
        ownerUsername: row.owner_username,
        ownerDisplayName: row.owner_username,
        ownerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        visibility: row.visibility,
        themeConfig: row.theme_config as any,
        forkedFrom: row.forked_from as any,
        collaborators: row.collaborators as any,
        transferHistory: row.transfer_history as any,
        rootAppOrigin: row.root_app_origin as any,
        starsCount: row.stars_count,
        forksCount: row.forks_count,
        viewsCount: row.views_count,
        passesCount: row.passes_count,
        currentPassId: row.current_pass_id,
        createdAt: new Date(row.created_at).getTime(),
        updatedAt: new Date(row.updated_at).getTime(),
        tags: row.tags || [],
      }));
    } catch {
      return this.getPublicApps();
    }
  }

  public async syncAppToSupabase(app: AppOwnership, ownerId: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any).from('apps').upsert({
        app_slug: app.appSlug,
        owner_id: ownerId,
        owner_username: app.ownerUsername,
        title: app.title,
        description: app.description,
        visibility: app.visibility,
        theme_config: (app.themeConfig || {}) as any,
        forked_from: (app.forkedFrom || null) as any,
        collaborators: (app.collaborators || []) as any,
        transfer_history: (app.transferHistory || []) as any,
        root_app_origin: (app.rootAppOrigin || null) as any,
        stars_count: app.starsCount,
        forks_count: app.forksCount,
        views_count: app.viewsCount || 0,
        passes_count: app.passesCount,
        current_pass_id: app.currentPassId,
        tags: app.tags,
      });

      return !error;
    } catch {
      return false;
    }
  }
}

export const userOwnershipService = new UserOwnershipService();

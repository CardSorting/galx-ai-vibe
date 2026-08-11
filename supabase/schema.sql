-- ====================================================================
-- GALX-AI ENTERPRISE SUPABASE DATABASE SCHEMA
-- World-class PostgreSQL architecture for app ownership, AI sessions,
-- domain mappings, collaborator access control, discovery card choices,
-- guided spec histories, app comments, deployment logs, and activity feeds.
-- ====================================================================

-- Enable required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- --------------------------------------------------------------------
-- 1. UTILITY TRIGGER FUNCTION: AUTO-UPDATE updated_at TIMESTAMP
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- 2. PROFILES TABLE (Extends auth.users)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  bio TEXT DEFAULT '',
  website TEXT DEFAULT '',
  github TEXT DEFAULT '',
  badges TEXT[] DEFAULT ARRAY['VIBECODER']::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- --------------------------------------------------------------------
-- 3. AUTOMATIC PROFILE CREATION TRIGGER ON AUTH SIGNUP
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  raw_username TEXT;
  clean_username TEXT;
BEGIN
  raw_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'preferred_username',
    SPLIT_PART(NEW.email, '@', 1)
  );

  clean_username := LOWER(REGEXP_REPLACE(raw_username, '[^a-zA-Z0-9_]', '_', 'g'));

  IF EXISTS (SELECT 1 FROM public.profiles WHERE username = clean_username) THEN
    clean_username := clean_username || '_' || SUBSTRING(NEW.id::text FROM 1 FOR 4);
  END IF;

  INSERT INTO public.profiles (id, username, display_name, avatar_url, bio)
  VALUES (
    NEW.id,
    clean_username,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', raw_username),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'),
    'Vibecoding retroactive web apps with GALX-AI.'
  )
  ON CONFLICT (id) DO UPDATE SET
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- --------------------------------------------------------------------
-- 4. APPS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.apps (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_slug TEXT NOT NULL,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  owner_username TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  visibility TEXT CHECK (visibility IN ('public', 'private', 'unlisted')) DEFAULT 'public' NOT NULL,
  theme_config JSONB DEFAULT '{"accentColor": "#f59e0b", "glassOpacity": 0.8, "fontFamily": "Inter"}'::jsonb,
  forked_from JSONB, -- { owner_username, app_slug, title }
  root_app_origin JSONB, -- { owner_username, app_slug }
  stars_count INT DEFAULT 0 NOT NULL,
  forks_count INT DEFAULT 0 NOT NULL,
  views_count INT DEFAULT 0 NOT NULL,
  passes_count INT DEFAULT 0 NOT NULL,
  current_pass_id INT DEFAULT 1 NOT NULL,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT unique_owner_app_slug UNIQUE (owner_username, app_slug)
);

ALTER TABLE public.apps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public & unlisted apps viewable by all, private by owner"
  ON public.apps FOR SELECT USING (visibility IN ('public', 'unlisted') OR auth.uid() = owner_id);

CREATE POLICY "Users can create apps as owner"
  ON public.apps FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update apps"
  ON public.apps FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete apps"
  ON public.apps FOR DELETE USING (auth.uid() = owner_id);

CREATE TRIGGER trigger_apps_updated_at
  BEFORE UPDATE ON public.apps
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- --------------------------------------------------------------------
-- 5. APP STARS / FAVORITES TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_stars (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT unique_app_user_star UNIQUE (app_id, user_id)
);

ALTER TABLE public.app_stars ENABLE ROW LEVEL SECURITY;

CREATE POLICY "App stars viewable by everyone" ON public.app_stars FOR SELECT USING (true);
CREATE POLICY "Users can star apps" ON public.app_stars FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unstar apps" ON public.app_stars FOR DELETE USING (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 6. APP COLLABORATORS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_collaborators (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('editor', 'viewer', 'admin')) DEFAULT 'editor' NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT unique_app_user_collaborator UNIQUE (app_id, user_id)
);

ALTER TABLE public.app_collaborators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Collaborators viewable if app viewable"
  ON public.app_collaborators FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.apps 
      WHERE apps.id = app_collaborators.app_id 
        AND (apps.visibility IN ('public', 'unlisted') OR apps.owner_id = auth.uid())
    )
  );

CREATE POLICY "App owners can manage collaborators"
  ON public.app_collaborators FOR ALL USING (
    EXISTS (SELECT 1 FROM public.apps WHERE apps.id = app_collaborators.app_id AND apps.owner_id = auth.uid())
  );

-- --------------------------------------------------------------------
-- 7. APP OWNERSHIP TRANSFERS AUDIT TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_transfers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  from_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  to_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  from_username TEXT NOT NULL,
  to_username TEXT NOT NULL,
  transferred_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.app_transfers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Transfers viewable by participating users or owners"
  ON public.app_transfers FOR SELECT USING (
    auth.uid() = from_user_id OR auth.uid() = to_user_id
  );

-- --------------------------------------------------------------------
-- 8. CUSTOM DOMAINS REGISTRY TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_domains (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  hostname TEXT UNIQUE NOT NULL,
  target_username TEXT NOT NULL,
  target_app_slug TEXT,
  app_id UUID REFERENCES public.apps(id) ON DELETE SET NULL,
  is_verified BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.app_domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "App domains viewable by everyone" ON public.app_domains FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create domain mappings" ON public.app_domains FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Domain owners can delete domain mappings" ON public.app_domains FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.username = app_domains.target_username)
);

-- --------------------------------------------------------------------
-- 9. APP PASSES & BUILDSPECS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_passes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  pass_number INT NOT NULL,
  pass_title TEXT NOT NULL,
  buildspec JSONB NOT NULL,
  source_files JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT unique_app_pass UNIQUE (app_id, pass_number)
);

ALTER TABLE public.app_passes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "App passes viewable if app is viewable"
  ON public.app_passes FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.apps 
      WHERE apps.id = app_passes.app_id 
        AND (apps.visibility IN ('public', 'unlisted') OR apps.owner_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert app passes for their own apps"
  ON public.app_passes FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.apps 
      WHERE apps.id = app_passes.app_id AND apps.owner_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------
-- 10. AGENT SESSIONS TABLE (LUMI AI Vibecoding Sessions)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.agent_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE,
  phase TEXT CHECK (phase IN ('voice', 'conversation', 'app_stage')) DEFAULT 'voice' NOT NULL,
  pass_number INT DEFAULT 1 NOT NULL,
  buildspec JSONB NOT NULL,
  messages JSONB DEFAULT '[]'::jsonb,
  pass_snapshots JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.agent_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agent sessions viewable by session owner or public"
  ON public.agent_sessions FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);

CREATE POLICY "Users can manage their agent sessions"
  ON public.agent_sessions FOR ALL USING (user_id IS NULL OR auth.uid() = user_id);

CREATE TRIGGER trigger_agent_sessions_updated_at
  BEFORE UPDATE ON public.agent_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- --------------------------------------------------------------------
-- 11. USER DISCOVERY SELECTIONS TABLE (Card Sorting Engine)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_discovery_selections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  concept_option JSONB,
  theme_option JSONB,
  action_option JSONB,
  superpower_option JSONB,
  compiled_prompt TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.user_discovery_selections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User discovery selections viewable by owner or session"
  ON public.user_discovery_selections FOR SELECT USING (true);

CREATE POLICY "Users can insert discovery selections"
  ON public.user_discovery_selections FOR INSERT WITH CHECK (true);

-- --------------------------------------------------------------------
-- 12. GUIDED SPEC HISTORY TABLE (Auto Agency Engine)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.guided_spec_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  completeness_percent INT DEFAULT 0 NOT NULL,
  collected_specs JSONB DEFAULT '[]'::jsonb,
  living_markdown TEXT DEFAULT '' NOT NULL,
  breadboard_spec JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.guided_spec_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guided specs viewable by everyone" ON public.guided_spec_history FOR SELECT USING (true);
CREATE POLICY "Users can insert guided spec records" ON public.guided_spec_history FOR INSERT WITH CHECK (true);

-- --------------------------------------------------------------------
-- 13. APP COMMENTS TABLE (Community Social Interactions)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  user_username TEXT NOT NULL,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.app_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "App comments viewable by everyone" ON public.app_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments" ON public.app_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Comment owners can delete their comments" ON public.app_comments FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER trigger_app_comments_updated_at
  BEFORE UPDATE ON public.app_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- --------------------------------------------------------------------
-- 14. APP DEPLOYMENTS LOG TABLE (WebContainer / Cloud Hosting Log)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_deployments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  deployment_url TEXT NOT NULL,
  status TEXT CHECK (status IN ('queued', 'building', 'live', 'failed')) DEFAULT 'live' NOT NULL,
  build_logs TEXT DEFAULT '',
  deployed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.app_deployments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "App deployments viewable if app is viewable"
  ON public.app_deployments FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.apps 
      WHERE apps.id = app_deployments.app_id 
        AND (apps.visibility IN ('public', 'unlisted') OR apps.owner_id = auth.uid())
    )
  );

CREATE POLICY "App owners can create deployment records"
  ON public.app_deployments FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- --------------------------------------------------------------------
-- 15. USER ACTIVITY LOGS TABLE (User Profile Feed & Event Audit)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_activity_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  username TEXT NOT NULL,
  event_type TEXT CHECK (event_type IN ('created', 'forked', 'starred', 'transferred', 'commented')) NOT NULL,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE,
  app_slug TEXT,
  title TEXT NOT NULL,
  detail TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User activity logs viewable by everyone" ON public.user_activity_logs FOR SELECT USING (true);
CREATE POLICY "Users can record activity logs" ON public.user_activity_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 16. ATOMIC RPC FUNCTIONS (Views, Stars, Transfers)
-- --------------------------------------------------------------------

-- Atomic view increment
CREATE OR REPLACE FUNCTION public.increment_app_views(p_app_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.apps
  SET views_count = views_count + 1
  WHERE id = p_app_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Atomic app star toggle
CREATE OR REPLACE FUNCTION public.star_app(p_app_id UUID)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to star apps';
  END IF;

  INSERT INTO public.app_stars (app_id, user_id)
  VALUES (p_app_id, v_user_id)
  ON CONFLICT DO NOTHING;

  UPDATE public.apps
  SET stars_count = (SELECT COUNT(*) FROM public.app_stars WHERE app_id = p_app_id)
  WHERE id = p_app_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.unstar_app(p_app_id UUID)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to unstar apps';
  END IF;

  DELETE FROM public.app_stars
  WHERE app_id = p_app_id AND user_id = v_user_id;

  UPDATE public.apps
  SET stars_count = (SELECT COUNT(*) FROM public.app_stars WHERE app_id = p_app_id)
  WHERE id = p_app_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- 17. VIEWS FOR AGGREGATE METRICS & TRENDING ALGORITHM
-- --------------------------------------------------------------------

-- User Stats Summary View
CREATE OR REPLACE VIEW public.user_stats_view AS
SELECT 
  p.id AS user_id,
  p.username,
  COUNT(DISTINCT a.id) AS total_apps,
  COALESCE(SUM(a.stars_count), 0) AS total_stars,
  COALESCE(SUM(a.forks_count), 0) AS total_forks,
  COALESCE(SUM(a.views_count), 0) AS total_views
FROM public.profiles p
LEFT JOIN public.apps a ON a.owner_id = p.id
GROUP BY p.id, p.username;

-- Trending Apps Scoring View
CREATE OR REPLACE VIEW public.trending_apps_view AS
SELECT 
  a.*,
  (a.stars_count * 3 + a.forks_count * 5 + a.views_count * 0.1) AS trending_score
FROM public.apps a
WHERE a.visibility = 'public'
ORDER BY trending_score DESC;

-- --------------------------------------------------------------------
-- 18. PERFORMANCE INDEXES
-- --------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_apps_owner_id ON public.apps(owner_id);
CREATE INDEX IF NOT EXISTS idx_apps_owner_slug ON public.apps(owner_username, app_slug);
CREATE INDEX IF NOT EXISTS idx_apps_visibility ON public.apps(visibility);
CREATE INDEX IF NOT EXISTS idx_app_stars_app_user ON public.app_stars(app_id, user_id);
CREATE INDEX IF NOT EXISTS idx_app_domains_hostname ON public.app_domains(hostname);
CREATE INDEX IF NOT EXISTS idx_agent_sessions_session_id ON public.agent_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_app_comments_app_id ON public.app_comments(app_id);
CREATE INDEX IF NOT EXISTS idx_app_deployments_app_id ON public.app_deployments(app_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_user_id ON public.user_activity_logs(user_id);

-- --------------------------------------------------------------------
-- 19. SEED DEFAULT DATA
-- --------------------------------------------------------------------
INSERT INTO public.app_domains (hostname, target_username, target_app_slug, is_verified)
VALUES
  ('alex.galx.ai', 'alex_dev', NULL, true),
  ('retro-canvas.alex.galx.ai', 'alex_dev', 'retro-canvas-game', true),
  ('sara.galx.ai', 'sara_vibes', NULL, true)
ON CONFLICT (hostname) DO NOTHING;

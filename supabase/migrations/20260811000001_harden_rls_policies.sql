-- ====================================================================
-- MIGRATION: 20260811000001_harden_rls_policies.sql
-- Paranoid Security Hardening & Plan-Cached RLS Optimization
-- Enforces FORCE ROW LEVEL SECURITY and (SELECT auth.uid()) plan caching.
-- ====================================================================

BEGIN;

-- --------------------------------------------------------------------
-- 1. FORCE ROW LEVEL SECURITY ON ALL PUBLIC TABLES
-- --------------------------------------------------------------------
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.apps FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_stars FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_collaborators FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_transfers FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_domains FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_passes FORCE ROW LEVEL SECURITY;
ALTER TABLE public.agent_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_discovery_selections FORCE ROW LEVEL SECURITY;
ALTER TABLE public.guided_spec_history FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_comments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.app_deployments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity_logs FORCE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- 2. RE-CREATE PROFILES RLS POLICIES WITH PLAN CACHING
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING ((SELECT auth.uid()) = id);

-- --------------------------------------------------------------------
-- 3. RE-CREATE APPS RLS POLICIES WITH PLAN CACHING
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Public & unlisted apps viewable by all, private by owner" ON public.apps;
DROP POLICY IF EXISTS "Users can create apps as owner" ON public.apps;
DROP POLICY IF EXISTS "Owners can update apps" ON public.apps;
DROP POLICY IF EXISTS "Owners can delete apps" ON public.apps;

CREATE POLICY "Public & unlisted apps viewable by all, private by owner"
  ON public.apps FOR SELECT USING (visibility IN ('public', 'unlisted') OR (SELECT auth.uid()) = owner_id);

CREATE POLICY "Users can create apps as owner"
  ON public.apps FOR INSERT WITH CHECK ((SELECT auth.uid()) = owner_id);

CREATE POLICY "Owners can update apps"
  ON public.apps FOR UPDATE USING ((SELECT auth.uid()) = owner_id);

CREATE POLICY "Owners can delete apps"
  ON public.apps FOR DELETE USING ((SELECT auth.uid()) = owner_id);

-- --------------------------------------------------------------------
-- 4. RE-CREATE APP STARS RLS POLICIES WITH PLAN CACHING
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can star apps" ON public.app_stars;
DROP POLICY IF EXISTS "Users can unstar apps" ON public.app_stars;

CREATE POLICY "Users can star apps" ON public.app_stars FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can unstar apps" ON public.app_stars FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- --------------------------------------------------------------------
-- 5. RE-CREATE AGENT SESSIONS RLS POLICIES WITH GRANULAR CONTROL
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Agent sessions viewable by session owner or public" ON public.agent_sessions;
DROP POLICY IF EXISTS "Users can manage their agent sessions" ON public.agent_sessions;

CREATE POLICY "Agent sessions select policy"
  ON public.agent_sessions FOR SELECT USING (user_id IS NULL OR (SELECT auth.uid()) = user_id);

CREATE POLICY "Agent sessions insert policy"
  ON public.agent_sessions FOR INSERT WITH CHECK (user_id IS NULL OR (SELECT auth.uid()) = user_id);

CREATE POLICY "Agent sessions update policy"
  ON public.agent_sessions FOR UPDATE USING (user_id IS NULL OR (SELECT auth.uid()) = user_id);

CREATE POLICY "Agent sessions delete policy"
  ON public.agent_sessions FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- --------------------------------------------------------------------
-- 6. RE-CREATE APP COMMENTS RLS POLICIES WITH PLAN CACHING
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can create comments" ON public.app_comments;
DROP POLICY IF EXISTS "Comment owners can delete their comments" ON public.app_comments;

CREATE POLICY "Authenticated users can create comments"
  ON public.app_comments FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Comment owners can delete their comments"
  ON public.app_comments FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- --------------------------------------------------------------------
-- 7. RE-CREATE USER ACTIVITY LOGS POLICIES WITH PLAN CACHING
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can record activity logs" ON public.user_activity_logs;

CREATE POLICY "Users can record activity logs"
  ON public.user_activity_logs FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

COMMIT;

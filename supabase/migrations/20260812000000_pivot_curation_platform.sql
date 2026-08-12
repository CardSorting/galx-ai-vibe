BEGIN;

-- ====================================================================
-- 1. PROFILES TABLE: ADD ROLE COLUMN FOR ADMIN PRIVILEGES
-- ====================================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT CHECK (role IN ('admin', 'user')) DEFAULT 'user' NOT NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ====================================================================
-- 2. APP BOOKMARKS TABLE FOR STANDARD USERS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.app_bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  app_id UUID REFERENCES public.apps(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_app_user_bookmark UNIQUE (app_id, user_id)
);

-- RLS Enforcement
ALTER TABLE public.app_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_bookmarks FORCE ROW LEVEL SECURITY;

-- Explicit RLS Policies
DROP POLICY IF EXISTS "App bookmarks viewable by bookmark owner" ON public.app_bookmarks;
CREATE POLICY "App bookmarks viewable by bookmark owner"
  ON public.app_bookmarks FOR SELECT
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can bookmark apps for themselves" ON public.app_bookmarks;
CREATE POLICY "Users can bookmark apps for themselves"
  ON public.app_bookmarks FOR INSERT
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON public.app_bookmarks;
CREATE POLICY "Users can delete their own bookmarks"
  ON public.app_bookmarks FOR DELETE
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update their own bookmark notes" ON public.app_bookmarks;
CREATE POLICY "Users can update their own bookmark notes"
  ON public.app_bookmarks FOR UPDATE
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_app_bookmarks_user_id ON public.app_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_app_bookmarks_app_id ON public.app_bookmarks(app_id);
CREATE INDEX IF NOT EXISTS idx_app_bookmarks_user_app ON public.app_bookmarks(user_id, app_id);

-- ====================================================================
-- 3. APPS TABLE: ADD SANDBOX & CURATION FIELDS
-- ====================================================================
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS sandbox_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS sandbox_type TEXT CHECK (sandbox_type IN ('iframe_url', 'html_bundle', 'r2_sandbox', 'react_component')) DEFAULT 'iframe_url' NOT NULL,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false NOT NULL,
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General' NOT NULL,
  ADD COLUMN IF NOT EXISTS cover_image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS html_content TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_apps_category ON public.apps(category);
CREATE INDEX IF NOT EXISTS idx_apps_is_featured ON public.apps(is_featured);

-- Update RLS for apps table: allow admins or owners to create, update, delete apps
DROP POLICY IF EXISTS "Admins or owners can insert apps" ON public.apps;
CREATE POLICY "Admins or owners can insert apps"
  ON public.apps FOR INSERT
  WITH CHECK (
    owner_id = (SELECT auth.uid()) OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')
  );

DROP POLICY IF EXISTS "Admins or owners can update apps" ON public.apps;
CREATE POLICY "Admins or owners can update apps"
  ON public.apps FOR UPDATE
  USING (
    owner_id = (SELECT auth.uid()) OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')
  );

DROP POLICY IF EXISTS "Admins or owners can delete apps" ON public.apps;
CREATE POLICY "Admins or owners can delete apps"
  ON public.apps FOR DELETE
  USING (
    owner_id = (SELECT auth.uid()) OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin')
  );

-- ====================================================================
-- 4. ATOMIC BOOKMARK RPC FUNCTION
-- ====================================================================
CREATE OR REPLACE FUNCTION public.toggle_app_bookmark(p_app_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_exists BOOLEAN;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to bookmark apps';
  END IF;

  SELECT EXISTS(
    SELECT 1 FROM public.app_bookmarks
    WHERE app_id = p_app_id AND user_id = v_user_id
  ) INTO v_exists;

  IF v_exists THEN
    DELETE FROM public.app_bookmarks
    WHERE app_id = p_app_id AND user_id = v_user_id;
    RETURN FALSE;
  ELSE
    INSERT INTO public.app_bookmarks (app_id, user_id)
    VALUES (p_app_id, v_user_id)
    ON CONFLICT (app_id, user_id) DO NOTHING;
    RETURN TRUE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;

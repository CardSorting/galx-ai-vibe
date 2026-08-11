-- ====================================================================
-- LOCAL SANDBOX SEED DATA
-- Test user accounts & mock entries for local RLS isolation testing
-- ====================================================================

-- 1. Create Mock Auth Users for Local Sandbox Testing
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
VALUES 
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'user_a@example.com', '$2a$10$abcdefghijklmnopqrstuu', now(), '{"provider":"email","providers":["email"]}', '{"display_name":"User Alpha"}', now(), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'user_b@example.com', '$2a$10$abcdefghijklmnopqrstuu', now(), '{"provider":"email","providers":["email"]}', '{"display_name":"User Beta"}', now(), now(), 'authenticated', 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- 2. Mock Profiles
INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, badges)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'useralpha', 'User Alpha', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', 'Founder & Builder', ARRAY['PRO', 'VIBECODER']::TEXT[]),
  ('00000000-0000-0000-0000-000000000002', 'userbeta', 'User Beta', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d', 'Design Strategist', ARRAY['VIBECODER']::TEXT[])
ON CONFLICT (id) DO NOTHING;

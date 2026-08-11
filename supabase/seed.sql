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

-- 3. Mock Multi-Turn & Branched Agent Sessions
INSERT INTO public.agent_sessions (
  id, session_id, user_id, phase, pass_number, buildspec, messages, context_window, context_summary, active_turn_index, token_budget_usage, turn_snapshots, branch_id, parent_session_id, branch_name, hierarchical_memory, context_telemetry, prompt_cache_metadata, context_dsl_policy, dsl_execution_metrics, cas_code_pointers, vfs_diff_ledger
)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    'session_user_a_multi_turn',
    '00000000-0000-0000-0000-000000000001',
    'conversation',
    2,
    '{"id":"session_user_a_multi_turn","readiness":{"coveragePercent":85,"status":"ready"}}'::jsonb,
    '[{"id":"m1","sender":"user","text":"Build 3D particle game"},{"id":"m2","sender":"ai","text":"Created retro particle game"}]'::jsonb,
    '[{"role":"user","content":"Build 3D particle game","turn":1},{"role":"assistant","content":"Created retro particle game","turn":1}]'::jsonb,
    'User Alpha initial concept: 3D particle game.',
    2,
    '{"totalTokens":420,"promptTokens":300,"responseTokens":120}'::jsonb,
    '{}'::jsonb,
    'main',
    NULL,
    'main',
    '{"shortTerm":[],"episodic":[],"systemic":{"concept":"3D particle game","confirmedRequirements":["3D particle stage"],"nonGoals":[]}}'::jsonb,
    '{"compressionRatio":1.4,"cacheHitRatio":0.85,"turnLatencyMs":140}'::jsonb,
    '{"cachedTokens":280,"isCacheHit":true}'::jsonb,
    'SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)',
    '{"tokensSavedByDsl":320,"appliedCodeStrategy":"verbatim","activeSections":4}'::jsonb,
    '{"1":{"htmlHash":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","jsHash":"a1b2c3d4e5f60718293a4b5c6d7e8f901234567890abcdef1234567890abcdef","cssHash":"f5e6d7c8b9a01234567890abcdef1234567890abcdef1234567890abcdef1234"}}'::jsonb,
    '[]'::jsonb
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'session_user_b_multi_turn',
    '00000000-0000-0000-0000-000000000002',
    'conversation',
    1,
    '{"id":"session_user_b_multi_turn","readiness":{"coveragePercent":60,"status":"ready"}}'::jsonb,
    '[{"id":"mb1","sender":"user","text":"Build audio synth studio"}]'::jsonb,
    '[{"role":"user","content":"Build audio synth studio","turn":1}]'::jsonb,
    'User Beta initial concept: Audio synth studio.',
    1,
    '{"totalTokens":180,"promptTokens":120,"responseTokens":60}'::jsonb,
    '{}'::jsonb,
    'main',
    NULL,
    'main',
    '{"shortTerm":[],"episodic":[],"systemic":{"concept":"Audio synth studio","confirmedRequirements":["Audio visualizer"],"nonGoals":[]}}'::jsonb,
    '{"compressionRatio":1.0,"cacheHitRatio":0.0,"turnLatencyMs":180}'::jsonb,
    '{"cachedTokens":0,"isCacheHit":false}'::jsonb,
    'SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)',
    '{"tokensSavedByDsl":0,"appliedCodeStrategy":"verbatim","activeSections":4}'::jsonb,
    '{"1":{"htmlHash":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}}'::jsonb,
    '[]'::jsonb
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'session_user_a_branch_explore',
    '00000000-0000-0000-0000-000000000001',
    'conversation',
    2,
    '{"id":"session_user_a_branch_explore","readiness":{"coveragePercent":85,"status":"ready"}}'::jsonb,
    '[{"id":"m1","sender":"user","text":"Build 3D particle game"}]'::jsonb,
    '[{"role":"user","content":"Build 3D particle game","turn":1}]'::jsonb,
    'Forked branch exploring cyberpunk theme.',
    2,
    '{"totalTokens":200,"promptTokens":150,"responseTokens":50}'::jsonb,
    '{}'::jsonb,
    'branch_cyberpunk',
    'session_user_a_multi_turn',
    'explore/cyberpunk',
    '{"shortTerm":[],"episodic":[],"systemic":{"concept":"3D particle game","confirmedRequirements":["Cyberpunk glow theme"],"nonGoals":[]}}'::jsonb,
    '{"compressionRatio":1.2,"cacheHitRatio":0.90,"turnLatencyMs":110}'::jsonb,
    '{"cachedTokens":140,"isCacheHit":true}'::jsonb,
    'SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)',
    '{"tokensSavedByDsl":180,"appliedCodeStrategy":"verbatim","activeSections":4}'::jsonb,
    '{"1":{"htmlHash":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}}'::jsonb,
    '[]'::jsonb
  )
ON CONFLICT (session_id) DO NOTHING;

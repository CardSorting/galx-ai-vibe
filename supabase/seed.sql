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
INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, badges, role)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'useralpha', 'User Alpha (Admin)', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', 'Platform Admin & Lead Curator', ARRAY['ADMIN', 'CURATOR']::TEXT[], 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'userbeta', 'User Beta', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d', 'Design Explorer & Reviewer', ARRAY['EXPLORER']::TEXT[], 'user')
ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;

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

-- 4. Mock User Subscriptions Matrix
INSERT INTO public.user_subscriptions (
  id, user_id, plan_id, billing_cycle, status, current_period_start, current_period_end
)
VALUES
  (
    'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1',
    '00000000-0000-0000-0000-000000000001',
    'pro',
    'annual',
    'active',
    now(),
    now() + interval '1 year'
  ),
  (
    'b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2',
    '00000000-0000-0000-0000-000000000002',
    'starter',
    'monthly',
    'active',
    now(),
    now() + interval '1 month'
  )
ON CONFLICT (user_id) DO NOTHING;

-- 5. Mock User Usage Ledger
INSERT INTO public.user_usage_ledger (
  id, user_id, monthly_build_count, monthly_build_limit, active_apps_count, active_apps_limit, custom_domains_count, custom_domains_limit, storage_used_bytes, storage_limit_bytes
)
VALUES
  (
    'c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3',
    '00000000-0000-0000-0000-000000000001',
    42,
    500,
    5,
    50,
    1,
    5,
    1258291200, -- 1.2 GB
    10737418240 -- 10 GB
  ),
  (
    'd4d4d4d4-d4d4-d4d4-d4d4-d4d4d4d4d4d4',
    '00000000-0000-0000-0000-000000000002',
    2,
    10,
    1,
    3,
    0,
    0,
    52428800, -- 50 MB
    524288000 -- 500 MB
  )
ON CONFLICT (user_id) DO NOTHING;

-- 6. Mock Usage Events Time-Series Log
INSERT INTO public.usage_events_log (
  id, user_id, metric_name, units_consumed, metadata, created_at
)
VALUES
  (
    'e5e5e5e5-e5e5-e5e5-e5e5-e5e5e5e5e5e5',
    '00000000-0000-0000-0000-000000000001',
    'build_credit',
    1,
    '{"sessionId":"session_user_a_multi_turn","prompt":"Build 3D particle game"}'::jsonb,
    now() - interval '2 days'
  ),
  (
    'f6f6f6f6-f6f6-f6f6-f6f6-f6f6f6f6f6f6',
    '00000000-0000-0000-0000-000000000002',
    'build_credit',
    1,
    '{"sessionId":"session_user_b_multi_turn","prompt":"Build audio synth studio"}'::jsonb,
    now() - interval '1 day'
  )
ON CONFLICT (id) DO NOTHING;

-- 7. Mock Usage Security Alerts
INSERT INTO public.usage_security_alerts (
  id, user_id, alert_type, severity, details, created_at
)
VALUES
  (
    '77777777-7777-7777-7777-777777777777',
    '00000000-0000-0000-0000-000000000002',
    'quota_exceeded',
    'medium',
    '{"attempted_units":1,"current_count":10,"limit":10}'::jsonb,
    now() - interval '1 hour'
  )
ON CONFLICT (id) DO NOTHING;

-- 8. Mock User Stripe Customers
INSERT INTO public.user_stripe_customers (
  id, user_id, stripe_customer_id, stripe_subscription_id, stripe_price_id, payment_status
)
VALUES
  (
    '88888888-8888-8888-8888-888888888888',
    '00000000-0000-0000-0000-000000000001',
    'cus_test_user_a_123',
    'sub_test_pro_annual_456',
    'price_pro_annual_15',
    'active'
  ),
  (
    '99999999-9999-9999-9999-999999999999',
    '00000000-0000-0000-0000-000000000002',
    'cus_test_user_b_789',
    'sub_test_starter_789',
    'price_starter_free',
    'active'
  )
ON CONFLICT (user_id) DO NOTHING;

-- 9. Mock Curated Apps Shipped by Admin
INSERT INTO public.apps (
  id, app_slug, owner_id, owner_username, title, description, visibility, category, is_featured, sandbox_url, sandbox_type, cover_image_url, stars_count, views_count, tags
)
VALUES
  (
    'a0000000-0000-0000-0000-000000000001',
    '3d-glitch-canvas-synth',
    '00000000-0000-0000-0000-000000000001',
    'useralpha',
    '3D WebGL Glitch Audio Visualizer',
    'Interactive WebGL shader canvas driven by real-time Web Audio API frequency spectrum analyzer.',
    'public',
    'Sound & Audio',
    true,
    'https://threejs.org/examples/webgl_geometry_cube.html',
    'iframe_url',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    24,
    480,
    ARRAY['ThreeJS', 'WebAudio', 'WebGL', 'Experimental']::TEXT[]
  ),
  (
    'a0000000-0000-0000-0000-000000000002',
    'quantum-ai-prompt-studio',
    '00000000-0000-0000-0000-000000000001',
    'useralpha',
    'Quantum AI Matrix Laboratory',
    'A high-performance interactive sandbox exploring latent vector space interpolations.',
    'public',
    'AI Tools',
    true,
    'https://example.com',
    'iframe_url',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    19,
    312,
    ARRAY['AI', 'Vectors', 'Embeddings']::TEXT[]
  ),
  (
    'a0000000-0000-0000-0000-000000000003',
    'retro-arcade-physics-engine',
    '00000000-0000-0000-0000-000000000001',
    'useralpha',
    'Retro Arcade Physics Simulation',
    'Custom 2D rigid body physics engine simulation written in TypeScript and rendered on Canvas.',
    'public',
    'Games',
    false,
    'https://example.com',
    'iframe_url',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
    12,
    195,
    ARRAY['Physics', '2D Engine', 'Canvas']::TEXT[]
  )
ON CONFLICT (id) DO NOTHING;

-- 10. Mock Bookmarks for Standard User
INSERT INTO public.app_bookmarks (
  id, app_id, user_id, notes
)
VALUES
  (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'Incredible visualizer effect!'
  )
ON CONFLICT (app_id, user_id) DO NOTHING;

-- 11. Mock Developer API Keys
INSERT INTO public.developer_api_keys (
  id, user_id, key_name, key_hash, key_prefix
)
VALUES
  (
    'c0000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'User Beta CLI Key',
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    'galx_dev_test'
  )
ON CONFLICT (id) DO NOTHING;

-- 12. Mock Developer Webhooks
INSERT INTO public.developer_webhooks (
  id, user_id, target_url, secret_token, event_types, is_active
)
VALUES
  (
    'd0000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'https://example.com/webhooks/galx',
    'whsec_test_secret_123',
    ARRAY['app.shipped', 'app.failed']::TEXT[],
    true
  )
ON CONFLICT (id) DO NOTHING;

-- 13. Mock Developer Webhook Logs
INSERT INTO public.developer_webhook_logs (
  id, webhook_id, user_id, event_type, target_url, payload, response_status, response_body, delivery_latency_ms, success
)
VALUES
  (
    'e0000000-0000-0000-0000-000000000001',
    'd0000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'app.shipped',
    'https://example.com/webhooks/galx',
    '{"event":"app.shipped","app_slug":"test-app","timestamp":"2026-08-12T10:00:00Z"}'::jsonb,
    200,
    '{"status":"received"}',
    142,
    true
  )
ON CONFLICT (id) DO NOTHING;










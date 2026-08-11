import { NextRequest, NextResponse } from 'next/server';
import { r2SandboxManager } from '@/lib/storage/r2_sandbox_manager';
import { r2StorageService } from '@/lib/storage/r2_storage';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

async function getAuthenticatedUser(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // Ignore in Server Component / Route Handler context
            }
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch (err) {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action') || 'get_manifest';
  const username = searchParams.get('username');
  const appSlug = searchParams.get('appSlug');

  if (action === 'get_presigned_url') {
    const key = searchParams.get('key');
    const method = (searchParams.get('method') || 'GET') as 'GET' | 'PUT' | 'DELETE';
    const contentType = searchParams.get('contentType') || undefined;

    if (!key) {
      return NextResponse.json({ error: 'Missing key parameter' }, { status: 400 });
    }

    try {
      const presignedUrl = await r2StorageService.getPresignedUrl(key, method, contentType);
      return NextResponse.json({ success: true, presignedUrl });
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  if (!username || !appSlug) {
    return NextResponse.json({ error: 'Missing required parameters: username and appSlug' }, { status: 400 });
  }

  try {
    if (action === 'get_manifest') {
      const manifest = await r2SandboxManager.getManifest(username, appSlug);
      return NextResponse.json({ manifest: manifest || null });
    }

    if (action === 'audit_references') {
      const diagnostics = await r2SandboxManager.auditAgentReferences(username, appSlug);
      return NextResponse.json({ success: true, diagnostics });
    }

    if (action === 'get_agent_symbol_map') {
      const symbolMap = await r2SandboxManager.getAgentSymbolMap(username, appSlug);
      return NextResponse.json({ success: true, symbolMap });
    }

    if (action === 'get_agent_brief') {
      const brief = await r2SandboxManager.generateAgentContextBrief(username, appSlug);
      return NextResponse.json({ success: true, brief });
    }

    if (action === 'get_ledger') {
      const ledger = await r2SandboxManager.getDeltaLedger(username, appSlug);
      return NextResponse.json({ success: true, ledger });
    }

    if (action === 'hydrate') {
      const hydrated = await r2SandboxManager.hydrateSandbox(username, appSlug);
      return NextResponse.json({ success: true, ...hydrated });
    }

    if (action === 'verify_integrity') {
      const integrity = await r2SandboxManager.verifySandboxIntegrity(username, appSlug);
      return NextResponse.json({ success: true, ...integrity });
    }

    return NextResponse.json({ error: `Unsupported GET action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Sandbox operation failed' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(req);
    const body = await req.json();
    const {
      action,
      username,
      appSlug,
      passNumber,
      parentTemplateId,
      branchName,
      label,
      filesToUpsert,
      filesToDelete,
      sha256s,
      entries,
      telemetry,
      lockToken,
      ttlMs,
    } = body;

    if (action === 'batch_check_blobs') {
      if (!sha256s || !Array.isArray(sha256s)) {
        return NextResponse.json({ error: 'Missing or invalid sha256s array' }, { status: 400 });
      }
      const results = await r2SandboxManager.batchCheckBlobs(sha256s);
      return NextResponse.json({ success: true, results });
    }

    if (!username || !appSlug) {
      return NextResponse.json({ error: 'Missing required fields: username and appSlug' }, { status: 400 });
    }

    if (action === 'create_branch') {
      if (!branchName) {
        return NextResponse.json({ error: 'Missing branchName parameter' }, { status: 400 });
      }
      const branchUrl = await r2SandboxManager.createSpeculativeBranch(username, appSlug, branchName);
      return NextResponse.json({ success: Boolean(branchUrl), branchUrl });
    }

    if (action === 'merge_branch') {
      if (!branchName) {
        return NextResponse.json({ error: 'Missing branchName parameter' }, { status: 400 });
      }
      const merged = await r2SandboxManager.mergeBranch(username, appSlug, branchName);
      return NextResponse.json(merged);
    }

    if (action === 'abort_branch') {
      if (!branchName) {
        return NextResponse.json({ error: 'Missing branchName parameter' }, { status: 400 });
      }
      const success = await r2SandboxManager.abortBranch(username, appSlug, branchName);
      return NextResponse.json({ success });
    }

    if (action === 'record_trajectory') {
      if (!telemetry) {
        return NextResponse.json({ error: 'Missing telemetry parameter' }, { status: 400 });
      }
      const snapshotUrl = await r2SandboxManager.recordTrajectorySnapshot(
        username,
        appSlug,
        passNumber || 1,
        telemetry
      );
      return NextResponse.json({ success: Boolean(snapshotUrl), snapshotUrl });
    }

    if (action === 'create_checkpoint') {
      if (!label) {
        return NextResponse.json({ error: 'Missing checkpoint label parameter' }, { status: 400 });
      }
      const checkpointUrl = await r2SandboxManager.createCheckpoint(username, appSlug, label);
      return NextResponse.json({ success: Boolean(checkpointUrl), checkpointUrl });
    }

    if (action === 'rollback_checkpoint') {
      if (!label) {
        return NextResponse.json({ error: 'Missing checkpoint label parameter' }, { status: 400 });
      }
      const restored = await r2SandboxManager.rollbackCheckpoint(username, appSlug, label);
      return NextResponse.json(restored);
    }

    if (action === 'acquire_lease') {
      const lease = await r2SandboxManager.acquireLease(username, appSlug, ttlMs || 30000);
      return NextResponse.json(lease);
    }

    if (action === 'release_lease') {
      if (!lockToken) {
        return NextResponse.json({ error: 'Missing lockToken parameter' }, { status: 400 });
      }
      const success = await r2SandboxManager.releaseLease(username, appSlug, lockToken);
      return NextResponse.json({ success });
    }

    if (action === 'append_ledger') {
      if (!entries || !Array.isArray(entries)) {
        return NextResponse.json({ error: 'Missing or invalid entries array' }, { status: 400 });
      }
      const ledger = await r2SandboxManager.appendDeltaLedger(username, appSlug, entries);
      return NextResponse.json({ success: Boolean(ledger), ledger });
    }

    if (action === 'sync_cas_delta' || action === 'sync_delta') {
      if (!filesToUpsert || !Array.isArray(filesToUpsert)) {
        return NextResponse.json({ error: 'Missing or invalid filesToUpsert array' }, { status: 400 });
      }

      const result = await r2SandboxManager.syncCasDelta({
        username,
        appSlug,
        passNumber: passNumber || 1,
        parentTemplateId,
        filesToUpsert,
        filesToDelete: filesToDelete || [],
        lockToken,
      });

      return NextResponse.json(result);
    }

    if (action === 'restore_snapshot') {
      const restored = await r2SandboxManager.restoreSnapshot(
        username,
        appSlug,
        passNumber || 1
      );

      return NextResponse.json(restored);
    }

    return NextResponse.json({ error: `Invalid action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Sandbox POST failed' }, { status: 500 });
  }
}

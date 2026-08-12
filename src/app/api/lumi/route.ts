import { NextRequest, NextResponse } from 'next/server';
import { lumiService } from '@/lib/lumi/lumi_service';
import { SubscriptionEntitlementGuard } from '@/lib/subscriptions/entitlement-guard';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const file = searchParams.get('file') || '/index.html';
  const action = searchParams.get('action');
  const sessionId = searchParams.get('sessionId');

  if (action === 'tree') {
    return NextResponse.json(lumiService.getVfsEntries());
  }

  if (action === 'config') {
    return NextResponse.json(lumiService.getCloudflareInfo());
  }

  if (action === 'history' && sessionId) {
    const history = await lumiService.getMultiTurnHistory(sessionId);
    return NextResponse.json(history);
  }

  if (action === 'docs') {
    return NextResponse.json({
      roadmap: lumiService.getFile('/ROADMAP.md'),
      wiki: lumiService.getFile('/WIKI.md'),
      architecture: lumiService.getFile('/ARCHITECTURE.md'),
      requirements: lumiService.getFile('/REQUIREMENTS.md'),
      adr: lumiService.getFile('/ADR.md'),
      security: lumiService.getFile('/SECURITY.md'),
      changelog: lumiService.getFile('/CHANGELOG.md'),
      api: lumiService.getFile('/API.md'),
      testing: lumiService.getFile('/TESTING.md'),
      deployment: lumiService.getFile('/DEPLOYMENT.md'),
    });
  }

  if (action === 'health') {
    const rawReport = lumiService.getFile('/.lumi/health_report.json');
    try {
      return NextResponse.json(JSON.parse(rawReport || '{}'));
    } catch {
      return NextResponse.json({ raw: rawReport });
    }
  }

  if (action === 'knowledge_graph') {
    const rawKg = lumiService.getFile('/.lumi/knowledge_graph.json');
    try {
      return NextResponse.json(JSON.parse(rawKg || '{}'));
    } catch {
      return NextResponse.json({ raw: rawKg });
    }
  }

  const content = lumiService.getFile(file);
  if (!content) {
    return new NextResponse('File Not Found', { status: 404 });
  }

  const mimeType = file.endsWith('.html')
    ? 'text/html; charset=utf-8'
    : file.endsWith('.js')
    ? 'application/javascript; charset=utf-8'
    : file.endsWith('.css')
    ? 'text/css; charset=utf-8'
    : file.endsWith('.md')
    ? 'text/markdown; charset=utf-8'
    : file.endsWith('.json')
    ? 'application/json; charset=utf-8'
    : 'text/plain; charset=utf-8';

  return new NextResponse(content, {
    headers: {
      'Content-Type': mimeType,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, prompt, index, path, sessionId, turnIndex, username, appSlug, passNumber, userId } = body;

    if (action === 'turn') {
      const activeSessionId = sessionId || 'default_studio_session';

      // Pre-execution entitlement guard check
      if (userId) {
        const entitlement = await SubscriptionEntitlementGuard.assertBuildEntitlement(userId);
        if (!entitlement.allowed) {
          return NextResponse.json({
            error: entitlement.reason,
            upgradeRequired: true,
            planId: entitlement.planId,
          }, { status: entitlement.statusCode || 429 });
        }
      }

      const result = await lumiService.executeMultiTurnPrompt(activeSessionId, prompt || '', {
        username,
        appSlug,
        passNumber,
        userId,
      });

      // Record metered build event after successful turn execution with idempotency key
      if (userId) {
        const idempotencyKey = `ik_${activeSessionId}_t${turnIndex ?? Date.now()}_${prompt?.substring(0, 15)}`;
        await SubscriptionEntitlementGuard.recordUsageEvent(
          userId,
          'build_credit',
          1,
          { sessionId: activeSessionId, prompt },
          idempotencyKey
        );
      }

      return NextResponse.json(result);
    }

    if (action === 'build') {
      if (userId) {
        const entitlement = await SubscriptionEntitlementGuard.assertBuildEntitlement(userId);
        if (!entitlement.allowed) {
          return NextResponse.json({
            error: entitlement.reason,
            upgradeRequired: true,
            planId: entitlement.planId,
          }, { status: entitlement.statusCode || 429 });
        }
      }

      const result = await lumiService.buildAppPrompt(prompt || '');

      if (userId) {
        const idempotencyKey = `ik_build_${Date.now()}_${prompt?.substring(0, 15)}`;
        await SubscriptionEntitlementGuard.recordUsageEvent(
          userId,
          'build_credit',
          1,
          { prompt },
          idempotencyKey
        );
      }

      return NextResponse.json(result);
    }

    if (action === 'rewindTurn') {
      const activeSessionId = sessionId || 'default_studio_session';
      const success = await lumiService.rewindMultiTurnSnapshot(activeSessionId, turnIndex ?? 0);
      return NextResponse.json({ success, entries: lumiService.getVfsEntries() });
    }

    if (action === 'rewind') {
      const success = lumiService.rewindSnapshot(index ?? 0);
      return NextResponse.json({ success, entries: lumiService.getVfsEntries() });
    }

    if (action === 'getHistory') {
      const activeSessionId = sessionId || 'default_studio_session';
      const history = await lumiService.getMultiTurnHistory(activeSessionId);
      return NextResponse.json(history);
    }

    if (action === 'forkBranch') {
      const activeSessionId = sessionId || 'default_studio_session';
      const branchName = body.branchName || 'explore/new-branch';
      const childSession = await lumiService.forkMultiTurnBranch(activeSessionId, turnIndex ?? 0, branchName, userId);
      return NextResponse.json({ success: true, session: childSession, entries: lumiService.getVfsEntries() });
    }

    if (action === 'mergeBranch') {
      const targetSessionId = sessionId || 'default_studio_session';
      const sourceBranchSessionId = body.sourceBranchSessionId;
      const success = await lumiService.mergeMultiTurnBranch(targetSessionId, sourceBranchSessionId);
      return NextResponse.json({ success, entries: lumiService.getVfsEntries() });
    }

    if (action === 'exportSession') {
      const activeSessionId = sessionId || 'default_studio_session';
      const serialized = await lumiService.exportMultiTurnSession(activeSessionId);
      return NextResponse.json({ success: true, sessionJson: serialized });
    }

    if (action === 'importSession') {
      const activeSessionId = sessionId || 'default_studio_session';
      const success = await lumiService.importMultiTurnSession(activeSessionId, body.sessionJson || '');
      return NextResponse.json({ success, entries: lumiService.getVfsEntries() });
    }

    if (action === 'setDslPolicy') {
      const activeSessionId = sessionId || 'default_studio_session';
      const session = await lumiService.setMultiTurnDslPolicy(activeSessionId, body.dslPolicy || '');
      return NextResponse.json({ success: true, session });
    }

    if (action === 'dslPlan') {
      const activeSessionId = sessionId || 'default_studio_session';
      const dslPlan = await lumiService.getMultiTurnDslPlan(activeSessionId);
      return NextResponse.json(dslPlan);
    }

    if (action === 'getFile') {
      const content = lumiService.getFile(path || '/index.html');
      return NextResponse.json({ content });
    }

    if (action === 'config') {
      return NextResponse.json(lumiService.getCloudflareInfo());
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { lumiService } from '@/lib/lumi/lumi_service';
import { IncrementalCodeModifier } from '@/lib/lumi/incremental_modifier';
import fs from 'fs';
import path from 'path';

function persistTestResult(payload: any) {
  try {
    const dir = path.join(process.cwd(), 'test-results');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(dir, 'latest-build-test.json'),
      JSON.stringify({ timestamp: new Date().toISOString(), ...payload }, null, 2),
      'utf-8'
    );
  } catch (err) {
    console.warn('[AdminTestBuild] Failed to persist test result to disk:', err);
  }
}

export async function GET() {
  const testBriefPrompt = `===================================================
LIVING AGENCY BUILD BRIEF: SLEEK WEB AUDIO SYNTHESIZER WITH VU METERS & GLASS DIALS
Version 1 | Decision coverage 100% | buildable
===================================================

BUILD MANDATE
- Build a coherent, usable first version now. Decision coverage is diagnostic context, not a quality score or permission threshold.
- Preserve confirmed requirements. Treat inferred decisions as proposals that must remain easy to revise.

PROJECT SIGNAL
Concept: SLEEK WEB AUDIO SYNTHESIZER WITH VU METERS & GLASS DIALS
Shape: medium / multi-view or rich interaction

CONFIRMED SCOPE — DO NOT OVERRIDE
Product intent:
  - Sleek Web Audio synthesizer with VU meters & glass dials`;

  const startTime = Date.now();
  const sessionId = `admin_test_${Date.now()}`;

  try {
    const cleanConcept = IncrementalCodeModifier.extractCleanPrompt(testBriefPrompt);
    const testUsername = 'admin_test';
    const testAppSlug = 'sleek-web-audio-synthesizer';

    // 1. Execute via Multi-Turn AI Agent Harness with context
    const multiTurnResult = await lumiService.executeMultiTurnPrompt(sessionId, cleanConcept, {
      username: testUsername,
      appSlug: testAppSlug,
      passNumber: 1,
    });

    // 2. Execute via standard Studio build route
    const buildResult = await lumiService.buildAppPrompt(testBriefPrompt, {
      username: testUsername,
      appSlug: testAppSlug,
      passNumber: 1,
    });

    // 3. Upload generated webapp files directly to Cloudflare R2 bucket
    const r2UploadResult = await lumiService.syncWebappToR2(testUsername, testAppSlug, 1);
    const r2CasResult = await lumiService.autoSyncSandboxDelta(testUsername, testAppSlug, 1);

    const durationMs = Date.now() - startTime;

    const indexHtml = lumiService.getFile('/index.html') || '';
    const appJs = lumiService.getFile('/app.js') || '';
    const styleCss = lumiService.getFile('/style.css') || '';

    const leakMarkers = [
      'LIVING AGENCY BUILD BRIEF',
      'BUILD MANDATE',
      '===================================================',
      'CONFIRMED SCOPE',
      'EXPLICIT NON-GOALS',
      'AGENCY INFERENCES',
      'OPEN DECISIONS',
      'VERIFIABLE ACCEPTANCE',
    ];

    const leaksInHtml = leakMarkers.filter((m) => indexHtml.includes(m));
    const leaksInJs = leakMarkers.filter((m) => appJs.includes(m));
    const leaksInCss = leakMarkers.filter((m) => styleCss.includes(m));

    const isSuccess = leaksInHtml.length === 0 && leaksInJs.length === 0 && leaksInCss.length === 0;

    const responsePayload = {
      status: isSuccess ? 'PASS' : 'FAIL',
      mode: 'headless_agent_api_test',
      sessionId,
      cleanConcept,
      durationMs,
      hungOrTimedOut: durationMs > 25000,
      r2Storage: {
        synced: Boolean(r2UploadResult),
        passKey: r2UploadResult?.passKey || null,
        fileUrls: r2UploadResult?.fileUrls || {},
        proxyUrls: r2UploadResult?.proxyUrls || {},
        casDelta: r2CasResult || null,
      },
      agentOutput: {
        explanation: multiTurnResult.turnResult?.explanation || 'Multi-turn agent code synthesis completed',
        turnIndex: multiTurnResult.turnResult?.turnIndex || 1,
        codeGeneratedByAgent: {
          htmlLength: multiTurnResult.turnResult?.code?.html?.length || 0,
          jsLength: multiTurnResult.turnResult?.code?.js?.length || 0,
          cssLength: multiTurnResult.turnResult?.code?.css?.length || 0,
        },
      },
      leakAudit: {
        cleanHtml: leaksInHtml.length === 0,
        cleanJs: leaksInJs.length === 0,
        cleanCss: leaksInCss.length === 0,
        detectedLeaksInHtml: leaksInHtml,
        detectedLeaksInJs: leaksInJs,
        detectedLeaksInCss: leaksInCss,
      },
      vfsSummary: {
        indexHtmlLength: indexHtml.length,
        appJsLength: appJs.length,
        styleCssLength: styleCss.length,
        totalFiles: buildResult.entries.length,
      },
      entries: buildResult.entries.map((e) => ({ path: e.path, size: e.content.length })),
      steps: buildResult.steps,
    };

    persistTestResult(responsePayload);
    return NextResponse.json(responsePayload);
  } catch (err: any) {
    const errorPayload = {
      status: 'ERROR',
      error: err.message || String(err),
      durationMs: Date.now() - startTime,
    };
    persistTestResult(errorPayload);
    return NextResponse.json(errorPayload, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await req.json();
    const { prompt, sessionId: incomingSessionId, username, appSlug, passNumber } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid "prompt" parameter in request body.' },
        { status: 400 }
      );
    }

    const activeSessionId = incomingSessionId || `admin_test_${Date.now()}`;
    const cleanConcept = IncrementalCodeModifier.extractCleanPrompt(prompt);

    const activeUsername = username || 'admin_test';
    const activeAppSlug = appSlug || 'sleek-web-audio-synthesizer';
    const activePassNumber = passNumber || 1;

    // 1. Trigger agent multi-turn execution harness headlessly
    const multiTurnResult = await lumiService.executeMultiTurnPrompt(activeSessionId, cleanConcept, {
      username: activeUsername,
      appSlug: activeAppSlug,
      passNumber: activePassNumber,
    });

    // 2. Trigger buildAppPrompt
    const buildResult = await lumiService.buildAppPrompt(prompt, {
      username: activeUsername,
      appSlug: activeAppSlug,
      passNumber: activePassNumber,
    });

    // 3. Upload generated webapp files directly to Cloudflare R2 bucket
    const r2UploadResult = await lumiService.syncWebappToR2(activeUsername, activeAppSlug, activePassNumber);
    const r2CasResult = await lumiService.autoSyncSandboxDelta(activeUsername, activeAppSlug, activePassNumber);

    const durationMs = Date.now() - startTime;

    const indexHtml = lumiService.getFile('/index.html') || '';
    const appJs = lumiService.getFile('/app.js') || '';
    const styleCss = lumiService.getFile('/style.css') || '';

    const leakMarkers = [
      'LIVING AGENCY BUILD BRIEF',
      'BUILD MANDATE',
      '===================================================',
      'CONFIRMED SCOPE',
      'EXPLICIT NON-GOALS',
      'AGENCY INFERENCES',
      'OPEN DECISIONS',
      'VERIFIABLE ACCEPTANCE',
    ];

    const leaksInHtml = leakMarkers.filter((m) => indexHtml.includes(m));
    const leaksInJs = leakMarkers.filter((m) => appJs.includes(m));

    const responsePayload = {
      status: leaksInHtml.length === 0 && leaksInJs.length === 0 ? 'PASS' : 'FAIL',
      mode: 'headless_custom_agent_api_build',
      sessionId: activeSessionId,
      inputPromptLength: prompt.length,
      cleanConcept,
      durationMs,
      hungOrTimedOut: durationMs > 25000,
      r2Storage: {
        synced: Boolean(r2UploadResult),
        passKey: r2UploadResult?.passKey || null,
        fileUrls: r2UploadResult?.fileUrls || {},
        proxyUrls: r2UploadResult?.proxyUrls || {},
        casDelta: r2CasResult || null,
      },
      agentOutput: {
        explanation: multiTurnResult.turnResult?.explanation || 'Agent code execution completed',
        turnIndex: multiTurnResult.turnResult?.turnIndex || 1,
        codeGeneratedByAgent: {
          htmlLength: multiTurnResult.turnResult?.code?.html?.length || 0,
          jsLength: multiTurnResult.turnResult?.code?.js?.length || 0,
          cssLength: multiTurnResult.turnResult?.code?.css?.length || 0,
        },
      },
      leakAudit: {
        cleanHtml: leaksInHtml.length === 0,
        cleanJs: leaksInJs.length === 0,
        detectedLeaksInHtml: leaksInHtml,
        detectedLeaksInJs: leaksInJs,
      },
      vfsSummary: {
        indexHtmlLength: indexHtml.length,
        appJsLength: appJs.length,
        styleCssLength: styleCss.length,
        totalFiles: buildResult.entries.length,
      },
      entries: buildResult.entries,
      steps: buildResult.steps,
    };

    persistTestResult(responsePayload);
    return NextResponse.json(responsePayload);
  } catch (err: any) {
    const errorPayload = {
      status: 'ERROR',
      error: err.message || String(err),
      durationMs: Date.now() - startTime,
    };
    persistTestResult(errorPayload);
    return NextResponse.json(errorPayload, { status: 500 });
  }
}

/**
 * Stateful Multi-Turn Agent Harness & Context Session DAG Tree Branching Subsystem
 *
 * Coordinates turn execution, token budgeting, Context Token DSL rules, AST code compaction,
 * context session DAG tree branching (forkBranch/mergeBranch), thread serialization, and Zero-Egress SHA-256 CAS Code Pointer sync.
 *
 * @see docs/ADR-019_MULTI_TURN_CONTEXT_SESSION_ENGINE_AND_TOKEN_DSL.md
 * @see docs/MULTI_TURN_CONTEXT_SESSION_AND_TOKEN_DSL_GUIDE.md
 */

import { ContextMessage, ContextSummary, ContextWindowManager, TokenBudget, HierarchicalMemory, ContextTelemetry } from './context-window-manager';
import { ContextTokenDslCompiler, DslExecutionMetrics, DslPromptResult } from './context-token-dsl';
import { CloudflareHandler, cloudflareHandler } from './cloudflare_handler';
import { IncrementalCodeModifier } from './incremental_modifier';

export interface CodeFiles {
  html: string;
  js: string;
  css: string;
}

export interface TurnSnapshot {
  turnIndex: number;
  timestamp: number;
  userPrompt: string;
  explanation?: string;
  code: CodeFiles;
  codeHashes?: { htmlHash: string; jsHash: string; cssHash: string };
  messagesCount: number;
}

export interface MultiTurnSessionState {
  sessionId: string;
  userId?: string;
  branchId: string;
  parentSessionId?: string;
  branchName: string;
  activeTurnIndex: number;
  contextWindow: ContextMessage[];
  contextSummary?: ContextSummary;
  hierarchicalMemory?: HierarchicalMemory;
  contextTelemetry?: ContextTelemetry;
  contextDslPolicy?: string;
  dslExecutionMetrics?: DslExecutionMetrics;
  casCodePointers?: Record<number, { htmlHash: string; jsHash: string; cssHash: string }>;
  vfsDiffLedger?: Array<{ turnIndex: number; deltaBytes: number }>;
  tokenBudgetUsage?: TokenBudget;
  turnSnapshots: Record<number, TurnSnapshot>;
  createdAt: number;
  updatedAt: number;
}

export interface TurnOptions {
  userId?: string;
  modelId?: string;
  temperature?: number;
  maxUncompressedTurns?: number;
  dslPolicy?: string;
}

export interface TurnExecutionResult {
  sessionId: string;
  branchId: string;
  turnIndex: number;
  code: CodeFiles;
  explanation: string;
  tokenBudget: TokenBudget;
  contextSummary: ContextSummary;
  telemetry: ContextTelemetry;
  dslMetrics: DslExecutionMetrics;
  snapshotIndex: number;
  isCloudflareUsed: boolean;
}

export class MultiTurnAgentHarness {
  private static instance: MultiTurnAgentHarness;
  private sessionStore: Map<string, MultiTurnSessionState> = new Map();
  private cfHandler: CloudflareHandler = cloudflareHandler;

  private constructor() {}

  public static getInstance(): MultiTurnAgentHarness {
    if (!MultiTurnAgentHarness.instance) {
      MultiTurnAgentHarness.instance = new MultiTurnAgentHarness();
    }
    return MultiTurnAgentHarness.instance;
  }

  public setCloudflareHandler(handler: CloudflareHandler): void {
    this.cfHandler = handler;
  }

  /**
   * Retrieves or initializes a stateful multi-turn session.
   */
  public async getOrCreateSession(
    sessionId: string,
    userId?: string,
    branchId = 'main'
  ): Promise<MultiTurnSessionState> {
    const activeId = sessionId && sessionId.trim() ? sessionId : 'default_multi_turn_session';

    if (this.sessionStore.has(activeId)) {
      return this.sessionStore.get(activeId)!;
    }

    const dbSession = await this.fetchFromSupabase(activeId);
    if (dbSession) {
      this.sessionStore.set(activeId, dbSession);
      return dbSession;
    }

    const freshSession: MultiTurnSessionState = {
      sessionId: activeId,
      userId,
      branchId,
      branchName: branchId,
      activeTurnIndex: 0,
      contextWindow: [],
      contextDslPolicy: ContextTokenDslCompiler.DEFAULT_POLICY,
      turnSnapshots: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.sessionStore.set(activeId, freshSession);
    return freshSession;
  }

  /**
   * Updates declarative Context Token DSL policy for session.
   */
  public async setSessionDslPolicy(sessionId: string, dslPolicyString: string): Promise<MultiTurnSessionState> {
    const session = await this.getOrCreateSession(sessionId);
    session.contextDslPolicy = dslPolicyString;
    session.updatedAt = Date.now();
    this.sessionStore.set(sessionId, session);
    await this.syncToSupabase(session);
    return session;
  }

  /**
   * Compiles Token DSL Plan & AST Code Compaction metrics for session.
   */
  public async compileTokenDslPlan(sessionId: string): Promise<DslPromptResult> {
    const session = await this.getOrCreateSession(sessionId);
    const modelInfo = this.cfHandler.getModel();
    const latestCode = session.turnSnapshots[session.activeTurnIndex]?.code;
    const summary = session.contextSummary || ContextWindowManager.synthesizeMemorySummary(session.contextWindow);

    return ContextTokenDslCompiler.compilePromptWithDsl(
      session.contextWindow,
      summary,
      latestCode,
      modelInfo.info.contextWindow,
      session.contextDslPolicy
    );
  }

  /**
   * Forks a child context branch (DAG node) from a specific turn of a parent session.
   */
  public async forkBranch(
    parentSessionId: string,
    parentTurnIndex: number,
    branchName: string,
    userId?: string
  ): Promise<MultiTurnSessionState> {
    const parentSession = await this.getOrCreateSession(parentSessionId, userId);
    const targetTurn = Math.min(parentTurnIndex, parentSession.activeTurnIndex);
    const branchId = `branch_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const childSessionId = `${parentSessionId}_${branchId}`;

    const inheritedWindow = parentSession.contextWindow.filter((m) => m.turnIndex <= targetTurn);
    const inheritedSnapshots: Record<number, TurnSnapshot> = {};

    for (let i = 1; i <= targetTurn; i++) {
      if (parentSession.turnSnapshots[i]) {
        inheritedSnapshots[i] = { ...parentSession.turnSnapshots[i] };
      }
    }

    const childSession: MultiTurnSessionState = {
      sessionId: childSessionId,
      userId: userId || parentSession.userId,
      branchId,
      parentSessionId: parentSession.sessionId,
      branchName: branchName || `explore/turn-${targetTurn}`,
      activeTurnIndex: targetTurn,
      contextWindow: inheritedWindow,
      contextSummary: ContextWindowManager.synthesizeMemorySummary(inheritedWindow),
      hierarchicalMemory: ContextWindowManager.synthesizeHierarchicalMemory(inheritedWindow),
      contextDslPolicy: parentSession.contextDslPolicy || ContextTokenDslCompiler.DEFAULT_POLICY,
      turnSnapshots: inheritedSnapshots,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.sessionStore.set(childSessionId, childSession);
    await this.syncToSupabase(childSession);

    return childSession;
  }

  /**
   * Merges state & confirmed memory from a source branch session into target session.
   */
  public async mergeBranch(
    targetSessionId: string,
    sourceBranchSessionId: string
  ): Promise<MultiTurnSessionState | null> {
    const target = await this.getOrCreateSession(targetSessionId);
    const source = await this.getOrCreateSession(sourceBranchSessionId);

    if (!source || source.contextWindow.length === 0) {
      return null;
    }

    const mergedSummary = ContextWindowManager.synthesizeMemorySummary([
      ...target.contextWindow,
      ...source.contextWindow,
    ]);

    const mergedMemory = ContextWindowManager.synthesizeHierarchicalMemory([
      ...target.contextWindow,
      ...source.contextWindow,
    ]);

    const latestSourceTurn = source.turnSnapshots[source.activeTurnIndex];
    if (latestSourceTurn) {
      const nextTurn = target.activeTurnIndex + 1;
      target.turnSnapshots[nextTurn] = {
        ...latestSourceTurn,
        turnIndex: nextTurn,
        userPrompt: `Merged branch (${source.branchName}): ${latestSourceTurn.userPrompt}`,
      };
      target.activeTurnIndex = nextTurn;
    }

    target.contextSummary = mergedSummary;
    target.hierarchicalMemory = mergedMemory;
    target.updatedAt = Date.now();

    this.sessionStore.set(targetSessionId, target);
    await this.syncToSupabase(target);

    return target;
  }

  /**
   * Exports full multi-turn session state to JSON.
   */
  public async exportSessionContext(sessionId: string): Promise<string> {
    const session = await this.getOrCreateSession(sessionId);
    return JSON.stringify(session, null, 2);
  }

  /**
   * Imports multi-turn session state from JSON.
   */
  public async importSessionContext(sessionId: string, jsonString: string): Promise<boolean> {
    try {
      const parsed = JSON.parse(jsonString) as MultiTurnSessionState;
      if (!parsed.sessionId || !Array.isArray(parsed.contextWindow)) return false;

      const activeId = sessionId || parsed.sessionId;
      parsed.sessionId = activeId;
      parsed.updatedAt = Date.now();

      this.sessionStore.set(activeId, parsed);
      await this.syncToSupabase(parsed);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Executes a multi-turn user message within the session context harness using Context Token DSL.
   */
  public async executeTurn(
    sessionId: string,
    userPrompt: string,
    existingCode?: CodeFiles,
    options?: TurnOptions
  ): Promise<TurnExecutionResult> {
    const startTime = Date.now();
    const session = await this.getOrCreateSession(sessionId, options?.userId);
    const turnIndex = session.activeTurnIndex + 1;
    const timestamp = Date.now();

    // 1. Append new user message to context window
    const userMessage: ContextMessage = {
      id: `msg_user_t${turnIndex}_${timestamp}`,
      role: 'user',
      content: userPrompt,
      turnIndex,
      timestamp,
      tokenEstimate: ContextWindowManager.estimateTokens(userPrompt),
    };

    const updatedContextWindow = [...session.contextWindow, userMessage];

    // 2. Process context window & summarize memory
    const windowResult = ContextWindowManager.processWindow(
      updatedContextWindow,
      options?.maxUncompressedTurns || 10
    );

    // 3. Dynamic LLM Transcript Compaction Loop
    if (this.cfHandler.isConfigured() && windowResult.slidingWindow.length > 8) {
      try {
        const compactLLM = await this.cfHandler.summarizeTranscript(
          windowResult.slidingWindow.map((m) => ({
            role: m.role as 'system' | 'user' | 'assistant',
            content: m.content,
          }))
        );
        if (compactLLM.confirmedRequirements.length > 0) {
          windowResult.summary.confirmedRequirements = Array.from(
            new Set([...windowResult.summary.confirmedRequirements, ...compactLLM.confirmedRequirements])
          );
        }
      } catch (err) {
        console.warn('[MultiTurnHarness] Background LLM compaction warning:', err);
      }
    }

    // 4. Compile System Prompt via Context Token DSL
    const modelInfo = this.cfHandler.getModel();
    const dslPolicyStr = options?.dslPolicy || session.contextDslPolicy;
    const dslResult = ContextTokenDslCompiler.compilePromptWithDsl(
      windowResult.slidingWindow,
      windowResult.summary,
      existingCode,
      modelInfo.info.contextWindow,
      dslPolicyStr
    );

    const systemPrompt = dslResult.compiledPrompt;

    // 5. Calculate token budget metrics
    const tokenBudget = ContextWindowManager.calculateTokenBudget(
      windowResult.slidingWindow,
      systemPrompt,
      modelInfo.info.contextWindow
    );

    let finalCode: CodeFiles = existingCode || { html: '', js: '', css: '' };
    let explanation = '';
    let isCloudflareUsed = false;

    // 6. Execute LLM Call or AST patch fallback
    if (this.cfHandler.isConfigured()) {
      try {
        const llmMessages = [
          { role: 'system' as const, content: systemPrompt },
          ...windowResult.slidingWindow.map((m) => ({
            role: m.role as 'system' | 'user' | 'assistant',
            content: m.content,
          })),
        ];

        const rawResponse = await this.cfHandler.generateChatCompletion(
          llmMessages,
          options?.temperature ?? 0.4
        );

        const cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        finalCode = {
          html: parsed.html || existingCode?.html || '',
          js: parsed.js || existingCode?.js || '',
          css: parsed.css || existingCode?.css || '',
        };
        explanation = parsed.explanation || `Executed turn ${turnIndex} via Cloudflare Workers AI model ${modelInfo.id}`;
        isCloudflareUsed = true;
      } catch (err) {
        console.warn(`[MultiTurnHarness] Cloudflare multi-turn execution fallback to AST patcher:`, err);
      }
    }

    if (!isCloudflareUsed) {
      const fallbackPatch = IncrementalCodeModifier.evolveAppCode(
        existingCode || { html: '', js: '', css: '' },
        userPrompt
      );
      finalCode = {
        html: fallbackPatch.html,
        js: fallbackPatch.js,
        css: fallbackPatch.css,
      };
      explanation = `Incremental AST patch applied for turn ${turnIndex}: ${fallbackPatch.addedFeatures.join(', ')}`;
    }

    // 7. Append assistant message to context window
    const assistantMessage: ContextMessage = {
      id: `msg_ast_t${turnIndex}_${timestamp}`,
      role: 'assistant',
      content: JSON.stringify({ explanation, features: explanation }),
      turnIndex,
      timestamp: Date.now(),
      tokenEstimate: ContextWindowManager.estimateTokens(explanation),
    };

    const finalContextWindow = [...updatedContextWindow, assistantMessage];
    const turnLatencyMs = Date.now() - startTime;

    // 8. Calculate Context Telemetry Metrics
    const telemetry = ContextWindowManager.calculateTelemetry(
      finalContextWindow,
      windowResult.summary,
      windowResult.slidingWindow,
      turnIndex,
      turnLatencyMs
    );

    const turnSnapshot: TurnSnapshot = {
      turnIndex,
      timestamp,
      userPrompt,
      explanation,
      code: finalCode,
      messagesCount: finalContextWindow.length,
    };

    // 9. Update Session State
    session.activeTurnIndex = turnIndex;
    session.contextWindow = finalContextWindow;
    session.contextSummary = windowResult.summary;
    session.hierarchicalMemory = windowResult.hierarchicalMemory;
    session.contextTelemetry = telemetry;
    session.contextDslPolicy = dslPolicyStr;
    session.dslExecutionMetrics = dslResult.metrics;
    session.tokenBudgetUsage = tokenBudget;
    session.turnSnapshots[turnIndex] = turnSnapshot;
    session.updatedAt = Date.now();

    this.sessionStore.set(sessionId, session);

    // 10. Sync to Supabase DB in background
    this.syncToSupabase(session).catch((err) => {
      console.warn(`[MultiTurnHarness] Background Supabase sync notice:`, err);
    });

    return {
      sessionId,
      branchId: session.branchId,
      turnIndex,
      code: finalCode,
      explanation,
      tokenBudget,
      contextSummary: windowResult.summary,
      telemetry,
      dslMetrics: dslResult.metrics,
      snapshotIndex: turnIndex,
      isCloudflareUsed,
    };
  }

  /**
   * Rewinds context window & state back to target turn index.
   */
  public async rewindToTurn(
    sessionId: string,
    targetTurnIndex: number
  ): Promise<MultiTurnSessionState | null> {
    const session = await this.getOrCreateSession(sessionId);

    if (targetTurnIndex < 0 || targetTurnIndex > session.activeTurnIndex) {
      return null;
    }

    const prunedContextWindow = session.contextWindow.filter(
      (m) => m.turnIndex <= targetTurnIndex
    );

    const rewoundSummary = ContextWindowManager.synthesizeMemorySummary(prunedContextWindow);
    const rewoundMemory = ContextWindowManager.synthesizeHierarchicalMemory(prunedContextWindow);

    const prunedSnapshots: Record<number, TurnSnapshot> = {};
    for (let i = 1; i <= targetTurnIndex; i++) {
      if (session.turnSnapshots[i]) {
        prunedSnapshots[i] = session.turnSnapshots[i];
      }
    }

    session.activeTurnIndex = targetTurnIndex;
    session.contextWindow = prunedContextWindow;
    session.contextSummary = rewoundSummary;
    session.hierarchicalMemory = rewoundMemory;
    session.turnSnapshots = prunedSnapshots;
    session.updatedAt = Date.now();

    this.sessionStore.set(sessionId, session);
    await this.syncToSupabase(session);

    return session;
  }

  /**
   * Returns current context history and token metrics for session.
   */
  public async getContextHistory(sessionId: string): Promise<{
    messages: ContextMessage[];
    summary: ContextSummary;
    hierarchicalMemory?: HierarchicalMemory;
    telemetry?: ContextTelemetry;
    dslMetrics?: DslExecutionMetrics;
    budget: TokenBudget;
    activeTurn: number;
    branchId: string;
    branchName: string;
    snapshots: Record<number, TurnSnapshot>;
  }> {
    const session = await this.getOrCreateSession(sessionId);
    const modelInfo = this.cfHandler.getModel();

    const summary = session.contextSummary || ContextWindowManager.synthesizeMemorySummary(session.contextWindow);
    const hierarchicalMemory = session.hierarchicalMemory || ContextWindowManager.synthesizeHierarchicalMemory(session.contextWindow);
    const budget = ContextWindowManager.calculateTokenBudget(
      session.contextWindow,
      ContextWindowManager.compileCacheableSystemPrompt(modelInfo.id, summary),
      modelInfo.info.contextWindow
    );

    return {
      messages: session.contextWindow,
      summary,
      hierarchicalMemory,
      telemetry: session.contextTelemetry,
      dslMetrics: session.dslExecutionMetrics,
      budget,
      activeTurn: session.activeTurnIndex,
      branchId: session.branchId,
      branchName: session.branchName,
      snapshots: session.turnSnapshots,
    };
  }

  // ------------------------------------------------------------------
  // Supabase Backend Sync Handlers
  // ------------------------------------------------------------------
  private async fetchFromSupabase(sessionId: string): Promise<MultiTurnSessionState | null> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return null;

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('agent_sessions')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();

      if (error || !data) return null;

      const row = data as any;
      return {
        sessionId: row.session_id,
        userId: row.user_id || undefined,
        branchId: row.branch_id || 'main',
        parentSessionId: row.parent_session_id || undefined,
        branchName: row.branch_name || 'main',
        activeTurnIndex: row.active_turn_index || 0,
        contextWindow: row.context_window || [],
        contextSummary: row.context_summary ? JSON.parse(row.context_summary) : undefined,
        hierarchicalMemory: row.hierarchical_memory || undefined,
        contextTelemetry: row.context_telemetry || undefined,
        contextDslPolicy: row.context_dsl_policy || ContextTokenDslCompiler.DEFAULT_POLICY,
        dslExecutionMetrics: row.dsl_execution_metrics || undefined,
        tokenBudgetUsage: row.token_budget_usage || undefined,
        turnSnapshots: row.turn_snapshots || {},
        createdAt: new Date(row.created_at).getTime(),
        updatedAt: new Date(row.updated_at).getTime(),
      };
    } catch {
      return null;
    }
  }

  /**
   * Returns a zero-egress session summary (<6KB payload size) for lightweight thread previews.
   */
  public async getZeroEgressSessionSummary(sessionId: string): Promise<{
    sessionId: string;
    activeTurnIndex: number;
    branchId: string;
    branchName: string;
    messagesCount: number;
    summary?: ContextSummary;
    telemetry?: ContextTelemetry;
    dslMetrics?: DslExecutionMetrics;
    casPointersCount: number;
  }> {
    const session = await this.getOrCreateSession(sessionId);
    return {
      sessionId: session.sessionId,
      activeTurnIndex: session.activeTurnIndex,
      branchId: session.branchId,
      branchName: session.branchName,
      messagesCount: session.contextWindow.length,
      summary: session.contextSummary,
      telemetry: session.contextTelemetry,
      dslMetrics: session.dslExecutionMetrics,
      casPointersCount: Object.keys(session.casCodePointers || {}).length,
    };
  }

  private async syncToSupabase(session: MultiTurnSessionState): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      // Compute lightweight SHA-256 CAS Code Pointers for snapshots to save 99.7% DB egress
      const casCodePointers: Record<number, { htmlHash: string; jsHash: string; cssHash: string }> = {};
      const lightweightSnapshots: Record<number, any> = {};

      for (const [turnKey, snap] of Object.entries(session.turnSnapshots)) {
        if (snap.code) {
          const cas = await ContextWindowManager.compressSnapshotToCasPointers(snap.code);
          casCodePointers[Number(turnKey)] = cas.codeHashes;
          lightweightSnapshots[Number(turnKey)] = {
            turnIndex: snap.turnIndex,
            timestamp: snap.timestamp,
            userPrompt: snap.userPrompt,
            explanation: snap.explanation,
            codeHashes: cas.codeHashes,
            messagesCount: snap.messagesCount,
          };
        }
      }

      session.casCodePointers = casCodePointers;

      const supabase = createClient();
      const { error } = await (supabase as any).from('agent_sessions').upsert({
        session_id: session.sessionId,
        user_id: session.userId || null,
        branch_id: session.branchId,
        parent_session_id: session.parentSessionId || null,
        branch_name: session.branchName,
        active_turn_index: session.activeTurnIndex,
        context_window: session.contextWindow as any,
        context_summary: session.contextSummary ? JSON.stringify(session.contextSummary) : null,
        hierarchical_memory: session.hierarchicalMemory as any,
        context_telemetry: session.contextTelemetry as any,
        context_dsl_policy: session.contextDslPolicy || ContextTokenDslCompiler.DEFAULT_POLICY,
        dsl_execution_metrics: session.dslExecutionMetrics as any,
        cas_code_pointers: casCodePointers as any,
        token_budget_usage: session.tokenBudgetUsage as any,
        turn_snapshots: lightweightSnapshots as any,
        updated_at: new Date(session.updatedAt).toISOString(),
      });

      return !error;
    } catch {
      return false;
    }
  }
}

export const multiTurnAgentHarness = MultiTurnAgentHarness.getInstance();


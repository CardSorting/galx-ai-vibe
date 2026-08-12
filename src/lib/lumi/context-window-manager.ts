export interface ToolCallFrame {
  id: string;
  name: string;
  args: Record<string, any>;
}

export interface ContextMessage {
  id: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  turnIndex: number;
  timestamp: number;
  tokenEstimate?: number;
  tool_calls?: ToolCallFrame[];
  tool_call_id?: string;
  metadata?: Record<string, any>;
}

export interface HierarchicalMemory {
  shortTerm: ContextMessage[];
  episodic: Array<{
    turnRange: string;
    summary: string;
    keyChanges: string[];
  }>;
  systemic: {
    concept: string;
    confirmedRequirements: string[];
    nonGoals: string[];
    stackConstraints: string[];
  };
}

export interface ContextSummary {
  concept: string;
  confirmedRequirements: string[];
  nonGoals: string[];
  decisions: Array<{ turn: number; description: string }>;
  rawSummary: string;
  lastSummarizedTurn: number;
  hierarchicalMemory?: HierarchicalMemory;
}

export interface TokenBudget {
  maxContextTokens: number;
  maxResponseTokens: number;
  usedPromptTokens: number;
  remainingPromptTokens: number;
  percentBudgetUsed: number;
}

export interface ContextTelemetry {
  turnIndex: number;
  rawTranscriptTokens: number;
  compressedMemoryTokens: number;
  compressionRatio: number;
  cacheablePrefixTokens: number;
  estimatedCacheHitRatio: number;
  turnLatencyMs?: number;
}

export interface WindowPruningResult {
  slidingWindow: ContextMessage[];
  summarizedTurnCount: number;
  totalTokens: number;
  summary: ContextSummary;
  hierarchicalMemory: HierarchicalMemory;
  telemetry: ContextTelemetry;
}

export class ContextWindowManager {
  private static DEFAULT_MAX_CONTEXT_TOKENS = 131072; // GLM-4.7-Flash context limit
  private static DEFAULT_MAX_RESPONSE_TOKENS = 8192;
  private static DEFAULT_UNCOMPRESSED_TURNS = 10;

  /**
   * Fast rule-of-thumb token estimator (approx 3.8 chars per token).
   */
  public static estimateTokens(text: string): number {
    if (!text) return 0;
    return Math.ceil(text.length / 3.8);
  }

  /**
   * Calculates token budget allocation across system prompt, memory, and sliding transcript.
   */
  public static calculateTokenBudget(
    messages: ContextMessage[],
    systemPrompt: string = '',
    maxContextTokens = ContextWindowManager.DEFAULT_MAX_CONTEXT_TOKENS,
    maxResponseTokens = ContextWindowManager.DEFAULT_MAX_RESPONSE_TOKENS
  ): TokenBudget {
    let usedPromptTokens = ContextWindowManager.estimateTokens(systemPrompt);

    for (const msg of messages) {
      usedPromptTokens += msg.tokenEstimate ?? ContextWindowManager.estimateTokens(msg.content);
      if (msg.tool_calls) {
        usedPromptTokens += ContextWindowManager.estimateTokens(JSON.stringify(msg.tool_calls));
      }
    }

    const availablePromptBudget = Math.max(0, maxContextTokens - maxResponseTokens);
    const remainingPromptTokens = Math.max(0, availablePromptBudget - usedPromptTokens);
    const percentBudgetUsed = Math.min(100, Math.round((usedPromptTokens / availablePromptBudget) * 100));

    return {
      maxContextTokens,
      maxResponseTokens,
      usedPromptTokens,
      remainingPromptTokens,
      percentBudgetUsed,
    };
  }

  /**
   * Calculates compression ratio and context telemetry diagnostics.
   */
  public static calculateTelemetry(
    messages: ContextMessage[],
    summary: ContextSummary,
    slidingWindow: ContextMessage[],
    turnIndex: number,
    turnLatencyMs?: number
  ): ContextTelemetry {
    let rawTranscriptTokens = 0;
    for (const m of messages) {
      rawTranscriptTokens += m.tokenEstimate ?? ContextWindowManager.estimateTokens(m.content);
    }

    const compressedMemoryTokens = ContextWindowManager.estimateTokens(summary.rawSummary);
    let slidingTokens = 0;
    for (const m of slidingWindow) {
      slidingTokens += m.tokenEstimate ?? ContextWindowManager.estimateTokens(m.content);
    }

    const totalActiveTokens = compressedMemoryTokens + slidingTokens;
    const compressionRatio = rawTranscriptTokens > 0
      ? parseFloat((rawTranscriptTokens / Math.max(1, totalActiveTokens)).toFixed(2))
      : 1.0;

    const cacheablePrefixTokens = compressedMemoryTokens;
    const estimatedCacheHitRatio = rawTranscriptTokens > 0
      ? parseFloat((cacheablePrefixTokens / Math.max(1, totalActiveTokens)).toFixed(2))
      : 0.0;

    return {
      turnIndex,
      rawTranscriptTokens,
      compressedMemoryTokens,
      compressionRatio,
      cacheablePrefixTokens,
      estimatedCacheHitRatio,
      turnLatencyMs,
    };
  }

  /**
   * Synthesizes 3-tiered hierarchical memory (Short-Term, Episodic, Systemic).
   */
  public static synthesizeHierarchicalMemory(
    messages: ContextMessage[],
    existingMemory?: HierarchicalMemory
  ): HierarchicalMemory {
    const userMessages = messages.filter((m) => m.role === 'user');
    const concept = userMessages.length > 0
      ? userMessages[0].content.slice(0, 100)
      : existingMemory?.systemic.concept || 'Web Application';

    const confirmedRequirements = [...(existingMemory?.systemic.confirmedRequirements || [])];
    const nonGoals = [...(existingMemory?.systemic.nonGoals || [])];
    const stackConstraints = [...(existingMemory?.systemic.stackConstraints || ['HTML5', 'Vanilla CSS', 'JavaScript ES6+'])];

    for (const msg of messages) {
      const content = msg.content;
      const lower = content.toLowerCase();

      if (lower.includes('add') || lower.includes('create') || lower.includes('enable')) {
        const req = content.replace(/^(please|can you|i want to|add|create)\s+/i, '').slice(0, 100);
        if (!confirmedRequirements.includes(req)) {
          confirmedRequirements.push(req);
        }
      }

      if (lower.includes('no ') || lower.includes('dont') || lower.includes("don't")) {
        const ng = content.slice(0, 100);
        if (!nonGoals.includes(ng)) {
          nonGoals.push(ng);
        }
      }
    }

    const maxTurnIndex = messages.length > 0 ? Math.max(...messages.map((m) => m.turnIndex)) : 0;
    const episodic = [...(existingMemory?.episodic || [])];

    if (maxTurnIndex > 5 && episodic.length === 0) {
      episodic.push({
        turnRange: `Turns 1-5`,
        summary: `Established initial ${concept} structure with core interactivity.`,
        keyChanges: confirmedRequirements.slice(0, 3),
      });
    }

    const shortTerm = messages.slice(-10);

    return {
      shortTerm,
      episodic,
      systemic: {
        concept,
        confirmedRequirements,
        nonGoals,
        stackConstraints,
      },
    };
  }

  /**
   * Synthesizes ContextSummary object.
   */
  public static synthesizeMemorySummary(
    messages: ContextMessage[],
    existingSummary?: ContextSummary
  ): ContextSummary {
    const hierarchicalMemory = ContextWindowManager.synthesizeHierarchicalMemory(
      messages,
      existingSummary?.hierarchicalMemory
    );

    const maxTurnSeen = messages.length > 0 ? Math.max(...messages.map((m) => m.turnIndex)) : 0;
    const decisions = messages
      .filter((m) => m.role === 'user')
      .map((m) => ({ turn: m.turnIndex, description: m.content.slice(0, 100) }));

    let rawSummary = `### Accumulated Systemic Memory (up to Turn ${maxTurnSeen})\n`;
    rawSummary += `**Primary Concept**: ${hierarchicalMemory.systemic.concept}\n`;

    if (hierarchicalMemory.systemic.confirmedRequirements.length > 0) {
      rawSummary += `**Confirmed Requirements**:\n`;
      hierarchicalMemory.systemic.confirmedRequirements.forEach((req, idx) => {
        rawSummary += `  ${idx + 1}. ${req}\n`;
      });
    }

    if (hierarchicalMemory.systemic.nonGoals.length > 0) {
      rawSummary += `**Constraints / Non-Goals**:\n`;
      hierarchicalMemory.systemic.nonGoals.forEach((ng, idx) => {
        rawSummary += `  - ${ng}\n`;
      });
    }

    return {
      concept: hierarchicalMemory.systemic.concept,
      confirmedRequirements: hierarchicalMemory.systemic.confirmedRequirements,
      nonGoals: hierarchicalMemory.systemic.nonGoals,
      decisions,
      rawSummary,
      lastSummarizedTurn: maxTurnSeen,
      hierarchicalMemory,
    };
  }

  /**
   * Prunes and window-bounds dialogue history into sliding window, memory, and telemetry metrics.
   */
  public static processWindow(
    messages: ContextMessage[],
    maxUncompressedTurns = ContextWindowManager.DEFAULT_UNCOMPRESSED_TURNS,
    maxTokens = ContextWindowManager.DEFAULT_MAX_CONTEXT_TOKENS
  ): WindowPruningResult {
    const hierarchicalMemory = ContextWindowManager.synthesizeHierarchicalMemory(messages);
    const summary = ContextWindowManager.synthesizeMemorySummary(messages);

    if (messages.length === 0) {
      const emptyTelemetry = ContextWindowManager.calculateTelemetry([], summary, [], 0);
      return {
        slidingWindow: [],
        summarizedTurnCount: 0,
        totalTokens: 0,
        summary,
        hierarchicalMemory,
        telemetry: emptyTelemetry,
      };
    }

    const maxTurnIndex = Math.max(...messages.map((m) => m.turnIndex));
    const cutoffTurn = Math.max(0, maxTurnIndex - maxUncompressedTurns);

    const olderMessages = messages.filter((m) => m.turnIndex <= cutoffTurn);
    const slidingWindow = messages.filter((m) => m.turnIndex > cutoffTurn);

    let totalTokens = ContextWindowManager.estimateTokens(summary.rawSummary);
    for (const msg of slidingWindow) {
      const tokens = msg.tokenEstimate ?? ContextWindowManager.estimateTokens(msg.content);
      msg.tokenEstimate = tokens;
      totalTokens += tokens;
    }

    const maxSafeTokens = Math.floor(maxTokens * 0.75);
    while (totalTokens > maxSafeTokens && slidingWindow.length > 2) {
      const removed = slidingWindow.shift();
      if (removed) {
        totalTokens -= (removed.tokenEstimate || 0);
      }
    }

    const telemetry = ContextWindowManager.calculateTelemetry(
      messages,
      summary,
      slidingWindow,
      maxTurnIndex
    );

    return {
      slidingWindow,
      summarizedTurnCount: olderMessages.length,
      totalTokens,
      summary,
      hierarchicalMemory,
      telemetry,
    };
  }

  /**
   * Formats system prompt with structured Prompt Caching Markers:
   * 1. Cacheable System Harness Prefix
   * 2. Cacheable Systemic Memory Block
   * 3. Dynamic Uncached Tail Instructions
   */
  public static compileCacheableSystemPrompt(
    modelId: string,
    summary: ContextSummary,
    additionalDirectives?: string
  ): string {
    let systemPrompt = `[CACHEABLE_PREFIX_START]\n`;
    systemPrompt += `You are LUMI, an expert web application vibe coding AI assistant powered by Cloudflare Workers AI model ${modelId}.\n`;
    systemPrompt += `You operate in a multi-turn context session with strict requirement tracking.\n`;
    systemPrompt += `You adopt the Auto-Rolling Roadmap Strategy (ROADMAP.md), Living Developer Wiki Strategy (WIKI.md), and Architectural Decision Records Strategy (ADR.md).\n`;
    systemPrompt += `[CACHEABLE_PREFIX_END]\n\n`;

    systemPrompt += `[CACHEABLE_MEMORY_START]\n`;
    systemPrompt += `${summary.rawSummary}\n`;
    systemPrompt += `[CACHEABLE_MEMORY_END]\n\n`;

    if (additionalDirectives) {
      systemPrompt += `### Active System Directives\n${additionalDirectives}\n\n`;
    }

    systemPrompt += `### Output Format Contract
Your output MUST be a valid JSON object strictly matching this format without markdown wrappers or extra commentary:
{
  "html": "full updated index.html content here",
  "js": "full updated app.js content here",
  "css": "full updated style.css content here",
  "explanation": "short summary of changes applied in this turn",
  "roadmap": "optional updated ROADMAP.md content",
  "wiki": "optional updated WIKI.md content",
  "adr": "optional updated ADR.md content"
}`;

    return systemPrompt;
  }

  public static compileSystemPrompt(
    modelId: string,
    summary: ContextSummary,
    additionalDirectives?: string
  ): string {
    return ContextWindowManager.compileCacheableSystemPrompt(modelId, summary, additionalDirectives);
  }

  /**
   * Computes native Web Crypto SHA-256 hash string for code text.
   */
  public static async computeSha256(content: string): Promise<string> {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(content || '');
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Node.js fallback
    try {
      const crypto = require('crypto');
      return crypto.createHash('sha256').update(content || '').digest('hex');
    } catch {
      let hash = 0;
      for (let i = 0; i < content.length; i++) {
        hash = (hash << 5) - hash + content.charCodeAt(i);
        hash |= 0;
      }
      return `hash_${Math.abs(hash).toString(16)}`;
    }
  }

  /**
   * Compresses full VFS code snapshot to lightweight SHA-256 CAS Blob Hash Pointers.
   * Reduces database row size from ~300KB to ~250 bytes (99.9% Egress Reduction).
   */
  public static async compressSnapshotToCasPointers(code: { html: string; js: string; css: string }): Promise<{
    codeHashes: { htmlHash: string; jsHash: string; cssHash: string };
    pointersSizeBytes: number;
    rawCodeSizeBytes: number;
    egressSavingsPercent: number;
  }> {
    const rawCodeSizeBytes = (code.html || '').length + (code.js || '').length + (code.css || '').length;
    const htmlHash = await ContextWindowManager.computeSha256(code.html || '');
    const jsHash = await ContextWindowManager.computeSha256(code.js || '');
    const cssHash = await ContextWindowManager.computeSha256(code.css || '');

    const codeHashes = { htmlHash, jsHash, cssHash };
    const pointersSizeBytes = JSON.stringify(codeHashes).length;
    const egressSavingsPercent = rawCodeSizeBytes > 0 
      ? Math.max(0, Math.round(((rawCodeSizeBytes - pointersSizeBytes) / rawCodeSizeBytes) * 100))
      : 0;

    return {
      codeHashes,
      pointersSizeBytes,
      rawCodeSizeBytes,
      egressSavingsPercent,
    };
  }
}


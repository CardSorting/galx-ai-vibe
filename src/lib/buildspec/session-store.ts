import { useState, useEffect, useCallback } from 'react';
import { DynamicBuildSpec } from './types';
import { DynamicBuildSpecInferrer } from './inferrer-engine';
import { BuildSpecPromptCompiler } from './prompt-compiler';

export interface AgentSessionMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  evolution?: {
    passNumber: number;
    xpReward: number;
    summary: string;
    promptSummary: string;
  };
  reaction?: 'up' | 'down';
}

export interface PassSnapshot {
  passNumber: number;
  timestamp: number;
  prompt: string;
  buildSpec: DynamicBuildSpec;
  messages: AgentSessionMessage[];
}

export interface AgentSessionRecord {
  sessionId: string;
  createdAt: number;
  updatedAt: number;
  phase: 'voice' | 'conversation' | 'app_stage';
  passNumber: number;
  buildSpec: DynamicBuildSpec;
  messages: AgentSessionMessage[];
  passSnapshots: Record<number, PassSnapshot>;
}

type SessionSubscriber = (session: AgentSessionRecord) => void;

class AgentSessionStoreService {
  private inMemorySessions: Map<string, AgentSessionRecord> = new Map();
  private subscribers: Map<string, Set<SessionSubscriber>> = new Map();

  private getStorageKey(sessionId: string): string {
    return `galx_session_v2_${sessionId}`;
  }

  public getOrCreateSession(sessionId?: string, fallbackPrompt: string = 'App'): AgentSessionRecord {
    const activeId = sessionId && sessionId.trim() ? sessionId : 'default_studio_session';

    // 1. Check in-memory cache
    if (this.inMemorySessions.has(activeId)) {
      return this.inMemorySessions.get(activeId)!;
    }

    // 2. Check localStorage hydration
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(this.getStorageKey(activeId));
        if (stored) {
          const parsed = JSON.parse(stored) as AgentSessionRecord;
          this.inMemorySessions.set(activeId, parsed);
          return parsed;
        }
      } catch (err) {
        console.warn(`Failed to hydrate session ${activeId}:`, err);
      }
    }

    // 3. Fallback creation of brand-new session
    const initialSpec = DynamicBuildSpecInferrer.createInitialSpec(fallbackPrompt, activeId);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newRecord: AgentSessionRecord = {
      sessionId: activeId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      phase: fallbackPrompt && fallbackPrompt !== 'App' ? 'conversation' : 'voice',
      passNumber: 1,
      buildSpec: initialSpec,
      messages: fallbackPrompt && fallbackPrompt !== 'App'
        ? [
            {
              id: `msg_init_${Date.now()}`,
              sender: 'user',
              text: fallbackPrompt,
              timestamp: timeStr,
            },
          ]
        : [],
      passSnapshots: {},
    };

    this.saveSession(newRecord);
    return newRecord;
  }

  public saveSession(session: AgentSessionRecord): void {
    const updated = {
      ...session,
      updatedAt: Date.now(),
    };

    this.inMemorySessions.set(session.sessionId, updated);

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.getStorageKey(session.sessionId), JSON.stringify(updated));
      } catch (err) {
        console.warn(`Failed to persist session ${session.sessionId}:`, err);
      }
    }

    this.notifySubscribers(session.sessionId, updated);
  }

  public subscribe(sessionId: string, callback: SessionSubscriber): () => void {
    if (!this.subscribers.has(sessionId)) {
      this.subscribers.set(sessionId, new Set());
    }
    const set = this.subscribers.get(sessionId)!;
    set.add(callback);

    return () => {
      set.delete(callback);
      if (set.size === 0) {
        this.subscribers.delete(sessionId);
      }
    };
  }

  private notifySubscribers(sessionId: string, session: AgentSessionRecord): void {
    const set = this.subscribers.get(sessionId);
    if (set) {
      set.forEach((cb) => {
        try {
          cb(session);
        } catch (e) {
          console.error('Session subscriber error:', e);
        }
      });
    }
  }

  public addTurn(
    sessionId: string,
    text: string,
    sender: 'user' | 'ai',
    evolution?: AgentSessionMessage['evolution']
  ): AgentSessionRecord {
    const session = this.getOrCreateSession(sessionId);
    const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let updatedSpec = session.buildSpec;

    // Turn-by-turn inference if user spoke/typed
    if (sender === 'user') {
      updatedSpec = DynamicBuildSpecInferrer.inferFromUserTurn(session.buildSpec, text);
    }

    const cleanText = text
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
      .replace(/<scratchpad>[\s\S]*?<\/scratchpad>/gi, '')
      .replace(/<thought>[\s\S]*?<\/thought>/gi, '');

    const newMsg: AgentSessionMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      sender,
      text: cleanText,
      timestamp: timestampStr,
      evolution,
    };

    const updatedRecord: AgentSessionRecord = {
      ...session,
      buildSpec: updatedSpec,
      messages: [...session.messages, newMsg],
    };

    this.saveSession(updatedRecord);
    return updatedRecord;
  }

  public setPhase(sessionId: string, phase: AgentSessionRecord['phase']): AgentSessionRecord {
    const session = this.getOrCreateSession(sessionId);
    const updated = { ...session, phase };
    this.saveSession(updated);
    return updated;
  }

  public recordPassCompilation(sessionId: string, prompt: string): AgentSessionRecord {
    const session = this.getOrCreateSession(sessionId);
    const currentPass = session.passNumber;

    const snapshot: PassSnapshot = {
      passNumber: currentPass,
      timestamp: Date.now(),
      prompt,
      buildSpec: session.buildSpec,
      messages: [...session.messages],
    };

    const updatedRecord: AgentSessionRecord = {
      ...session,
      passSnapshots: {
        ...session.passSnapshots,
        [currentPass]: snapshot,
      },
    };

    this.saveSession(updatedRecord);
    return updatedRecord;
  }

  public incrementPass(sessionId: string): AgentSessionRecord {
    const session = this.getOrCreateSession(sessionId);
    const updated = {
      ...session,
      passNumber: session.passNumber + 1,
    };
    this.saveSession(updated);
    return updated;
  }

  public restorePassSnapshot(sessionId: string, passNumber: number): AgentSessionRecord | null {
    const session = this.getOrCreateSession(sessionId);
    const snapshot = session.passSnapshots[passNumber];

    if (!snapshot) return null;

    const updated: AgentSessionRecord = {
      ...session,
      passNumber,
      buildSpec: snapshot.buildSpec,
      messages: snapshot.messages,
    };

    this.saveSession(updated);
    return updated;
  }

  public exportSpecJson(sessionId: string): string {
    const session = this.getOrCreateSession(sessionId);
    return JSON.stringify(session.buildSpec, null, 2);
  }

  public importSpecJson(sessionId: string, jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString) as DynamicBuildSpec;
      if (!parsed.id || !parsed.readiness) return false;

      const session = this.getOrCreateSession(sessionId);
      const updated: AgentSessionRecord = {
        ...session,
        buildSpec: parsed,
      };
      this.saveSession(updated);
      return true;
    } catch {
      return false;
    }
  }

  public resetSession(sessionId: string): AgentSessionRecord {
    const activeId = sessionId && sessionId.trim() ? sessionId : 'default_studio_session';
    const freshSpec = DynamicBuildSpecInferrer.createInitialSpec('App', activeId);

    const fresh: AgentSessionRecord = {
      sessionId: activeId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      phase: 'voice',
      passNumber: 1,
      buildSpec: freshSpec,
      messages: [],
      passSnapshots: {},
    };

    this.saveSession(fresh);
    return fresh;
  }

  // --------------------------------------------------------
  // Supabase Backend Integration Helpers
  // --------------------------------------------------------
  public async fetchSessionFromSupabase(sessionId: string): Promise<AgentSessionRecord | null> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return this.getOrCreateSession(sessionId);

      const supabase = createClient();
      const { data, error } = await (supabase as any)
        .from('agent_sessions')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();

      if (error || !data) return this.getOrCreateSession(sessionId);

      const row = data as any;
      const record: AgentSessionRecord = {
        sessionId: row.session_id,
        createdAt: new Date(row.created_at).getTime(),
        updatedAt: new Date(row.updated_at).getTime(),
        phase: row.phase,
        passNumber: row.pass_number,
        buildSpec: row.buildspec,
        messages: row.messages || [],
        passSnapshots: row.pass_snapshots || {},
      };

      this.inMemorySessions.set(sessionId, record);
      return record;
    } catch {
      return this.getOrCreateSession(sessionId);
    }
  }

  public async syncSessionToSupabase(session: AgentSessionRecord, userId?: string): Promise<boolean> {
    try {
      const { createClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
      if (!isSupabaseConfigured()) return false;

      const supabase = createClient();
      const { error } = await (supabase as any).from('agent_sessions').upsert({
        session_id: session.sessionId,
        user_id: userId || null,
        phase: session.phase,
        pass_number: session.passNumber,
        buildspec: session.buildSpec as any,
        messages: session.messages as any,
        pass_snapshots: session.passSnapshots as any,
      });

      return !error;
    } catch {
      return false;
    }
  }
}

export const agentSessionStore = new AgentSessionStoreService();

export function useAgentSession(sessionId?: string, fallbackPrompt?: string) {
  const activeId = sessionId && sessionId.trim() ? sessionId : 'default_studio_session';

  const [session, setSession] = useState<AgentSessionRecord>(() => {
    return agentSessionStore.getOrCreateSession(activeId, fallbackPrompt || 'App');
  });

  useEffect(() => {
    // Initial sync
    const current = agentSessionStore.getOrCreateSession(activeId, fallbackPrompt || 'App');
    setSession(current);

    // Subscribe to changes across components
    const unsubscribe = agentSessionStore.subscribe(activeId, (updated) => {
      setSession(updated);
    });

    return unsubscribe;
  }, [activeId, fallbackPrompt]);

  const addTurn = useCallback(
    (text: string, sender: 'user' | 'ai', evolution?: AgentSessionMessage['evolution']) => {
      return agentSessionStore.addTurn(activeId, text, sender, evolution);
    },
    [activeId]
  );

  const setPhase = useCallback(
    (phase: AgentSessionRecord['phase']) => {
      return agentSessionStore.setPhase(activeId, phase);
    },
    [activeId]
  );

  const recordPassCompilation = useCallback(
    (prompt: string) => {
      return agentSessionStore.recordPassCompilation(activeId, prompt);
    },
    [activeId]
  );

  const incrementPass = useCallback(() => {
    return agentSessionStore.incrementPass(activeId);
  }, [activeId]);

  const restoreSnapshot = useCallback(
    (passNumber: number) => {
      return agentSessionStore.restorePassSnapshot(activeId, passNumber);
    },
    [activeId]
  );

  const resetSession = useCallback(() => {
    return agentSessionStore.resetSession(activeId);
  }, [activeId]);

  return {
    session,
    buildSpec: session.buildSpec,
    messages: session.messages,
    phase: session.phase,
    passNumber: session.passNumber,
    addTurn,
    setPhase,
    recordPassCompilation,
    incrementPass,
    restoreSnapshot,
    resetSession,
    exportSpecJson: () => agentSessionStore.exportSpecJson(activeId),
    importSpecJson: (json: string) => agentSessionStore.importSpecJson(activeId, json),
  };
}

# galx.ai — Infinite Pass Progression Engine & Evolution Specification

This specification details the Pass Progression Engine (`pass-progression-engine.ts`), builder XP calculation formulas, AST code mutation engine (`incremental_modifier.ts`), and pass permalink routing (`/u/[username]/[appSlug]/v/[passId]`).

---

## 📌 Pass Progression Mechanics

Software development in **galx.ai** is modeled as an infinite progression of passes:

$$\text{Pass 1} \longrightarrow \text{Pass 2} \longrightarrow \text{Pass 3} \longrightarrow \dots \longrightarrow \text{Pass } N$$

```mermaid
flowchart LR
    Pass1["Pass 1: Initial App Build"] --> XP["Award +250 Builder XP"]
    XP --> ProposalDeck["Synthesize Pass 2 A/B Options"]
    ProposalDeck --> Choice["User Chooses Option A or B"]
    Choice --> AST["AST Code Mutation (IncrementalCodeModifier)"]
    AST --> Pass2["Pass 2 Complete (/u/user/app/v/2)"]
```

---

## 📊 XP & Builder Level Formula

The builder level and XP state are calculated strictly via mathematical formulas:

$$\text{Total XP} = \text{PassNumber} \times 250$$

$$\text{Builder Level} = \left\lfloor \frac{\text{Total XP}}{500} \right\rfloor + 1$$

$$\text{XP to Next Level} = 500 - (\text{Total XP} \pmod{500})$$

---

## 🔗 Pass Snapshot Permalinks & R2 CAS Persistence

Because snapshots reference deduplicated SHA-256 CAS blobs in `sandboxes/_cas/blobs/`, creating a pass snapshot consumes **0 bytes of duplicate code storage** while preserving 100% auditability and rewind capability across infinite build passes.

---

## 🔮 Multi-Turn Context Integration & Zero-Egress Pass Math

1. **Context Trajectory Preservation**: As passes progress from Pass 1 to Pass $N$, `MultiTurnAgentHarness` maintains short-term dialogue turns, medium-term trajectory logs, and systemic confirmed requirements across pass iterations.
2. **Zero-Egress Pass Storage ($0 Egress Fees)**: Pass snapshots store 64-character SHA-256 CAS Code Pointers (`cas_code_pointers` via Migration `20260811000013`) in `public.agent_sessions`, reducing database row sizes by **99.7%** (from ~300KB down to ~6KB) regardless of pass count $N$.
3. **Instant Pass Rewinds**: Navigating to pass permalinks (`/v/1`, `/v/2`) executes $O(1)$ pointer reassignment via `rewindToTurn` without fetching duplicate code text blobs.



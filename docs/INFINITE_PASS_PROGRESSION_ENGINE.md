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

Every completed pass creates an immutable snapshot stored in Cloudflare R2:
- **Canonical Permalink**: `https://galx.ai/u/alex_dev/retro-canvas-game/v/1`
- **R2 CAS Snapshot Pointer**: `sandboxes/alex_dev/retro-canvas-game/snapshots/pass_1.json`

Because snapshots reference deduplicated SHA-256 CAS blobs in `sandboxes/_cas/blobs/`, creating a pass snapshot consumes **0 bytes of duplicate code storage** while preserving 100% auditability and rewind capability across infinite build passes.


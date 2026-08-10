# ADR-013: Intercom Fin AI Floating Messenger Architecture

**Status**: Accepted  
**Date**: August 2026  
**Deciders**: DreamBees AI Engineering & Agentic Systems Group  

---

## 📌 Context & Problem Statement

In **DreamBees AI** (`/Users/bozoegg/Desktop/DreamBeesAI`), traditional monolithic chat sidebars and inline control bars consumed valuable screen real estate away from the live 100% full-bleed application canvas.

To provide a world-class user experience, the system required a lightweight, non-intrusive floating conversational messenger interface mirroring **Intercom Fin AI Agent / Intercom Messenger** standards.

---

## 🎯 Decision Drivers

1. **Full-Bleed Canvas Focus**: The live application iframe must fill 100% of the stage without sidebars or top toolbar clutter.
2. **Intercom Fin AI Aesthetics**: Signature `#5C24FF` to `#0057FF` gradient, `#0057FF` Royal Blue user bubbles, animated typing wave (`• • •`), and Intercom messenger footer.
3. **AST Code Diff Transparency**: Every app code evolution must attach a rich Intercom Pass Evolution Card (`+250 XP`) with a 1-tap modal to inspect live AST code mutations.
4. **Hands-Free & Hotkey Accessibility**: Support embedded microphone input, spoken voice assistant out loud, and `[Cmd + K]` global keyboard hotkey toggling.

---

## 🏗️ Architectural Specification

### 1. Fixed Anchor Launcher (`FloatingAgentBubbleWidget.tsx`)
- The $60\times60\text{px}$ circular launcher (`fixed bottom-5 right-5 z-50`) maintains a static position on the screen, preventing layout shifting or jumping when opening/closing the chat panel.

### 2. Living Context Window Ledger
- Every chat turn appends to the `cumulativeBrief` context window, tracking accumulated token counts ($180 \rightarrow 1,480\text{ tokens}$) and spec completeness ($0\% \rightarrow 100\%$).

### 3. AST Code Diff Inspector (`AstCodeDiffInspectorModal.tsx`)
- Clicking `[ 🔍 View Code Changes ]` on any Pass Evolution card opens a Vercel v0 / Cursor style AST code diff modal displaying line-by-line code additions (`+`) in SessionVfs.

---

## ⚡ Consequences

- **Positive**: 100% full-bleed live app stage with zero overlay clutter.
- **Positive**: Instant `[Cmd + K]` keyboard accessibility anywhere in the app.
- **Positive**: Zero-GC monomorphic object shapes during AST evolution.

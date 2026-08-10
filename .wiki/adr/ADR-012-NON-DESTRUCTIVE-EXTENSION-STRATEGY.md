# ADR-012: Non-Destructive Extension Strategy & Zero-GC Memory Rules

**Status**: Accepted & Enforced  
**Date**: August 2026  
**Scope**: All Subsystems (`src/components/Vibecoding/`, `src/lib/lumi/`, `src/app/api/lumi/`)  

---

## Context & Problem

As new evolutionary passes are added to the Vibecoding Studio, monolithic codebases frequently suffer from:
1. Regression bugs when editing monolithic base files.
2. High Garbage Collection (GC) sweeps caused by creating transient objects during dynamic 60FPS render ticks.
3. Uncontrolled file overwrites during incremental AST updates.

---

## Architectural Decision

To guarantee zero regressions and sub-millisecond execution speeds, **DreamBees AI** adopts **ADR-012**:

### 1. Base Class Immutability
Core service interfaces (`LumiService`, `SessionVfs`) are immutable abstractions. Evolutionary extensions append single-responsibility mutation files composed at the composition root (`VibecodingStudio.tsx`).

### 2. Zero-GC Memory Rules
- Property keys in telemetry objects (`DecisionOption`, `PassState`, `SwarmThoughtStep`) MUST remain monomorphic to ensure V8 TurboFan inline cache optimization.
- Transient objects must not be allocated in high-frequency audio or animation loops.

### 3. Explicit Import Targets
Barrel export files (`index.ts`) across internal feature directories are prohibited. All imports MUST target explicit relative file paths to eliminate circular dependencies.

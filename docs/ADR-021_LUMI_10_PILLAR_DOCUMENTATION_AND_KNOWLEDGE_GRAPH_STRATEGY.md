# ADR-021: LUMI Agent 10-Pillar Enterprise Documentation Suite, AST Knowledge Graph & Automated Health Telemetry Engine

- **Status**: Accepted
- **Subsystem**: Embedded LUMI Agent Harness (`src/lib/lumi/app-docs-engine.ts`, `lumi_service.ts`, `context-window-manager.ts`)
- **Date**: 2026-08-12
- **Authors**: LUMI Engineering Team & AI Architecture Taskforce

---

## 1. Context & Problem Statement

When the embedded **LUMI AI Agent** builds or evolves user web applications across multi-turn vibe coding passes, it requires a robust, structured architectural memory system to ensure:
1. **Institutional Memory**: Preventing the AI agent from breaking existing DOM bindings, state keys, CSS variables, or design patterns across long multi-turn sessions.
2. **Zero-Egress Client Invisibility**: Maintaining full documentation and symbol knowledge graphs in background VFS storage while keeping the end-user preview UI iframe (`/index.html`) fast, lightweight, and clean.
3. **Enterprise Standards Compliance**: Following recognized global software engineering standards (OpenSSF/OWASP Security, Keep a Changelog 1.1.0, MADR 3.0, OpenAPI/JSDoc, ISTQB QA Testing, ISO/IEC/IEEE 42010 Architecture, ISO 25010 SRS).

---

## 2. Decision Outcome

We adopt the **10-Pillar Enterprise Documentation Suite**, **AST Symbol Cross-Reference Knowledge Graph**, and **Automated Health Telemetry Engine** integrated directly into `AppDocsEngine` (`src/lib/lumi/app-docs-engine.ts`).

### The 10-Pillar Documentation Suite (Stored in User App VFS)

1. **`ROADMAP.md` (Auto-Rolling Product Roadmap)**: Agile Rolling Wave Planning & Velocity Telemetry.
2. **`WIKI.md` (Living Developer Knowledge Base)**: C4 Architecture Model & Design System Tokens Matrix.
3. **`ARCHITECTURE.md` (System Architecture Specification)**: ISO/IEC/IEEE 42010 Architecture Description Standard.
4. **`REQUIREMENTS.md` (Software Requirements Specification)**: ISO 25010 Software Product Quality Contract.
5. **`ADR.md` (Architectural Decision Records)**: MADR 3.0 Standard Architectural Decision Ledger.
6. **`SECURITY.md` (Security Architecture & Threat Model)**: OpenSSF / OWASP Software Security Standard.
7. **`CHANGELOG.md` (Automated Release Changelog)**: Keep a Changelog 1.1.0 Standard.
8. **`API.md` (JS & DOM Event API Reference)**: OpenAPI / JS Doc Specifications.
9. **`TESTING.md` (Automated QA Testing & Latency Spec)**: ISTQB / Playwright / E2E Testing Contract.
10. **`DEPLOYMENT.md` (Edge Production Deployment Guide)**: Cloudflare Workers & Edge Hosting Specification.

### Shadow AST Knowledge Graph & Telemetry (`.lumi/` Directory in VFS)

1. **`/.lumi/knowledge_graph.json`**: An indexed AST symbol cross-reference map linking DOM element selectors in `index.html` <-> JS event handlers in `app.js` <-> HSL CSS tokens in `style.css` <-> ADR references in `symbolBindings`.
2. **`/.lumi/health_report.json`**: Automated real-time health telemetry audit calculating Maintainability Index (0-100), 60 FPS Frame Budget Compliance, CSS Token Coverage, and Security Vulnerability status.
3. **`/.lumi/decision_tree.json`**: Structured JSON DAG decision tree tracking turn indices, prompts, architectural rationale, and roadmap snapshots.
4. **`/.lumi/audit_trail.log`**: Chronological human-readable shadow execution audit log.

---

## 3. Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Agent Execution Loop
        UserPrompt["User Vibe Coding Prompt"]
        LumiService["lumiService (buildAppPrompt / executeMultiTurnPrompt)"]
        CFHandler["CloudflareHandler (@cf/zai-org/glm-4.7-flash)"]
        ASTModifier["IncrementalCodeModifier (Fallback AST Patcher)"]
    end

    subgraph Documentation & Telemetry Subsystem
        AppDocsEngine["AppDocsEngine (app-docs-engine.ts)"]
        DocsGen["Generate 10-Pillar Suite (ROADMAP, WIKI, ARCH, REQS, ADR, SEC, CHANGE, API, TEST, DEPLOY)"]
        KGGen["Build AST Knowledge Graph (.lumi/knowledge_graph.json)"]
        HealthGen["Build Health Telemetry (.lumi/health_report.json)"]
    end

    subgraph VFS & Persistence
        VFS["SessionVfs Map"]
        ClientIframe["Client Preview Iframe (Renders /index.html exclusively)"]
        R2CAS["Cloudflare R2 CAS Delta Storage"]
        RestAPI["REST API GET /api/lumi?action=docs|health|knowledge_graph"]
    end

    UserPrompt --> LumiService
    LumiService --> CFHandler
    LumiService --> ASTModifier
    CFHandler --> AppDocsEngine
    ASTModifier --> AppDocsEngine

    AppDocsEngine --> DocsGen
    AppDocsEngine --> KGGen
    AppDocsEngine --> HealthGen

    DocsGen --> VFS
    KGGen --> VFS
    HealthGen --> VFS

    VFS --> ClientIframe
    VFS --> R2CAS
    VFS --> RestAPI
```

---

## 4. Consequences & Benefits

### Positive Consequences
- **Zero Client UI Pollution**: Client app preview iframe loads `/index.html` exclusively; all documentation and knowledge graphs run silently in background VFS.
- **Strict Symbol Integrity**: LUMI agent inspects `.lumi/knowledge_graph.json` during context sliding window turns, preventing broken DOM selectors or variable collisions.
- **Enterprise Ready**: Full compliance with OpenSSF, OWASP, ISO 42010, ISO 25010, and MADR 3.0 standards out of the box.

### Negative Consequences / Tradeoffs
- VFS entry counts increase from 3 files (`/index.html`, `/app.js`, `/style.css`) to 17 files per user application. Handled efficiently via in-memory Map structure and R2 CAS SHA-256 delta pointers.

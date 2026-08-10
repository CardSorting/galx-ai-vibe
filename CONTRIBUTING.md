# Contributing to galx.ai

Thank you for your interest in contributing to **galx.ai — Voice AI Web App Engine & Vibecoding Studio**! We welcome contributions from developers, designers, and open-source enthusiasts.

---

## 🏗️ Development Setup

### Prerequisites
- Node.js 20+
- npm 10+
- Git

### Installation
```bash
# Clone the repository
git clone git@github.com:CardSorting/dreambeesai-vibe.git
cd dreambeesai-vibe

# Install dependencies
npm install

# Start development server
npm run dev

# Run TypeScript type check
npx tsc --noEmit
```

Open [http://localhost:3000](http://localhost:3000) or [http://localhost:3000/explore](http://localhost:3000/explore) in your browser.

---

## ⚡ Git Workflow & Branch Conventions

1. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/user-handle-validation
   # or
   git checkout -b fix/vanity-middleware-rewrite
   ```

2. **Branch Naming Rules**:
   - `feat/*`: New features or user-facing enhancements.
   - `fix/*`: Bug fixes or diagnostic corrections.
   - `docs/*`: Documentation additions or refinements.
   - `refactor/*`: Code refactoring without behavioral changes.

3. **Commit Message Format**:
   Follow conventional commits:
   - `feat: add galx.ai subdomain rewrite to middleware.ts`
   - `fix: resolve transferredApp parameter typing in UserOwnershipHeader`
   - `docs: update system architecture and ADR-013`

---

## 🌐 Architectural Guidelines (ADR-012 & ADR-013)

Following **galx.ai** architecture standards:

1. **URL Schema Normalization**: All new routing must use `LumiUrlSchema` helpers (`getUserProfileUrl`, `getUserAppUrl`, `getVanityAppUrl`). Handles must be normalized via `LumiUrlSchema.normalizeUsername`.
2. **Base Class Immutability**: Base services (`LumiService`, `SessionVfs`) remain immutable across evolutionary passes.
3. **Monomorphic TurboFan Shapes**: Standardized object keys (`AppOwnership`, `UserProfile`, `Collaborator`, `TransferRecord`) ensure inline cache optimizations in V8.
4. **Zero-GC Performance**: Avoid unnecessary object allocations in dynamic render loops.

---

## 🧪 Verification & Pull Request Submission

Before submitting a Pull Request, verify clean compilation and type safety:

```bash
# Run TypeScript type check
npx tsc --noEmit
```

Ensure `npx tsc --noEmit` completes with 0 errors before opening a Pull Request!

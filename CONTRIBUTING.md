# Contributing to DreamBees AI

Thank you for your interest in contributing to **DreamBees AI — Pure Voice Studio**! We welcome contributions from developers, designers, and open-source enthusiasts.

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
```

---

## ⚡ Git Workflow & Branch Conventions

1. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/voice-orb-enhancement
   # or
   git checkout -b fix/speech-recognition-timeout
   ```

2. **Branch Naming Rules**:
   - `feat/*`: New features or user-facing enhancements.
   - `fix/*`: Bug fixes or diagnostic corrections.
   - `docs/*`: Documentation additions or refinements.
   - `refactor/*`: Code refactoring without behavioral changes.

3. **Commit Message Format**:
   Follow conventional commits:
   - `feat: add real-time voice pitch visualizer`
   - `fix: resolve VFS state snapshot rewind glitch`
   - `docs: update system architecture sequence diagram`

---

## 🛡️ Non-Destructive Extension Strategy (`ADR-012`)

When modifying codebase logic:
- **Base Class Immutability**: Base services (`LumiService`, `SessionVfs`) must remain immutable across evolutionary passes.
- **Single-Responsibility Mutation Subdirectories**: Add new evolutionary features in dedicated single-responsibility files in `src/components/Vibecoding/` or `src/lib/lumi/`.
- **Zero-GC Performance Guarantees**: Avoid unnecessary object allocations in dynamic render loops. Maintain monomorphic property keys.

---

## 🧪 Verification & Pull Request Submission

Before submitting a Pull Request, verify clean compilation and type safety:

```bash
# Run production build check
npm run build
```

Ensure all tests pass and `npm run build` completes with 0 TypeScript errors before opening a Pull Request!

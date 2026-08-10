# galx.ai — Security Model, XSS Sanitization & RBAC Specification

This document defines the threat model, handle sanitization policies, Role-Based Access Control (RBAC), and Shadow DOM isolation standards implemented across **galx.ai**.

---

## 🛡️ Security Architecture Overview

```mermaid
flowchart TD
    Input["User Input / Handle"] --> Validator["LumiUrlSchema.validateUsername"]
    Validator -->|Valid Alphanumeric| Service["UserOwnershipService"]
    Validator -->|Invalid / Reserved| Error["Reject HTTP 400 Bad Request"]
    
    Service --> RBAC["Check Active User Role"]
    RBAC -->|Owner / Editor| Modify["Allow Mutation"]
    RBAC -->|Viewer / Unauthorized| Block["Deny Access"]
```

---

## 🔒 Threat Mitigation Standards

### 1. Handle Sanitization & Reserved Keyword Protection
To prevent route hijacking (e.g. attempting to claim handle `@admin`, `@api`, `@explore`, or `@settings`), handles are sanitized against `RESERVED_HANDLES` in `url-schema.ts`:

```typescript
const RESERVED_HANDLES = new Set([
  'api', 'u', 'v', 'studio', 'account', 'explore', 'admin', 'auth', 'settings',
  'trending', 'login', 'signup', 'dashboard', 'billing', 'help', 'docs'
]);
```

### 2. Shadow DOM Encapsulation (`<galx-app>`)
Web Component embeds (`public/widget/galx-app.js`) utilize open Shadow DOM trees to isolate external CSS styling and prevent global namespace pollution.

### 3. Co-Creator Role-Based Access Control (RBAC)
User applications support multi-user collaboration with granular roles:

| Role | Edit Code | Change Visibility | Transfer Ownership | Delete App |
| :--- | :---: | :---: | :---: | :---: |
| **Owner** | ✅ | ✅ | ✅ | ✅ |
| **Editor** | ✅ | ❌ | ❌ | ❌ |
| **Viewer** | ❌ | ❌ | ❌ | ❌ |

---

## ⇄ Ownership Transfer Safety Safeguards

App ownership transfers (`TransferOwnershipModal.tsx`) require explicit user confirmation:
1. User must confirm target recipient handle (`@new_owner`).
2. Recipient username must pass `LumiUrlSchema.validateUsername`.
3. System records an immutable entry in `app.transferHistory` tracking `previousOwnerUsername`, `newOwnerUsername`, and `transferredAt` timestamp.

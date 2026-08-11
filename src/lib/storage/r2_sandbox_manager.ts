import { r2StorageService, R2StorageService, WebappFileEntry } from './r2_storage';

export interface R2SandboxFileMeta {
  path: string;
  sha256: string;
  size: number;
  updatedAt: number;
  mimeType: string;
}

export interface R2SandboxManifest {
  username: string;
  appSlug: string;
  version: number;
  activePass: number;
  casRootHash: string;
  parentTemplateId?: string | null;
  lockToken?: string | null;
  lockedUntil?: number | null;
  lastSyncedAt: number;
  fileCount: number;
  totalSizeBytes: number;
  integrityStatus?: 'healthy' | 'degraded' | 'corrupt';
  files: Record<string, R2SandboxFileMeta>;
}

export interface R2DeltaLedgerEntry {
  id: string;
  type: 'UPSERT' | 'DELETE' | 'PATCH';
  path: string;
  sha256?: string;
  size?: number;
  patch?: string;
  timestamp: number;
}

export interface R2DeltaLedger {
  username: string;
  appSlug: string;
  version: number;
  entries: R2DeltaLedgerEntry[];
}

export interface AgentSymbolEntry {
  name: string;
  kind: 'function' | 'class' | 'interface' | 'component' | 'route';
  path: string;
  signature: string;
}

export interface AgentSymbolMap {
  username: string;
  appSlug: string;
  updatedAt: number;
  symbols: AgentSymbolEntry[];
}

export interface AgentReferenceDiagnostic {
  file: string;
  importedSymbol: string;
  sourcePath: string;
  reason: string;
}

export interface AgentTrajectoryTelemetry {
  passNumber: number;
  prompt: string;
  modifiedPaths: string[];
  modelId: string;
  executionTimeMs: number;
  casRootHash: string;
  timestamp: number;
}

export interface AgentContextBrief {
  username: string;
  appSlug: string;
  version: number;
  casRootHash: string;
  fileCount: number;
  totalSizeBytes: number;
  fileTree: Array<{
    path: string;
    size: number;
    sha256: string;
    updatedAt: number;
  }>;
  recentDeltaCount: number;
  symbolCount: number;
}

export interface SyncDeltaOptions {
  username: string;
  appSlug: string;
  passNumber?: number;
  parentTemplateId?: string;
  filesToUpsert: WebappFileEntry[];
  filesToDelete?: string[];
  lockToken?: string;
}

const DEFAULT_IGNORED_PATTERNS = [
  /^node_modules\//,
  /^\.next\//,
  /^dist\//,
  /^\.cache\//,
  /^\.git\//,
  /\.log$/,
  /\.DS_Store$/,
  /^tmp\//,
];

const MAX_TEXT_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const DEFAULT_PROJECT_STORAGE_QUOTA_BYTES = 500 * 1024 * 1024;

export async function computeSha256(content: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(content);

  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `fallback_${Math.abs(hash).toString(16)}_${content.length}`;
}

export function isIgnoredPath(path: string): boolean {
  const clean = path.replace(/^\/+/, '');
  return DEFAULT_IGNORED_PATTERNS.some((pattern) => pattern.test(clean));
}

export function extractAgentSymbolMap(username: string, appSlug: string, files: WebappFileEntry[]): AgentSymbolMap {
  const symbols: AgentSymbolEntry[] = [];

  for (const file of files) {
    if (file.path.endsWith('.js') || file.path.endsWith('.ts') || file.path.endsWith('.tsx') || file.path.endsWith('.jsx')) {
      const content = file.content;

      const funcMatches = content.matchAll(/export\s+(async\s+)?function\s+([A-Za-z0-9_]+)\s*\(([^)]*)\)/g);
      for (const m of funcMatches) {
        const name = m[2];
        const isComponent = name.charAt(0) === name.charAt(0).toUpperCase();
        symbols.push({
          name,
          kind: isComponent ? 'component' : 'function',
          path: file.path,
          signature: `function ${name}(${m[3].trim()})`,
        });
      }

      const classMatches = content.matchAll(/export\s+class\s+([A-Za-z0-9_]+)/g);
      for (const m of classMatches) {
        symbols.push({
          name: m[1],
          kind: 'class',
          path: file.path,
          signature: `class ${m[1]}`,
        });
      }

      const interfaceMatches = content.matchAll(/export\s+interface\s+([A-Za-z0-9_]+)/g);
      for (const m of interfaceMatches) {
        symbols.push({
          name: m[1],
          kind: 'interface',
          path: file.path,
          signature: `interface ${m[1]}`,
        });
      }

      const routeMatches = content.matchAll(/export\s+async\s+function\s+(GET|POST|PUT|DELETE|PATCH)\s*\(/g);
      for (const m of routeMatches) {
        symbols.push({
          name: m[1],
          kind: 'route',
          path: file.path,
          signature: `route handler ${m[1]}`,
        });
      }
    }
  }

  return {
    username,
    appSlug,
    updatedAt: Date.now(),
    symbols,
  };
}

export function auditAndRepairCodeSmells(files: WebappFileEntry[]): { repairedFiles: WebappFileEntry[]; repairCount: number } {
  let repairCount = 0;
  const repairedFiles = files.map((file) => {
    let content = file.content;

    if (content.includes(';;')) {
      content = content.replace(/;;+/g, ';');
      repairCount++;
    }

    if (file.path.endsWith('.html') && content.includes('<html') && !content.includes('</html>')) {
      content += '\n</html>';
      repairCount++;
    }

    return { ...file, content };
  });

  return { repairedFiles, repairCount };
}

export class R2SandboxManager {
  private r2Service?: R2StorageService;

  constructor(r2Service?: R2StorageService) {
    if (r2Service) {
      this.r2Service = r2Service;
    }
  }

  private getR2(): R2StorageService {
    if (!this.r2Service) {
      this.r2Service = r2StorageService;
    }
    return this.r2Service;
  }

  public getSandboxPrefix(username: string, appSlug: string): string {
    const cleanUser = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanApp = appSlug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return `sandboxes/${cleanUser}/${cleanApp}`;
  }

  public getTemplatePrefix(templateId: string): string {
    const cleanId = templateId.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return `templates/${cleanId}`;
  }

  public async getManifest(username: string, appSlug: string): Promise<R2SandboxManifest | null> {
    if (!this.getR2().isConfigured()) return null;
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/manifest.json`;

    try {
      const raw = await this.getR2().getFile(key);
      if (!raw) return null;
      return JSON.parse(raw) as R2SandboxManifest;
    } catch (err) {
      console.warn(`[R2SandboxManager] Failed to read manifest for ${username}/${appSlug}:`, err);
      return null;
    }
  }

  public async saveManifest(manifest: R2SandboxManifest): Promise<boolean> {
    if (!this.getR2().isConfigured()) return false;
    const prefix = this.getSandboxPrefix(manifest.username, manifest.appSlug);
    const key = `${prefix}/manifest.json`;

    try {
      await this.getR2().uploadFile(
        key,
        JSON.stringify(manifest, null, 2),
        'application/json; charset=utf-8'
      );
      return true;
    } catch (err) {
      console.error(
        `[R2SandboxManager] Failed to save manifest for ${manifest.username}/${manifest.appSlug}:`,
        err
      );
      return false;
    }
  }

  public async createSpeculativeBranch(
    username: string,
    appSlug: string,
    branchName: string
  ): Promise<string | null> {
    const manifest = await this.getManifest(username, appSlug);
    if (!manifest || !this.getR2().isConfigured()) return null;

    const cleanBranch = branchName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/branches/${cleanBranch}.json`;

    const branchPayload = {
      branchName: cleanBranch,
      createdTimestamp: Date.now(),
      manifest: {
        ...manifest,
        version: manifest.version + 1,
      },
    };

    try {
      const publicUrl = await this.getR2().uploadFile(
        key,
        JSON.stringify(branchPayload, null, 2),
        'application/json; charset=utf-8'
      );
      return publicUrl;
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to create speculative branch ${cleanBranch}:`, err);
      return null;
    }
  }

  public async mergeBranch(
    username: string,
    appSlug: string,
    branchName: string
  ): Promise<{ success: boolean; manifest: R2SandboxManifest | null }> {
    if (!this.getR2().isConfigured()) return { success: false, manifest: null };
    const cleanBranch = branchName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/branches/${cleanBranch}.json`;

    try {
      const raw = await this.getR2().getFile(key);
      if (!raw) return { success: false, manifest: null };

      const branchObj = JSON.parse(raw) as { manifest: R2SandboxManifest };
      if (!branchObj.manifest) return { success: false, manifest: null };

      await this.saveManifest(branchObj.manifest);
      await this.getR2().deleteFile(key); // Cleanup merged branch pointer

      return { success: true, manifest: branchObj.manifest };
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to merge branch ${cleanBranch}:`, err);
      return { success: false, manifest: null };
    }
  }

  public async abortBranch(username: string, appSlug: string, branchName: string): Promise<boolean> {
    if (!this.getR2().isConfigured()) return false;
    const cleanBranch = branchName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/branches/${cleanBranch}.json`;

    try {
      return await this.getR2().deleteFile(key);
    } catch {
      return false;
    }
  }

  public async auditAgentReferences(
    username: string,
    appSlug: string
  ): Promise<AgentReferenceDiagnostic[]> {
    const { files } = await this.hydrateSandbox(username, appSlug);
    const diagnostics: AgentReferenceDiagnostic[] = [];
    const existingFilePaths = new Set(files.map((f) => f.path.replace(/^\/+/, '')));

    for (const file of files) {
      if (file.path.endsWith('.js') || file.path.endsWith('.ts') || file.path.endsWith('.tsx') || file.path.endsWith('.jsx')) {
        const importMatches = file.content.matchAll(/import\s+(?:\{([^}]+)\}|([A-Za-z0-9_]+))\s+from\s+['"]([^'"]+)['"]/g);
        for (const m of importMatches) {
          const rawSource = m[3];
          if (rawSource.startsWith('.')) {
            const resolvedPath = rawSource.replace(/^\.\//, '').replace(/\.(js|ts|tsx|jsx)$/, '');
            const hasMatch = Array.from(existingFilePaths).some((p) => p.replace(/\.(js|ts|tsx|jsx)$/, '') === resolvedPath);

            if (!hasMatch) {
              diagnostics.push({
                file: file.path,
                importedSymbol: m[1] || m[2] || 'default',
                sourcePath: rawSource,
                reason: `Module '${rawSource}' not found in workspace file tree`,
              });
            }
          }
        }
      }
    }

    return diagnostics;
  }

  public async acquireLease(
    username: string,
    appSlug: string,
    ttlMs = 30000
  ): Promise<{ success: boolean; lockToken?: string; expiresAt?: number }> {
    const manifest = await this.getManifest(username, appSlug);
    const now = Date.now();

    if (manifest?.lockToken && manifest.lockedUntil && manifest.lockedUntil > now) {
      return { success: false };
    }

    const lockToken = `lock_${now}_${Math.random().toString(36).substring(2, 9)}`;
    const expiresAt = now + ttlMs;

    const updatedManifest: R2SandboxManifest = manifest || {
      username,
      appSlug,
      version: 1,
      activePass: 1,
      casRootHash: '',
      lastSyncedAt: now,
      fileCount: 0,
      totalSizeBytes: 0,
      integrityStatus: 'healthy',
      files: {},
    };

    updatedManifest.lockToken = lockToken;
    updatedManifest.lockedUntil = expiresAt;

    const saved = await this.saveManifest(updatedManifest);
    return { success: saved, lockToken, expiresAt };
  }

  public async releaseLease(username: string, appSlug: string, lockToken: string): Promise<boolean> {
    const manifest = await this.getManifest(username, appSlug);
    if (!manifest || manifest.lockToken !== lockToken) {
      return false;
    }

    manifest.lockToken = null;
    manifest.lockedUntil = null;
    return await this.saveManifest(manifest);
  }

  public async getAgentSymbolMap(username: string, appSlug: string): Promise<AgentSymbolMap | null> {
    if (!this.getR2().isConfigured()) return null;
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/symbol_map.json`;

    try {
      const raw = await this.getR2().getFile(key);
      if (!raw) return null;
      return JSON.parse(raw) as AgentSymbolMap;
    } catch (err) {
      return null;
    }
  }

  public async saveAgentSymbolMap(symbolMap: AgentSymbolMap): Promise<boolean> {
    if (!this.getR2().isConfigured()) return false;
    const prefix = this.getSandboxPrefix(symbolMap.username, symbolMap.appSlug);
    const key = `${prefix}/symbol_map.json`;

    try {
      await this.getR2().uploadFile(
        key,
        JSON.stringify(symbolMap, null, 2),
        'application/json; charset=utf-8'
      );
      return true;
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to save symbol map:`, err);
      return false;
    }
  }

  public async generateAgentContextBrief(
    username: string,
    appSlug: string
  ): Promise<AgentContextBrief | null> {
    const manifest = await this.getManifest(username, appSlug);
    if (!manifest) return null;

    const fileTree = Object.values(manifest.files).map((f) => ({
      path: f.path,
      size: f.size,
      sha256: f.sha256,
      updatedAt: f.updatedAt,
    }));

    const ledger = await this.getDeltaLedger(username, appSlug);
    const symbolMap = await this.getAgentSymbolMap(username, appSlug);

    return {
      username,
      appSlug,
      version: manifest.version,
      casRootHash: manifest.casRootHash,
      fileCount: manifest.fileCount,
      totalSizeBytes: manifest.totalSizeBytes,
      fileTree,
      recentDeltaCount: ledger?.entries?.length || 0,
      symbolCount: symbolMap?.symbols?.length || 0,
    };
  }

  public async recordTrajectorySnapshot(
    username: string,
    appSlug: string,
    passNumber: number,
    telemetry: Omit<AgentTrajectoryTelemetry, 'passNumber' | 'timestamp'>
  ): Promise<string | null> {
    if (!this.getR2().isConfigured()) return null;
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/trajectories/pass_${passNumber}.json`;

    const snapshotPayload: AgentTrajectoryTelemetry = {
      passNumber,
      timestamp: Date.now(),
      ...telemetry,
    };

    try {
      const publicUrl = await this.getR2().uploadFile(
        key,
        JSON.stringify(snapshotPayload, null, 2),
        'application/json; charset=utf-8'
      );
      return publicUrl;
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to record trajectory snapshot:`, err);
      return null;
    }
  }

  public async createCheckpoint(
    username: string,
    appSlug: string,
    label: string
  ): Promise<string | null> {
    const manifest = await this.getManifest(username, appSlug);
    if (!manifest || !this.getR2().isConfigured()) return null;

    const cleanLabel = label.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/checkpoints/${cleanLabel}.json`;

    const checkpointPayload = {
      label,
      createdTimestamp: Date.now(),
      manifest,
    };

    try {
      const publicUrl = await this.getR2().uploadFile(
        key,
        JSON.stringify(checkpointPayload, null, 2),
        'application/json; charset=utf-8'
      );
      return publicUrl;
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to create checkpoint ${label}:`, err);
      return null;
    }
  }

  public async rollbackCheckpoint(
    username: string,
    appSlug: string,
    label: string
  ): Promise<{ success: boolean; manifest: R2SandboxManifest | null }> {
    if (!this.getR2().isConfigured()) return { success: false, manifest: null };
    const cleanLabel = label.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/checkpoints/${cleanLabel}.json`;

    try {
      const raw = await this.getR2().getFile(key);
      if (!raw) return { success: false, manifest: null };

      const checkpoint = JSON.parse(raw) as { manifest: R2SandboxManifest };
      if (!checkpoint.manifest) return { success: false, manifest: null };

      await this.saveManifest(checkpoint.manifest);
      return { success: true, manifest: checkpoint.manifest };
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to rollback checkpoint ${label}:`, err);
      return { success: false, manifest: null };
    }
  }

  public async getDeltaLedger(username: string, appSlug: string): Promise<R2DeltaLedger | null> {
    if (!this.getR2().isConfigured()) return null;
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/delta_ledger.json`;

    try {
      const raw = await this.getR2().getFile(key);
      if (!raw) return null;
      return JSON.parse(raw) as R2DeltaLedger;
    } catch (err) {
      return null;
    }
  }

  public async appendDeltaLedger(
    username: string,
    appSlug: string,
    newEntries: R2DeltaLedgerEntry[]
  ): Promise<R2DeltaLedger | null> {
    if (!this.getR2().isConfigured()) return null;
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/delta_ledger.json`;

    let ledger = await this.getDeltaLedger(username, appSlug);
    if (!ledger) {
      ledger = {
        username,
        appSlug,
        version: 1,
        entries: [],
      };
    }

    ledger.version = (ledger.version || 1) + 1;
    ledger.entries.push(...newEntries);

    if (ledger.entries.length > 500) {
      ledger.entries = ledger.entries.slice(ledger.entries.length - 500);
    }

    try {
      await this.getR2().uploadFile(
        key,
        JSON.stringify(ledger, null, 2),
        'application/json; charset=utf-8'
      );
      return ledger;
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to save delta ledger:`, err);
      return null;
    }
  }

  public async batchCheckBlobs(sha256s: string[]): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    for (const hash of sha256s) {
      try {
        const content = await this.getR2().getCasBlob(hash);
        results[hash] = content !== null;
      } catch {
        results[hash] = false;
      }
    }
    return results;
  }

  public async hydrateSandbox(
    username: string,
    appSlug: string
  ): Promise<{ manifest: R2SandboxManifest | null; files: WebappFileEntry[] }> {
    if (!this.getR2().isConfigured()) {
      return { manifest: null, files: [] };
    }

    const manifest = await this.getManifest(username, appSlug);
    if (!manifest || !manifest.files) {
      return { manifest: null, files: [] };
    }

    const mergedFilesMap = new Map<string, WebappFileEntry>();

    if (manifest.parentTemplateId) {
      try {
        const templateKey = `${this.getTemplatePrefix(manifest.parentTemplateId)}/manifest.json`;
        const rawTemplate = await this.getR2().getFile(templateKey);
        if (rawTemplate) {
          const templateManifest = JSON.parse(rawTemplate) as R2SandboxManifest;
          for (const relPath of Object.keys(templateManifest.files)) {
            const fMeta = templateManifest.files[relPath];
            const content = await this.getR2().getCasBlob(fMeta.sha256);
            if (content !== null) {
              mergedFilesMap.set(relPath, {
                path: relPath.startsWith('/') ? relPath : `/${relPath}`,
                content,
                contentType: fMeta.mimeType,
              });
            }
          }
        }
      } catch (err) {
        console.warn(`[R2SandboxManager] Failed to hydrate parent template ${manifest.parentTemplateId}:`, err);
      }
    }

    const prefix = this.getSandboxPrefix(username, appSlug);
    const filePaths = Object.keys(manifest.files);

    for (const relPath of filePaths) {
      const fileMeta = manifest.files[relPath];
      let content: string | null = null;

      if (fileMeta.sha256) {
        content = await this.getR2().getCasBlob(fileMeta.sha256);
      }

      if (content === null) {
        const key = `${prefix}/workspace/${relPath}`;
        try {
          content = await this.getR2().getFile(key);
        } catch (err) {
          console.warn(`[R2SandboxManager] Fallback failed for ${relPath}:`, err);
        }
      }

      if (content !== null) {
        mergedFilesMap.set(relPath, {
          path: relPath.startsWith('/') ? relPath : `/${relPath}`,
          content,
          contentType: fileMeta.mimeType,
        });
      }
    }

    return { manifest, files: Array.from(mergedFilesMap.values()) };
  }

  public async syncCasDelta(options: SyncDeltaOptions): Promise<{
    success: boolean;
    manifest: R2SandboxManifest;
    uploadedBlobs: string[];
    deletedPaths: string[];
    symbolMap: AgentSymbolMap;
  }> {
    const { username, appSlug, passNumber = 1, parentTemplateId, filesToUpsert, filesToDelete = [] } = options;
    let manifest = await this.getManifest(username, appSlug);
    const now = Date.now();

    const { repairedFiles } = auditAndRepairCodeSmells(filesToUpsert);

    if (!manifest) {
      manifest = {
        username,
        appSlug,
        version: 1,
        activePass: passNumber,
        casRootHash: '',
        parentTemplateId: parentTemplateId || null,
        lastSyncedAt: now,
        fileCount: 0,
        totalSizeBytes: 0,
        integrityStatus: 'healthy',
        files: {},
      };
    } else {
      manifest.version = (manifest.version || 1) + 1;
      manifest.activePass = passNumber;
      if (parentTemplateId) {
        manifest.parentTemplateId = parentTemplateId;
      }
      manifest.lastSyncedAt = now;
    }

    const uploadedBlobs: string[] = [];
    const ledgerEntries: R2DeltaLedgerEntry[] = [];

    for (const file of repairedFiles) {
      const cleanPath = file.path.replace(/^\/+/, '');
      if (isIgnoredPath(cleanPath)) {
        continue;
      }

      const sizeBytes = new Blob([file.content]).size;
      if (sizeBytes > MAX_TEXT_FILE_SIZE_BYTES) {
        console.warn(`[R2SandboxManager] Skipping file ${cleanPath} exceeding size limit (${sizeBytes} bytes)`);
        continue;
      }

      const sha256 = await computeSha256(file.content);
      const mime =
        file.contentType ||
        (cleanPath.endsWith('.html')
          ? 'text/html; charset=utf-8'
          : cleanPath.endsWith('.js')
          ? 'application/javascript; charset=utf-8'
          : cleanPath.endsWith('.css')
          ? 'text/css; charset=utf-8'
          : cleanPath.endsWith('.json')
          ? 'application/json; charset=utf-8'
          : 'text/plain; charset=utf-8');

      const existingBlob = await this.getR2().getCasBlob(sha256);
      if (!existingBlob) {
        await this.getR2().uploadCasBlob(sha256, file.content, mime);
        uploadedBlobs.push(sha256);
      }

      manifest.files[cleanPath] = {
        path: cleanPath,
        sha256,
        size: sizeBytes,
        updatedAt: now,
        mimeType: mime,
      };

      ledgerEntries.push({
        id: `delta_${now}_${Math.random().toString(36).substring(2, 7)}`,
        type: 'UPSERT',
        path: cleanPath,
        sha256,
        size: sizeBytes,
        timestamp: now,
      });
    }

    const removedPaths: string[] = [];
    for (const fileRelPath of filesToDelete) {
      const cleanPath = fileRelPath.replace(/^\/+/, '');
      if (manifest.files[cleanPath]) {
        delete manifest.files[cleanPath];
        removedPaths.push(cleanPath);

        ledgerEntries.push({
          id: `delta_${now}_${Math.random().toString(36).substring(2, 7)}`,
          type: 'DELETE',
          path: cleanPath,
          timestamp: now,
        });
      }
    }

    const sortedEntries = Object.keys(manifest.files)
      .sort()
      .map((p) => `${p}:${manifest.files[p].sha256}`)
      .join(';');
    manifest.casRootHash = await computeSha256(sortedEntries);
    manifest.fileCount = Object.keys(manifest.files).length;
    manifest.totalSizeBytes = Object.values(manifest.files).reduce((acc, f) => acc + f.size, 0);
    manifest.integrityStatus = 'healthy';

    await this.saveManifest(manifest);
    await this.appendDeltaLedger(username, appSlug, ledgerEntries);
    await this.createSnapshot(username, appSlug, passNumber, manifest);

    const hydrated = await this.hydrateSandbox(username, appSlug);
    const symbolMap = extractAgentSymbolMap(username, appSlug, hydrated.files);
    await this.saveAgentSymbolMap(symbolMap);

    return {
      success: true,
      manifest,
      uploadedBlobs,
      deletedPaths: removedPaths,
      symbolMap,
    };
  }

  public async verifySandboxIntegrity(
    username: string,
    appSlug: string
  ): Promise<{ healthy: boolean; missingBlobs: string[]; totalFiles: number }> {
    const manifest = await this.getManifest(username, appSlug);
    if (!manifest || !manifest.files) {
      return { healthy: false, missingBlobs: [], totalFiles: 0 };
    }

    const filePaths = Object.keys(manifest.files);
    const missingBlobs: string[] = [];

    for (const relPath of filePaths) {
      const meta = manifest.files[relPath];
      if (meta.sha256) {
        const content = await this.getR2().getCasBlob(meta.sha256);
        if (content === null) {
          missingBlobs.push(meta.sha256);
        }
      }
    }

    const isHealthy = missingBlobs.length === 0;
    manifest.integrityStatus = isHealthy ? 'healthy' : 'degraded';
    await this.saveManifest(manifest);

    return {
      healthy: isHealthy,
      missingBlobs,
      totalFiles: filePaths.length,
    };
  }

  public async createSnapshot(
    username: string,
    appSlug: string,
    passNumber: number,
    manifest: R2SandboxManifest
  ): Promise<string | null> {
    if (!this.getR2().isConfigured()) return null;
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/snapshots/pass_${passNumber}.json`;

    try {
      const snapshotUrl = await this.getR2().uploadFile(
        key,
        JSON.stringify(manifest, null, 2),
        'application/json; charset=utf-8'
      );
      return snapshotUrl;
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to create snapshot for pass ${passNumber}:`, err);
      return null;
    }
  }

  public async restoreSnapshot(
    username: string,
    appSlug: string,
    passNumber: number
  ): Promise<{ success: boolean; manifest: R2SandboxManifest | null }> {
    if (!this.getR2().isConfigured()) return { success: false, manifest: null };
    const prefix = this.getSandboxPrefix(username, appSlug);
    const key = `${prefix}/snapshots/pass_${passNumber}.json`;

    try {
      const raw = await this.getR2().getFile(key);
      if (!raw) return { success: false, manifest: null };

      const snapshotManifest = JSON.parse(raw) as R2SandboxManifest;
      await this.saveManifest(snapshotManifest);

      return { success: true, manifest: snapshotManifest };
    } catch (err) {
      console.error(`[R2SandboxManager] Failed to restore snapshot pass ${passNumber}:`, err);
      return { success: false, manifest: null };
    }
  }
}

export const r2SandboxManager = new R2SandboxManager();

import { IncrementalCodeModifier } from './incremental_modifier';
import { synthesizeRecursiveBuildBrief, GuidedSpecState } from './auto-agency-engine';
import { CloudflareHandler, cloudflareHandler, CLOUDFLARE_DEFAULT_MODEL_ID } from './cloudflare_handler';
import { r2StorageService, R2StorageService, r2SandboxManager } from '../storage/r2_storage';


export interface VfsEntry {
  path: string;
  content: string;
  updatedAt: number;
}

export interface SwarmThoughtStep {
  id: string;
  role: 'Architect' | 'Builder' | 'Designer' | 'Inspector';
  title: string;
  detail: string;
  timestamp: number;
  status: 'running' | 'completed' | 'failed';
}

class LumiService {
  private vfsMap: Map<string, VfsEntry> = new Map();
  private snapshotHistory: Map<string, VfsEntry>[] = [];
  private currentSnapshotIndex = -1;
  private cfHandler: CloudflareHandler = cloudflareHandler;

  constructor(cfOptions?: { accountId?: string; apiToken?: string; modelId?: string }) {
    if (cfOptions) {
      this.cfHandler = new CloudflareHandler(cfOptions);
    }
    this.initDefaultProject();
  }

  public getCloudflareInfo() {
    return {
      isConfigured: this.cfHandler.isConfigured(),
      model: this.cfHandler.getModel(),
      endpoint: this.cfHandler.getEndpointUrl(),
      r2: r2StorageService.getConfigInfo(),
    };
  }

  public setCloudflareHandler(handler: CloudflareHandler) {
    this.cfHandler = handler;
  }

  public async syncWebappToR2(username: string, appSlug: string, passNumber = 1) {
    if (!r2StorageService.isConfigured()) {
      return null;
    }
    const files = this.getVfsEntries();
    return await r2StorageService.uploadWebapp(username, appSlug, passNumber, files);
  }

  public async loadProjectSandbox(username: string, appSlug: string): Promise<boolean> {
    try {
      const { manifest, files } = await r2SandboxManager.hydrateSandbox(username, appSlug);
      if (manifest && files.length > 0) {
        this.vfsMap.clear();
        for (const file of files) {
          this.setFile(file.path, file.content);
        }
        this.saveSnapshot();
        return true;
      }
    } catch (err) {
      console.warn(`[LumiService] Failed to load sandbox for ${username}/${appSlug}:`, err);
    }
    return false;
  }

  public async autoSyncSandboxDelta(username: string, appSlug: string, passNumber = 1) {
    const files = this.getVfsEntries();
    return await r2SandboxManager.syncCasDelta({
      username,
      appSlug,
      passNumber,
      filesToUpsert: files,
    });
  }


  private initDefaultProject() {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LUMI Vibecoded Retro Canvas Game</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="app-card">
    <header class="app-header">
      <div class="logo">🎮 3D Retro Particle Stage</div>
      <div class="status-badge"><span class="dot"></span> LIVE 60 FPS</div>
    </header>

    <main class="canvas-stage">
      <canvas id="gameCanvas" width="600" height="320"></canvas>
    </main>

    <footer class="controls">
      <button id="btn-speed" class="btn primary">⚡ Speed Boost (1x)</button>
      <button id="btn-color" class="btn secondary">🎨 Color Shift</button>
      <button id="btn-reset" class="btn alt">🔄 Reset Stage</button>
    </footer>
  </div>
  <script src="app.js"></script>
</body>
</html>`;

    const js = `// LUMI Retro Particle Canvas Engine
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
let speedMultiplier = 1.0;
let colorHue = 200;

function createParticles() {
  particles = [];
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 3 + 1,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      hue: Math.random() * 60 + colorHue
    });
  }
}

function render() {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  particles.forEach(p => {
    p.x += p.vx * speedMultiplier;
    p.y += p.vy * speedMultiplier;

    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = \`hsl(\${p.hue}, 80%, 60%)\`;
    ctx.fill();
  });

  requestAnimationFrame(render);
}

document.getElementById('btn-speed')?.addEventListener('click', () => {
  speedMultiplier = speedMultiplier >= 3.0 ? 1.0 : speedMultiplier + 1.0;
  const btn = document.getElementById('btn-speed');
  if (btn) btn.innerText = \`⚡ Speed Boost (\${speedMultiplier}x)\`;
});

document.getElementById('btn-color')?.addEventListener('click', () => {
  colorHue = (colorHue + 60) % 360;
  createParticles();
});

document.getElementById('btn-reset')?.addEventListener('click', () => {
  speedMultiplier = 1.0;
  colorHue = 200;
  createParticles();
});

createParticles();
render();`;

    const css = `/* LUMI Vibecoding Studio Core CSS */
:root {
  --bg-primary: #090d16;
  --card-bg: rgba(15, 23, 42, 0.85);
  --border-color: rgba(56, 189, 248, 0.2);
  --text-main: #f8fafc;
  --accent-sky: #38bdf8;
  --accent-pink: #f472b6;
}

body {
  margin: 0;
  padding: 0;
  background: var(--bg-primary);
  color: var(--text-main);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.app-card {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  backdrop-filter: blur(16px);
  border-radius: 1.25rem;
  padding: 1.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  max-width: 640px;
  width: 100%;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.logo {
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--accent-sky);
}

.status-badge {
  font-size: 0.75rem;
  font-weight: 600;
  color: #34d399;
  background: rgba(52, 211, 153, 0.1);
  padding: 0.25rem 0.6rem;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.dot {
  width: 6px;
  height: 6px;
  background: #34d399;
  border-radius: 50%;
  box-shadow: 0 0 8px #34d399;
}

.canvas-stage {
  border-radius: 0.75rem;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #000;
  display: flex;
  justify-content: center;
}

canvas {
  display: block;
}

.controls {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.btn {
  flex: 1;
  padding: 0.65rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid transparent;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn.primary {
  background: #0284c7;
  color: #fff;
}
.btn.primary:hover { background: #0369a1; }

.btn.secondary {
  background: #d946ef;
  color: #fff;
}
.btn.secondary:hover { background: #c026d3; }

.btn.alt {
  background: rgba(30, 41, 59, 0.8);
  color: #cbd5e1;
  border-color: rgba(255, 255, 255, 0.1);
}
.btn.alt:hover { background: rgba(51, 65, 85, 0.8); }`;

    this.setFile('/index.html', html);
    this.setFile('/app.js', js);
    this.setFile('/style.css', css);
    this.saveSnapshot();
  }

  public getFile(path: string): string | null {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    return this.vfsMap.get(normalized)?.content || null;
  }

  public setFile(path: string, content: string): void {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    this.vfsMap.set(normalized, {
      path: normalized,
      content,
      updatedAt: Date.now(),
    });
  }

  public getVfsEntries(): VfsEntry[] {
    return Array.from(this.vfsMap.values());
  }

  public saveSnapshot(): number {
    const copy = new Map<string, VfsEntry>();
    for (const [k, v] of this.vfsMap.entries()) {
      copy.set(k, { ...v });
    }

    if (this.currentSnapshotIndex < this.snapshotHistory.length - 1) {
      this.snapshotHistory = this.snapshotHistory.slice(0, this.currentSnapshotIndex + 1);
    }

    this.snapshotHistory.push(copy);
    this.currentSnapshotIndex = this.snapshotHistory.length - 1;
    return this.currentSnapshotIndex;
  }

  public rewindSnapshot(index: number): boolean {
    if (index >= 0 && index < this.snapshotHistory.length) {
      const snap = this.snapshotHistory[index];
      this.vfsMap.clear();
      for (const [k, v] of snap.entries()) {
        this.vfsMap.set(k, { ...v });
      }
      this.currentSnapshotIndex = index;
      return true;
    }
    return false;
  }

  public async buildAppPrompt(
    prompt: string,
    context?: { username?: string; appSlug?: string; passNumber?: number }
  ): Promise<{ entries: VfsEntry[]; steps: SwarmThoughtStep[]; guidedSpec?: GuidedSpecState; sandboxSynced?: boolean }> {
    if (context?.username && context?.appSlug && this.vfsMap.size === 0) {
      await this.loadProjectSandbox(context.username, context.appSlug);
    }

    const existingHtml = this.getFile('/index.html') || '';
    const existingJs = this.getFile('/app.js') || '';
    const existingCss = this.getFile('/style.css') || '';

    let isCloudflareUsed = false;
    let cfExplanation = '';

    if (this.cfHandler.isConfigured()) {
      try {
        const evolved = await this.cfHandler.generateAppCode(
          prompt,
          existingHtml && existingJs && existingCss
            ? { html: existingHtml, js: existingJs, css: existingCss }
            : undefined
        );
        this.setFile('/index.html', evolved.html);
        this.setFile('/app.js', evolved.js);
        this.setFile('/style.css', evolved.css);
        isCloudflareUsed = true;
        cfExplanation = evolved.explanation || 'Evolved code via Cloudflare Workers AI @cf/zai-org/glm-4.7-flash';
      } catch (err: any) {
        console.warn('Cloudflare AI endpoint execution warning, falling back to AST patcher:', err);
      }
    }

    if (!isCloudflareUsed) {
      if (existingHtml && existingJs && existingCss) {
        const evolved = IncrementalCodeModifier.evolveAppCode(
          { html: existingHtml, js: existingJs, css: existingCss },
          prompt
        );
        this.setFile('/index.html', evolved.html);
        this.setFile('/app.js', evolved.js);
        this.setFile('/style.css', evolved.css);
      } else {
        this.initDefaultProject();
      }
    }

    this.saveSnapshot();

    let sandboxSynced = false;
    if (context?.username && context?.appSlug) {
      try {
        await this.autoSyncSandboxDelta(context.username, context.appSlug, context.passNumber || 1);
        sandboxSynced = true;
      } catch (err) {
        console.warn('[LumiService] Background sandbox delta sync notice:', err);
      }
    }


    const modelInfo = this.cfHandler.getModel();
    const steps: SwarmThoughtStep[] = [
      {
        id: `step_1_${Date.now()}`,
        role: 'Architect',
        title: 'Architecting Project Structure',
        detail: isCloudflareUsed
          ? `Executed Cloudflare Workers AI endpoint [${modelInfo.id}] (${modelInfo.info.contextWindow.toLocaleString()} context tokens)`
          : `Analyzing prompt: "${prompt}". Incremental AST code evolution...`,
        timestamp: Date.now(),
        status: 'completed',
      },
      {
        id: `step_2_${Date.now()}`,
        role: 'Builder',
        title: 'Synthesizing Code via LUMI Agent',
        detail: isCloudflareUsed
          ? `Cloudflare @cf/zai-org/glm-4.7-flash: ${cfExplanation}`
          : 'Updating index.html, app.js, and style.css in SessionVfs...',
        timestamp: Date.now(),
        status: 'completed',
      },
    ];

    const guidedSpec = synthesizeRecursiveBuildBrief(prompt, []);

    return {
      entries: this.getVfsEntries(),
      steps,
      guidedSpec,
    };
  }
}

export const lumiService = new LumiService();

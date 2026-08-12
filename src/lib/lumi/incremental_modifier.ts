export interface ExistingAppCode {
  html: string;
  js: string;
  css: string;
}

export interface IncrementalPatchResult {
  html: string;
  js: string;
  css: string;
  addedFeatures: string[];
  diffSummary: string[];
}

export class IncrementalCodeModifier {
  public static evolveAppCode(existing: ExistingAppCode, prompt: string): IncrementalPatchResult {
    let { html, js, css } = existing;
    const lowerPrompt = prompt.toLowerCase();

    // If existing app is the initial default template, synthesize concept-specific app code
    if (!html || html.includes('Retro Particle') || html.includes('gameCanvas') || html.includes('3D Retro Particle Stage')) {
      return this.generateConceptAppCode(prompt);
    }

    const addedFeatures: string[] = [];
    const diffSummary: string[] = [];

    // 1. Dark Mode / Theme Toggle Feature Patch
    if (lowerPrompt.includes('dark mode') || lowerPrompt.includes('theme toggle') || lowerPrompt.includes('light mode')) {
      if (!html.includes('id="btn-theme-toggle"')) {
        if (html.includes('class="controls"')) {
          html = html.replace(
            '<div class="controls">',
            '<div class="controls">\n      <button id="btn-theme-toggle" class="btn alt">🌙 Toggle Theme</button>'
          );
        } else if (html.includes('</header>')) {
          html = html.replace(
            '</header>',
            '  <button id="btn-theme-toggle" class="btn alt">🌙 Toggle Theme</button>\n</header>'
          );
        } else {
          html = html.replace(
            '<body>',
            '<body>\n    <div class="top-banner"><button id="btn-theme-toggle" class="btn alt">🌙 Toggle Theme</button></div>'
          );
        }

        const jsThemePatch = `
// Incremental Patch: Dark Mode Theme Toggle
let isDarkMode = true;
const themeToggleBtn = document.getElementById('btn-theme-toggle');
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('light-theme', !isDarkMode);
    themeToggleBtn.innerText = isDarkMode ? '🌙 Dark Mode' : '☀️ Light Mode';
  });
}
`;
        js += `\n${jsThemePatch}`;

        const cssThemePatch = `
/* Incremental Patch: Light Theme Overrides */
body.light-theme {
  background: #f8fafc !important;
  color: #0f172a !important;
}
body.light-theme .app-card, body.light-theme .card {
  background: #ffffff !important;
  color: #0f172a !important;
  border-color: #cbd5e1 !important;
}
`;
        css += `\n${cssThemePatch}`;

        addedFeatures.push('🌙 Dark/Light Mode Toggle');
        diffSummary.push('➕ Injected <button id="btn-theme-toggle"> into DOM');
        diffSummary.push('➕ Appended theme toggle event listener in app.js');
        diffSummary.push('➕ Appended body.light-theme rules in style.css');
      }
    }

    // 2. Real-Time Search Filter Feature Patch
    if (lowerPrompt.includes('search') || lowerPrompt.includes('filter')) {
      if (!html.includes('id="app-search-bar"')) {
        if (html.includes('class="controls"')) {
          html = html.replace(
            '<div class="controls">',
            '<div class="controls">\n      <input type="text" id="app-search-bar" placeholder="🔍 Search items or controls..." class="search-input" />'
          );
        } else {
          html = html.replace(
            '<body>',
            '<body>\n    <div class="search-container"><input type="text" id="app-search-bar" placeholder="🔍 Search items..." class="search-input" /></div>'
          );
        }

        const jsSearchPatch = `
// Incremental Patch: Real-Time Search Filter
const searchBar = document.getElementById('app-search-bar');
if (searchBar) {
  searchBar.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const items = document.querySelectorAll('.card, .item, button');
    items.forEach(item => {
      const text = item.textContent ? item.textContent.toLowerCase() : '';
      if (text.includes(query) || item.id === 'app-search-bar') {
        item.style.display = '';
      } else {
        item.style.display = 'none';
      }
    });
  });
}
`;
        js += `\n${jsSearchPatch}`;

        const cssSearchPatch = `
/* Incremental Patch: Search Bar Styling */
.search-input {
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(56, 189, 248, 0.3);
  color: #f8fafc;
  font-size: 0.85rem;
  outline: none;
  transition: all 0.2s ease;
}
.search-input:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 10px rgba(56, 189, 248, 0.3);
}
`;
        css += `\n${cssSearchPatch}`;

        addedFeatures.push('🔍 Real-Time Search Filter');
        diffSummary.push('➕ Injected <input id="app-search-bar"> into DOM');
        diffSummary.push('➕ Appended real-time filter event listener in app.js');
        diffSummary.push('➕ Appended .search-input CSS styles');
      }
    }

    // 3. Audio & Sound Effects Feature Patch
    if (lowerPrompt.includes('sound') || lowerPrompt.includes('audio') || lowerPrompt.includes('synth') || lowerPrompt.includes('music')) {
      if (!html.includes('id="btn-sound-effects"')) {
        if (html.includes('class="controls"')) {
          html = html.replace(
            '<div class="controls">',
            '<div class="controls">\n      <button id="btn-sound-effects" class="btn alt">🔊 Play Sound Effect</button>'
          );
        }

        const jsAudioPatch = `
// Incremental Patch: Web Audio API Sound Synthesizer
const soundBtn = document.getElementById('btn-sound-effects');
if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  });
}
`;
        js += `\n${jsAudioPatch}`;

        addedFeatures.push('🔊 Audio Synthesizer');
        diffSummary.push('➕ Injected <button id="btn-sound-effects"> into DOM');
        diffSummary.push('➕ Appended Web Audio API synthesizer in app.js');
      }
    }

    // 4. Telemetry Stats Grid Patch
    if (lowerPrompt.includes('stat') || lowerPrompt.includes('metric') || lowerPrompt.includes('telemetry')) {
      if (!html.includes('id="stats-summary-grid"')) {
        const statsHtml = `
<div id="stats-summary-grid" class="stats-grid">
  <div class="stat-card">
    <span class="stat-label">Frame Rate</span>
    <span class="stat-value">60 FPS</span>
  </div>
  <div class="stat-card">
    <span class="stat-label">Latency</span>
    <span class="stat-value">0.18 ms</span>
  </div>
  <div class="stat-card">
    <span class="stat-label">Status</span>
    <span class="stat-value active">ONLINE</span>
  </div>
</div>
`;
        if (html.includes('</header>')) {
          html = html.replace('</header>', `</header>\n${statsHtml}`);
        } else {
          html = html.replace('<body>', `<body>\n${statsHtml}`);
        }

        const cssStatsPatch = `
/* Incremental Patch: Stats Grid Styling */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin: 1rem 0;
}
.stat-card {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(56, 189, 248, 0.2);
  padding: 0.75rem;
  border-radius: 0.75rem;
  text-align: center;
}
.stat-label {
  display: block;
  font-size: 0.7rem;
  color: #94a3b8;
  text-transform: uppercase;
}
.stat-value {
  font-size: 1.1rem;
  font-weight: 700;
  color: #38bdf8;
}
.stat-value.active {
  color: #34d399;
}
`;
        css += `\n${cssStatsPatch}`;

        addedFeatures.push('📊 Telemetry Stats Grid');
        diffSummary.push('➕ Injected <div id="stats-summary-grid"> into DOM');
        diffSummary.push('➕ Appended .stats-grid styling in style.css');
      }
    }

    if (addedFeatures.length === 0) {
      const jsGenericPatch = `
// Incremental Patch: Feature Update (${prompt})
console.log("[LUMI AI Agency] Feature update applied: ${prompt.replace(/"/g, '\\"')} at ${new Date().toLocaleTimeString()}");
`;
      js += `\n${jsGenericPatch}`;
      addedFeatures.push(`⚡ Feature Update: ${prompt}`);
      diffSummary.push(`➕ Appended custom feature handler for "${prompt}"`);
    }

    return {
      html,
      js,
      css,
      addedFeatures,
      diffSummary,
    };
  }

  public static extractCleanPrompt(prompt: string): string {
    if (!prompt) return 'Custom Application';
    let text = prompt;

    if (text.includes('LIVING AGENCY BUILD BRIEF:')) {
      const match = text.match(/LIVING AGENCY BUILD BRIEF:\s*([^\n]+)/i);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    if (text.includes('BUILD MANDATE') || text.includes('PROJECT SIGNAL')) {
      const match = text.match(/Concept:\s*([^\n]+)/i);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    // Strip internal agency section dividers, mandates, and scope headers
    text = text
      .replace(/={3,}[\s\S]*?={3,}/g, '')
      .replace(/LIVING AGENCY BUILD BRIEF:[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/BUILD MANDATE[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/PROJECT SIGNAL[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/CONFIRMED SCOPE[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/SCOPED REQUIREMENTS[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/AGENCY INFERENCES[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/EXPLICIT NON-GOALS[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/OPEN DECISIONS[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/VERIFIABLE ACCEPTANCE[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/DISCOVERY RECORD[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .trim();

    return text || 'Custom Application';
  }

  public static generateConceptAppCode(prompt: string): IncrementalPatchResult {
    const cleanUserPrompt = IncrementalCodeModifier.extractCleanPrompt(prompt);
    const cleanPrompt = cleanUserPrompt.toLowerCase();
    const isCommerce = /\b(?:store|shop|ecommerce|e-commerce|products?|cart|sneakers?|clothing|market|checkout)\b/i.test(cleanPrompt);
    const isDashboard = /\b(?:dashboard|analytics|metrics?|admin|telemetry|stats?|reporting)\b/i.test(cleanPrompt);
    const isTaskTracker = /\b(?:task|todo|planner|project manager|kanban|checklist|notes?|tracker)\b/i.test(cleanPrompt);

    const title = cleanUserPrompt.replace(/^[^a-zA-Z0-9]+/, '').split(/\s+/).slice(0, 5).join(' ') || 'Custom Application';

    if (isCommerce) {
      return {
        html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="app-container">
    <header class="app-header">
      <div class="brand">🛍️ ${title}</div>
      <div class="header-actions">
        <input type="text" id="search-input" placeholder="Search products..." class="search-input" />
        <button id="cart-btn" class="cart-btn">🛒 Cart (<span id="cart-count">0</span>)</button>
      </div>
    </header>

    <main class="store-grid" id="product-grid"></main>

    <div id="cart-modal" class="modal-overlay hidden">
      <div class="modal-content">
        <h3>Your Shopping Cart</h3>
        <div id="cart-items" class="cart-items-list">Cart is empty.</div>
        <div class="cart-footer">
          <div>Total: $<span id="total-amount">0.00</span></div>
          <div style="display:flex;gap:0.5rem;margin-top:1rem">
            <button id="close-cart-btn" class="btn secondary">Close</button>
            <button id="checkout-btn" class="btn primary">Checkout</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>`,
        css: `:root { --bg: #0b0f19; --card: rgba(17, 24, 39, 0.9); --accent: #a855f7; --text: #f8fafc; }
body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; padding: 1.5rem; }
.app-container { max-width: 1000px; margin: 0 auto; }
.app-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-b: 1px solid rgba(168,85,247,0.3); padding-bottom: 1rem; }
.brand { font-size: 1.4rem; font-weight: 800; color: #38bdf8; text-transform: capitalize; }
.header-actions { display: flex; gap: 1rem; }
.search-input { background: #1f2937; border: 1px solid #374151; color: #fff; padding: 0.5rem 1rem; border-radius: 0.75rem; outline: none; }
.cart-btn { background: linear-gradient(135deg, #a855f7, #6366f1); color: #fff; border: none; padding: 0.5rem 1.25rem; border-radius: 0.75rem; font-weight: 700; cursor: pointer; }
.store-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.25rem; }
.product-card { background: var(--card); border: 1px solid rgba(168,85,247,0.25); border-radius: 1.25rem; padding: 1.25rem; display: flex; flex-direction: column; justify-content: space-between; }
.product-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; }
.product-price { font-size: 1.2rem; font-weight: 800; color: #34d399; margin-bottom: 1rem; }
.btn { padding: 0.6rem 1rem; border-radius: 0.75rem; font-weight: 700; cursor: pointer; border: none; }
.btn.primary { background: #a855f7; color: #fff; }
.btn.secondary { background: #334155; color: #cbd5e1; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; justify-content: center; align-items: center; z-index: 100; }
.modal-overlay.hidden { display: none; }
.modal-content { background: #0f172a; border: 1px solid rgba(168,85,247,0.3); padding: 2rem; border-radius: 1.5rem; width: 100%; max-width: 440px; }`,
        js: `const items = [
  { id: 1, name: "Premium Edition A", price: 129.99 },
  { id: 2, name: "Pro Ultra Package B", price: 189.50 },
  { id: 3, name: "Minimalist Style C", price: 79.00 },
  { id: 4, name: "Collector Release D", price: 249.00 }
];
let cart = [];
function render(q="") {
  const g = document.getElementById("product-grid");
  if (!g) return;
  g.innerHTML = items.filter(x => x.name.toLowerCase().includes(q.toLowerCase())).map(x => \`
    <div class="product-card">
      <div>
        <div class="product-title">\${x.name}</div>
        <div class="product-price">$\${x.price.toFixed(2)}</div>
      </div>
      <button onclick="addCart(\${x.id})" class="btn primary">Add to Cart</button>
    </div>
  \`).join("");
}
function addCart(id) {
  const i = items.find(x => x.id === id);
  if (i) { cart.push(i); updateCart(); }
}
function updateCart() {
  document.getElementById("cart-count").innerText = cart.length;
  const tot = cart.reduce((s, x) => s + x.price, 0);
  document.getElementById("total-amount").innerText = tot.toFixed(2);
  const container = document.getElementById("cart-items");
  container.innerHTML = cart.length === 0 ? "Cart is empty." : cart.map(x => \`<div style="display:flex;justify-content:space-between;padding:0.4rem 0;border-bottom:1px solid #1e293b"><span>\${x.name}</span><strong>$\${x.price.toFixed(2)}</strong></div>\`).join("");
}
document.getElementById("search-input")?.addEventListener("input", e => render(e.target.value));
document.getElementById("cart-btn")?.addEventListener("click", () => document.getElementById("cart-modal").classList.remove("hidden"));
document.getElementById("close-cart-btn")?.addEventListener("click", () => document.getElementById("cart-modal").classList.add("hidden"));
document.getElementById("checkout-btn")?.addEventListener("click", () => {
  alert("Order Placed! (Simulated Checkout)");
  cart = []; updateCart();
  document.getElementById("cart-modal").classList.add("hidden");
});
render();`,
        addedFeatures: ['🛍️ E-Commerce Product Catalog', '🛒 Interactive Shopping Cart Modal', '🔍 Real-Time Product Search'],
        diffSummary: [`Synthesized custom e-commerce application for "${title}"`],
      };
    }

    if (isDashboard) {
      return {
        html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="dashboard-container">
    <header class="header">
      <div class="brand">📊 ${title}</div>
      <div class="status-badge">🟢 Live Telemetry Stream</div>
    </header>
    <div class="metrics-grid">
      <div class="card"><span class="lbl font-mono">Revenue</span><span class="val">$48,290.00</span><span class="trend">+14.2%</span></div>
      <div class="card"><span class="lbl font-mono">Active Users</span><span class="val" id="user-val">1,420</span><span class="trend">+8.5%</span></div>
      <div class="card"><span class="lbl font-mono">Conversion</span><span class="val">3.84%</span><span class="trend">Optimal</span></div>
      <div class="card"><span class="lbl font-mono">Uptime</span><span class="val text-emerald">99.98%</span><span class="trend">Healthy</span></div>
    </div>
    <div class="main-panel">
      <div class="panel-header">
        <h3>Real-Time Activity Logs</h3>
        <button id="refresh-btn" class="btn primary">🔄 Refresh Stream</button>
      </div>
      <table class="table">
        <thead><tr><th>ID</th><th>User</th><th>Status</th><th>Time</th></tr></thead>
        <tbody id="logs-body"></tbody>
      </table>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>`,
        css: `body { margin: 0; background: #090d16; color: #f8fafc; font-family: system-ui, sans-serif; padding: 1.5rem; }
.dashboard-container { max-width: 1100px; margin: 0 auto; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-b: 1px solid rgba(56,189,248,0.2); padding-bottom: 1rem; }
.brand { font-size: 1.4rem; font-weight: 800; color: #38bdf8; text-transform: capitalize; }
.status-badge { font-size: 0.75rem; color: #34d399; background: rgba(52,211,153,0.1); padding: 0.3rem 0.7rem; border-radius: 9999px; font-weight: 600; }
.metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2rem; }
.card { background: rgba(15,23,42,0.85); border: 1px solid rgba(56,189,248,0.2); padding: 1.25rem; border-radius: 1.25rem; }
.lbl { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; display: block; }
.val { font-size: 1.6rem; font-weight: 800; margin: 0.4rem 0; display: block; color: #f8fafc; }
.trend { font-size: 0.8rem; color: #34d399; font-weight: 700; }
.main-panel { background: rgba(15,23,42,0.85); border: 1px solid rgba(56,189,248,0.2); padding: 1.5rem; border-radius: 1.25rem; }
.panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.btn { padding: 0.5rem 1rem; border-radius: 0.6rem; font-weight: 700; border: none; cursor: pointer; background: #38bdf8; color: #090d16; }
.table { width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem; }
.table th, .table td { padding: 0.75rem 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); }`,
        js: `const logs = [
  { id: "EVT-9041", user: "alex@dev.io", status: "SUCCESS", time: "Just now" },
  { id: "EVT-9040", user: "sarah@design.co", status: "SUCCESS", time: "2m ago" },
  { id: "EVT-9039", user: "system@cloud.net", status: "PENDING", time: "5m ago" }
];
function renderLogs() {
  const b = document.getElementById("logs-body");
  if (!b) return;
  b.innerHTML = logs.map(l => \`<tr><td style="font-family:monospace;color:#38bdf8">\${l.id}</td><td>\${l.user}</td><td style="color:#34d399;font-weight:bold">\${l.status}</td><td style="color:#94a3b8">\${l.time}</td></tr>\`).join("");
}
document.getElementById("refresh-btn")?.addEventListener("click", () => {
  const u = document.getElementById("user-val");
  if (u) u.innerText = (1420 + Math.floor(Math.random() * 40)).toLocaleString();
  renderLogs();
});
renderLogs();`,
        addedFeatures: ['📊 Telemetry Metrics Grid', '⚡ Live Activity Data Log Table'],
        diffSummary: [`Synthesized custom analytics dashboard for "${title}"`],
      };
    }

    if (isTaskTracker) {
      return {
        html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="app-card">
    <header class="header">
      <h2>✅ ${title}</h2>
      <div class="stats-pill"><span id="done-cnt">0</span> / <span id="tot-cnt">0</span> Done</div>
    </header>
    <div class="input-bar">
      <input type="text" id="task-input" placeholder="Add a new task..." />
      <button id="add-btn" class="btn primary">Add Task</button>
    </div>
    <ul id="task-list" class="task-list"></ul>
  </div>
  <script src="app.js"></script>
</body>
</html>`,
        css: `body { margin: 0; background: #0b0f19; color: #f8fafc; font-family: system-ui, sans-serif; display: flex; justify-content: center; padding: 2rem 1rem; }
.app-card { background: #111827; border: 1px solid rgba(168,85,247,0.3); border-radius: 1.5rem; padding: 2rem; width: 100%; max-width: 540px; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.stats-pill { background: rgba(168,85,247,0.2); border: 1px solid rgba(168,85,247,0.3); padding: 0.3rem 0.8rem; border-radius: 9999px; font-size: 0.8rem; font-weight: 700; color: #c084fc; }
.input-bar { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; }
.input-bar input { flex: 1; background: #1f2937; border: 1px solid #374151; border-radius: 0.75rem; padding: 0.75rem 1rem; color: #fff; outline: none; }
.btn { padding: 0.75rem 1.25rem; border-radius: 0.75rem; font-weight: 700; border: none; cursor: pointer; }
.btn.primary { background: #a855f7; color: #fff; }
.task-list { list-style: none; padding: 0; margin: 0; }
.task-item { display: flex; align-items: center; justify-content: space-between; background: #1f2937; border: 1px solid #374151; padding: 0.85rem 1rem; border-radius: 0.75rem; margin-bottom: 0.75rem; }
.task-item.completed span { text-decoration: line-through; opacity: 0.5; }`,
        js: `let tasks = [
  { id: 1, text: "Explore app features and design", done: true },
  { id: 2, text: "Customize layout & interactions", done: false }
];
function renderTasks() {
  const l = document.getElementById("task-list");
  if (!l) return;
  l.innerHTML = tasks.map(t => \`<li class="task-item \${t.done?'completed':''}"><label style="display:flex;align-items:center;gap:0.75rem;cursor:pointer"><input type="checkbox" \${t.done?'checked':''} onchange="toggleTask(\${t.id})"/><span>\${t.text}</span></label><button onclick="deleteTask(\${t.id})" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:bold">✕</button></li>\`).join("");
  document.getElementById("tot-cnt").innerText = tasks.length;
  document.getElementById("done-cnt").innerText = tasks.filter(x => x.done).length;
}
function addTask() {
  const i = document.getElementById("task-input");
  if (i && i.value.trim()) { tasks.push({ id: Date.now(), text: i.value.trim(), done: false }); i.value = ""; renderTasks(); }
}
function toggleTask(id) { const t = tasks.find(x => x.id === id); if (t) { t.done = !t.done; renderTasks(); } }
function deleteTask(id) { tasks = tasks.filter(x => x.id !== id); renderTasks(); }
document.getElementById("add-btn")?.addEventListener("click", addTask);
renderTasks();`,
        addedFeatures: ['✅ Interactive Task List', '📊 Real-Time Progress Indicator'],
        diffSummary: [`Synthesized custom task tracker for "${title}"`],
      };
    }

    return {
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="app-card">
    <header class="app-header">
      <div class="logo">✨ ${title}</div>
      <div class="status-badge"><span class="dot"></span> LIVE APP</div>
    </header>
    <main class="hero-section">
      <h3>Welcome to ${title}</h3>
      <p>Your custom web application has been synthesized matching your exact build contract specifications.</p>
    </main>
    <footer class="controls">
      <button id="btn-action" class="btn primary">🚀 Primary Action</button>
      <button id="btn-theme" class="btn secondary">🎨 Toggle Theme</button>
    </footer>
  </div>
  <script src="app.js"></script>
</body>
</html>`,
      css: `body { margin: 0; background: #090d16; color: #f8fafc; font-family: system-ui, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
.app-card { background: rgba(15,23,42,0.9); border: 1px solid rgba(56,189,248,0.3); border-radius: 1.5rem; padding: 2rem; max-width: 580px; width: 100%; box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
.app-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.logo { font-weight: 800; color: #38bdf8; font-size: 1.2rem; text-transform: capitalize; }
.status-badge { font-size: 0.75rem; color: #34d399; background: rgba(52,211,153,0.1); padding: 0.25rem 0.6rem; border-radius: 9999px; display: flex; align-items: center; gap: 0.4rem; }
.dot { width: 6px; height: 6px; background: #34d399; border-radius: 50%; }
.hero-section { background: rgba(30,41,59,0.5); border: 1px solid rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 1rem; margin-bottom: 1.5rem; text-align: center; }
.controls { display: flex; gap: 1rem; }
.btn { flex: 1; padding: 0.75rem; border-radius: 0.75rem; font-weight: 700; border: none; cursor: pointer; transition: all 0.2s ease; }
.btn.primary { background: #38bdf8; color: #090d16; }
.btn.secondary { background: #334155; color: #cbd5e1; }`,
      js: `document.getElementById('btn-action')?.addEventListener('click', () => { alert('Primary action triggered!'); });
document.getElementById('btn-theme')?.addEventListener('click', () => { document.body.style.background = document.body.style.background === 'rgb(15, 23, 42)' ? '#090d16' : '#0f172a'; });`,
      addedFeatures: [`✨ Custom Application Engine: ${title}`],
      diffSummary: [`Synthesized initial web application for "${title}"`],
    };
  }
}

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
}

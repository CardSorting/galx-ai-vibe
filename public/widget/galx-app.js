/**
 * GALX.AI Web Component Embed Widget
 * Usage: <script type="module" src="https://galx.ai/widget/galx-app.js"></script>
 *        <galx-app username="alex_dev" slug="retro-canvas-game" width="100%" height="600px"></galx-app>
 */
class GalxAppElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    const username = this.getAttribute('username') || 'alex_dev';
    const slug = this.getAttribute('slug') || 'retro-canvas-game';
    const width = this.getAttribute('width') || '100%';
    const height = this.getAttribute('height') || '600px';

    const origin = window.location.origin.includes('localhost') ? window.location.origin : 'https://galx.ai';
    const embedUrl = `${origin}/u/${username}/${slug}/embed`;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: ${width};
          height: ${height};
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
          background: #08090C;
        }
        iframe {
          width: 100%;
          height: 100%;
          border: none;
          display: block;
        }
      </style>
      <iframe src="${embedUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    `;
  }
}

if (!customElements.get('galx-app')) {
  customElements.define('galx-app', GalxAppElement);
}

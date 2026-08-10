# galx.ai — Web Component & Embedding Integration Guide

This guide explains how to embed **galx.ai** generative applications into external websites, portfolios, blogs, Notion, Webflow, React apps, Vue, Svelte, and WordPress.

---

## ⚡ Option 1: Standalone Web Component (`<galx-app>`)

The `<galx-app>` Web Component isolates styles inside a Shadow DOM, auto-resizes responsive container bounds, and provides zero-friction integration.

### HTML Example:
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My Portfolio Showcase</title>

  <!-- Load galx.ai Web Component Module -->
  <script type="module" src="https://galx.ai/widget/galx-app.js"></script>
</head>
<body>
  <h1>Interactive Generative Artwork</h1>

  <!-- Embed galx.ai App -->
  <galx-app
    username="alex_dev"
    slug="retro-canvas-game"
    width="100%"
    height="600px"
  ></galx-app>
</body>
</html>
```

### Supported Attributes:

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `username` | `string` | `"alex_dev"` | Author's handle username |
| `slug` | `string` | `"retro-canvas-game"` | Application slug identifier |
| `width` | `string` | `"100%"` | Container width CSS unit |
| `height` | `string` | `"600px"` | Container height CSS unit |

---

## ⚡ Option 2: HTML `<iframe>` Embed

For platforms that disallow custom Web Component scripts (e.g. Notion, Medium, or restricted CMSs), use full-bleed responsive `<iframe>` tags:

```html
<iframe
  src="https://galx.ai/u/alex_dev/retro-canvas-game/embed"
  width="100%"
  height="600px"
  style="border: none; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.5);"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  allowfullscreen
></iframe>
```

---

## ⚛️ React & Next.js Integration Component

```tsx
import React from 'react';

interface GalxEmbedProps {
  username: string;
  slug: string;
  height?: string;
}

export function GalxEmbed({ username, slug, height = '600px' }: GalxEmbedProps) {
  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-[#08090C]">
      <iframe
        src={`https://galx.ai/u/${username}/${slug}/embed`}
        className="w-full border-none"
        style={{ height }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
```

---

## 🎨 Embedding in Webflow / WordPress / Notion

1. In **Webflow**: Insert an **Embed Code** block and paste the `<galx-app>` snippet.
2. In **Notion**: Paste `https://galx.ai/u/alex_dev/retro-canvas-game/embed` and select **Create Embed**.
3. In **WordPress**: Insert a **Custom HTML** block and paste the `<iframe>` snippet.

import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username') || 'alex_dev';
  const slug = searchParams.get('slug') || 'retro-canvas-game';

  const title = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  // Return SVG OpenGraph Image representation
  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#08090C"/>
  <circle cx="1000" cy="150" r="300" fill="#F59E0B" opacity="0.15" filter="blur(80px)"/>
  <circle cx="200" cy="500" r="300" fill="#38BDF8" opacity="0.15" filter="blur(80px)"/>

  <rect x="60" y="60" width="1080" height="510" rx="24" fill="#0F121C" stroke="rgba(245,158,11,0.3)" stroke-width="2"/>

  <text x="110" y="140" fill="#F59E0B" font-family="sans-serif" font-size="28" font-weight="bold">⚡ galx.ai Vibecoding</text>

  <text x="110" y="250" fill="#F8FAFC" font-family="sans-serif" font-size="56" font-weight="800">${title}</text>
  <text x="110" y="320" fill="#94A3B8" font-family="monospace" font-size="32">@${username}/${slug}</text>

  <rect x="110" y="420" width="220" height="50" rx="12" fill="#F59E0B"/>
  <text x="160" y="453" fill="#08090C" font-family="sans-serif" font-size="20" font-weight="bold">Play App ↗</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}

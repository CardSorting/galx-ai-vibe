import { NextRequest, NextResponse } from 'next/server';
import { lumiService } from '@/lib/lumi/lumi_service';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const file = searchParams.get('file') || '/index.html';
  const action = searchParams.get('action');

  if (action === 'tree') {
    return NextResponse.json(lumiService.getVfsEntries());
  }

  if (action === 'config') {
    return NextResponse.json(lumiService.getCloudflareInfo());
  }

  const content = lumiService.getFile(file);
  if (!content) {
    return new NextResponse('File Not Found', { status: 404 });
  }

  const mimeType = file.endsWith('.html')
    ? 'text/html; charset=utf-8'
    : file.endsWith('.js')
    ? 'application/javascript; charset=utf-8'
    : file.endsWith('.css')
    ? 'text/css; charset=utf-8'
    : 'text/plain';

  return new NextResponse(content, {
    headers: {
      'Content-Type': mimeType,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, prompt, index, path } = body;

    if (action === 'build') {
      const result = await lumiService.buildAppPrompt(prompt || '');
      return NextResponse.json(result);
    }

    if (action === 'rewind') {
      const success = lumiService.rewindSnapshot(index ?? 0);
      return NextResponse.json({ success, entries: lumiService.getVfsEntries() });
    }

    if (action === 'getFile') {
      const content = lumiService.getFile(path || '/index.html');
      return NextResponse.json({ content });
    }

    if (action === 'config') {
      return NextResponse.json(lumiService.getCloudflareInfo());
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

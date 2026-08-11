import { NextRequest, NextResponse } from 'next/server';
import { r2StorageService } from '@/lib/storage/r2_storage';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  const key = searchParams.get('key');

  if (action === 'config') {
    return NextResponse.json(r2StorageService.getConfigInfo());
  }

  if (action === 'getFile' && key) {
    try {
      const content = await r2StorageService.getFile(key);
      if (content === null) {
        return new NextResponse('File Not Found in Cloudflare R2', { status: 404 });
      }
      return new NextResponse(content, {
        headers: {
          'Content-Type': key.endsWith('.html')
            ? 'text/html; charset=utf-8'
            : key.endsWith('.js')
            ? 'application/javascript; charset=utf-8'
            : key.endsWith('.css')
            ? 'text/css; charset=utf-8'
            : 'text/plain; charset=utf-8',
        },
      });
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  return NextResponse.json(r2StorageService.getConfigInfo());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, key, content, contentType, username, appSlug, passNumber, files } = body;

    if (action === 'config') {
      return NextResponse.json(r2StorageService.getConfigInfo());
    }

    if (action === 'upload_file') {
      if (!key || !content) {
        return NextResponse.json({ error: 'Missing key or content' }, { status: 400 });
      }
      const publicUrl = await r2StorageService.uploadFile(key, content, contentType);
      return NextResponse.json({ success: true, publicUrl });
    }

    if (action === 'upload_webapp') {
      if (!username || !appSlug || !files) {
        return NextResponse.json({ error: 'Missing username, appSlug, or files' }, { status: 400 });
      }
      const result = await r2StorageService.uploadWebapp(
        username,
        appSlug,
        passNumber || 1,
        files
      );
      return NextResponse.json({ success: true, ...result });
    }

    if (action === 'delete_file') {
      if (!key) {
        return NextResponse.json({ error: 'Missing key' }, { status: 400 });
      }
      const success = await r2StorageService.deleteFile(key);
      return NextResponse.json({ success });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

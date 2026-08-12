import { AwsClient } from 'aws4fetch';

export interface R2StorageConfig {
  accountId?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucket?: string;
  endpoint?: string;
  publicDomain?: string;
}

export interface WebappFileEntry {
  path: string;
  content: string;
  contentType?: string;
}

export class R2StorageService {
  private accountId?: string;
  private accessKeyId?: string;
  private secretAccessKey?: string;
  private bucket: string;
  private endpoint?: string;
  private publicDomain: string;
  private client?: AwsClient;

  constructor(config?: R2StorageConfig) {
    this.accountId =
      config?.accountId ||
      process.env.R2_ACCOUNT_ID ||
      process.env.CLOUDFLARE_ACCOUNT_ID ||
      process.env.NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID;
    this.accessKeyId =
      config?.accessKeyId ||
      process.env.R2_ACCESS_KEY_ID ||
      process.env.NEXT_PUBLIC_R2_ACCESS_KEY_ID;
    this.secretAccessKey =
      config?.secretAccessKey ||
      process.env.R2_SECRET_ACCESS_KEY ||
      process.env.NEXT_PUBLIC_R2_SECRET_ACCESS_KEY;
    this.bucket =
      config?.bucket ||
      process.env.R2_BUCKET_NAME ||
      process.env.NEXT_PUBLIC_R2_BUCKET_NAME ||
      'galx-user-webapps';
    this.endpoint = config?.endpoint || process.env.R2_ENDPOINT;
    this.publicDomain =
      config?.publicDomain ||
      process.env.R2_PUBLIC_DOMAIN ||
      process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN ||
      'https://pub-r2.galx.ai';

    this.initClient();
  }

  private initClient(): void {
    if (!this.accessKeyId) {
      this.accessKeyId = process.env.R2_ACCESS_KEY_ID || process.env.NEXT_PUBLIC_R2_ACCESS_KEY_ID;
    }
    if (!this.secretAccessKey) {
      this.secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || process.env.NEXT_PUBLIC_R2_SECRET_ACCESS_KEY;
    }
    if (!this.accountId) {
      this.accountId =
        process.env.R2_ACCOUNT_ID ||
        process.env.CLOUDFLARE_ACCOUNT_ID ||
        process.env.NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID;
    }

    if (!this.client && this.accessKeyId && this.secretAccessKey) {
      try {
        this.client = new AwsClient({
          accessKeyId: this.accessKeyId,
          secretAccessKey: this.secretAccessKey,
          service: 's3',
          region: 'auto',
        });
      } catch (err) {
        console.warn('[R2StorageService] Failed to initialize AwsClient:', err);
      }
    }
  }

  public isConfigured(): boolean {
    this.initClient();
    return Boolean(this.client && (this.accountId || this.endpoint) && this.bucket);
  }

  public getEndpointUrl(): string {
    if (this.endpoint) {
      return this.endpoint.replace(/\/$/, '');
    }
    if (this.accountId) {
      return `https://${this.accountId}.r2.cloudflarestorage.com`;
    }
    return `https://<account_id>.r2.cloudflarestorage.com`;
  }

  public getPublicUrl(key: string): string {
    const cleanKey = key.startsWith('/') ? key.slice(1) : key;
    if (this.publicDomain) {
      return `${this.publicDomain.replace(/\/$/, '')}/${cleanKey}`;
    }
    return `${this.getEndpointUrl()}/${this.bucket}/${cleanKey}`;
  }

  public getConfigInfo() {
    return {
      isConfigured: this.isConfigured(),
      bucket: this.bucket,
      endpoint: this.getEndpointUrl(),
      publicDomain: this.publicDomain,
    };
  }

  public async uploadFile(
    key: string,
    content: string,
    contentType = 'text/plain; charset=utf-8'
  ): Promise<string> {
    if (!this.isConfigured() || !this.client) {
      throw new Error('Cloudflare R2 storage credentials missing or invalid.');
    }

    const cleanKey = key.startsWith('/') ? key.slice(1) : key;
    const url = `${this.getEndpointUrl()}/${this.bucket}/${cleanKey}`;

    const response = await this.client.fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      body: content,
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`R2 upload failed (${response.status}): ${errText}`);
    }

    return this.getPublicUrl(cleanKey);
  }

  public async getPresignedUrl(
    key: string,
    method: 'GET' | 'PUT' | 'DELETE' = 'GET',
    contentType?: string
  ): Promise<string> {
    if (!this.isConfigured() || !this.client) {
      throw new Error('Cloudflare R2 storage credentials missing or invalid.');
    }

    const cleanKey = key.startsWith('/') ? key.slice(1) : key;
    const url = `${this.getEndpointUrl()}/${this.bucket}/${cleanKey}`;

    const headers: Record<string, string> = {};
    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    const req = await this.client.sign(url, {
      method,
      headers,
      aws: {
        signQuery: true,
      },
    });

    return req.url;
  }

  public async uploadCasBlob(
    sha256: string,
    content: string,
    contentType = 'application/octet-stream'
  ): Promise<string> {
    const key = `sandboxes/_cas/blobs/${sha256}`;
    return await this.uploadFile(key, content, contentType);
  }

  public async getCasBlob(sha256: string): Promise<string | null> {
    const key = `sandboxes/_cas/blobs/${sha256}`;
    return await this.getFile(key);
  }


  public async getFile(key: string): Promise<string | null> {
    if (!this.isConfigured() || !this.client) {
      return null;
    }

    const cleanKey = key.startsWith('/') ? key.slice(1) : key;
    const url = `${this.getEndpointUrl()}/${this.bucket}/${cleanKey}`;

    const response = await this.client.fetch(url);
    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`R2 fetch failed (${response.status})`);
    }

    return response.text();
  }

  public async deleteFile(key: string): Promise<boolean> {
    if (!this.isConfigured() || !this.client) {
      return false;
    }

    const cleanKey = key.startsWith('/') ? key.slice(1) : key;
    const url = `${this.getEndpointUrl()}/${this.bucket}/${cleanKey}`;

    const response = await this.client.fetch(url, {
      method: 'DELETE',
    });

    return response.ok || response.status === 204;
  }

  public getProxyUrl(key: string): string {
    const cleanKey = key.startsWith('/') ? key.slice(1) : key;
    return `/api/r2?action=getFile&key=${cleanKey}`;
  }

  public async uploadWebapp(
    username: string,
    appSlug: string,
    passNumber: number,
    files: WebappFileEntry[]
  ): Promise<{ passKey: string; fileUrls: Record<string, string>; proxyUrls: Record<string, string> }> {
    const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanAppSlug = appSlug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const passPrefix = `webapps/${cleanUsername}/${cleanAppSlug}/v${passNumber}`;

    const fileUrls: Record<string, string> = {};
    const proxyUrls: Record<string, string> = {};

    for (const file of files) {
      const cleanPath = file.path.startsWith('/') ? file.path.slice(1) : file.path;
      const key = `${passPrefix}/${cleanPath}`;
      const mime =
        file.contentType ||
        (cleanPath.endsWith('.html')
          ? 'text/html; charset=utf-8'
          : cleanPath.endsWith('.js')
          ? 'application/javascript; charset=utf-8'
          : cleanPath.endsWith('.css')
          ? 'text/css; charset=utf-8'
          : 'text/plain; charset=utf-8');

      const publicUrl = await this.uploadFile(key, file.content, mime);
      fileUrls[cleanPath] = publicUrl;
      proxyUrls[cleanPath] = this.getProxyUrl(key);
    }

    return {
      passKey: passPrefix,
      fileUrls,
      proxyUrls,
    };
  }
}

export const r2StorageService = new R2StorageService();

export { R2SandboxManager, r2SandboxManager } from './r2_sandbox_manager';
export type { R2SandboxManifest, SyncDeltaOptions } from './r2_sandbox_manager';


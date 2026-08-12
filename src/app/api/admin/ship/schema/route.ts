import { NextResponse } from 'next/server';

export async function GET() {
  const openApiSchema = {
    openapi: '3.0.3',
    info: {
      title: 'GALX AI Programmatic Admin Shipping API',
      version: '4.0.0',
      description: 'Production API for shipping sandbox web applications, multi-file VFS bundles, batch deployments, health checks, and rollbacks.',
      contact: {
        name: 'GALX AI Team',
        url: 'https://galx.ai'
      }
    },
    servers: [
      {
        url: '/api/admin/ship',
        description: 'Primary Programmatic Shipping Dispatcher'
      }
    ],
    security: [
      { ApiKeyAuth: [] }
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-admin-api-key',
          description: 'Secret Admin API key matching ADMIN_API_KEY environment variable.'
        }
      },
      schemas: {
        ShipAppRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', example: '3D WebGL Glitch Audio Visualizer' },
            app_slug: { type: 'string', example: '3d-webgl-glitch-synth' },
            category: { type: 'string', example: 'Sound & Audio' },
            sandbox_type: { type: 'string', enum: ['iframe_url', 'html_bundle', 'r2_sandbox', 'react_component'], default: 'iframe_url' },
            sandbox_url: { type: 'string', example: 'https://example.com' },
            html_content: { type: 'string', example: '<!DOCTYPE html><html></html>' },
            files: { type: 'object', description: 'Virtual File System dictionary of relative file paths to file contents.' },
            description: { type: 'string', example: 'Interactive WebGL shader canvas driven by Web Audio.' },
            cover_image_url: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            is_featured: { type: 'boolean', default: false },
            visibility: { type: 'string', enum: ['public', 'unlisted', 'private'], default: 'public' },
            target: { type: 'string', enum: ['production', 'preview'], default: 'production' }
          }
        },
        ShipAppResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            app: { type: 'object' },
            deployment: { type: 'object' },
            health: { type: 'object' },
            inline_url: { type: 'string' }
          }
        }
      }
    },
    paths: {
      '/': {
        post: {
          summary: 'Ship or deploy a new sandbox app',
          operationId: 'shipApp',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ShipAppRequest' }
              }
            }
          },
          responses: {
            '201': {
              description: 'App shipped successfully',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ShipAppResponse' }
                }
              }
            },
            '401': { description: 'Unauthorized' }
          }
        },
        get: {
          summary: 'Query and list shipped sandbox apps',
          operationId: 'listApps',
          parameters: [
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'search', in: 'query', schema: { type: 'string' } }
          ],
          responses: {
            '200': { description: 'List of apps returned successfully' }
          }
        }
      },
      '/batch': {
        post: {
          summary: 'Bulk ship multiple apps in one request',
          operationId: 'shipBatch'
        }
      },
      '/rollback': {
        post: {
          summary: 'Revert an app to a previous revision pass snapshot',
          operationId: 'rollbackApp'
        }
      },
      '/status': {
        get: {
          summary: 'Inspect detailed status and health trajectory for an app',
          operationId: 'getAppStatus'
        }
      }
    }
  };

  return NextResponse.json(openApiSchema, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}

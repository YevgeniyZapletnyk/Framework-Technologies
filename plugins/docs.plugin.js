function buildOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Framework Technologies Lab 9 API',
      version: '9.0.0',
      description:
        'REST API for items with JWT authentication, Redis-backed refresh tokens, blacklist checks, pagination, and Swagger documentation.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description:
            'Use the Authorization header in the format: Bearer <access_token>',
        },
      },
    },
    paths: {
      '/auth/register': {
        post: {
          summary: 'Register a new user',
          description:
            'Creates a user with a hashed password. The password field is never returned.',
        },
      },
      '/auth/login': {
        post: {
          summary: 'Login and get tokens',
          description:
            'Returns an access token in the response body and stores a refresh token in an httpOnly cookie.',
        },
      },
      '/auth/refresh': {
        post: {
          summary: 'Refresh access token',
          description:
            'Validates the refresh token from the httpOnly cookie and returns a new access token.',
        },
      },
      '/auth/logout': {
        post: {
          summary: 'Logout user',
          security: [{ bearerAuth: [] }],
          description:
            'Blacklists the current access token until it expires and deletes the stored refresh token.',
        },
      },
      '/api/v1/health': { get: { summary: 'Public health check' } },
      '/api/v1/health/details': {
        get: { summary: 'Detailed health check (admin key required)' },
      },
      '/api/v1/tasks': {
        get: { summary: 'Get tasks' },
        post: { summary: 'Create task' },
      },
      '/api/v1/tasks/{id}': {
        patch: { summary: 'Update task' },
        delete: { summary: 'Delete task' },
      },
      '/api/v1/items': {
        get: { summary: 'Get items (v1, no pagination)' },
        post: {
          summary: 'Create item',
          security: [{ bearerAuth: [] }],
        },
      },
      '/api/v1/items/export': { get: { summary: 'Export items to CSV' } },
      '/api/v1/items/stream': {
        get: { summary: 'Stream items as NDJSON' },
      },
      '/api/v1/items/ws': {
        get: { summary: 'WebSocket item updates stream' },
      },
      '/api/v1/items/import': {
        post: {
          summary: 'Import items from CSV or JSON',
          security: [{ bearerAuth: [] }],
        },
      },
      '/api/v1/items/{id}': {
        get: { summary: 'Get item by id' },
        patch: {
          summary: 'Update item',
          security: [{ bearerAuth: [] }],
        },
        delete: {
          summary: 'Delete item',
          security: [{ bearerAuth: [] }],
        },
      },
      '/api/v1/items/{id}/image': {
        post: {
          summary: 'Upload item image',
          security: [{ bearerAuth: [] }],
        },
      },
      '/api/v1/items/{id}/details': {
        get: { summary: 'Get item with external priority details' },
      },
      '/api/v1/backups/{timestamp}': {
        get: { summary: 'Download gzip backup (admin key required)' },
      },
      '/api/v1/github/shared-repos': {
        get: {
          summary: 'Find shared contributor repos via REST API implementation',
        },
      },
      '/api/v2/items': {
        get: { summary: 'Get items with pagination metadata' },
      },
      '/api/v2/github/shared-repos': {
        get: {
          summary:
            'Find shared contributor repos via alternative implementation',
        },
      },
    },
  };
}

function buildDocsHtml() {
  const specUrl = '/docs/json';

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body { margin: 0; font-family: Arial, sans-serif; }
      .fallback { padding: 16px; background: #f5f5f5; border-bottom: 1px solid #ddd; }
    </style>
  </head>
  <body>
    <div class="fallback">
      <strong>API documentation</strong> · OpenAPI JSON: <a href="${specUrl}">${specUrl}</a>
    </div>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function () {
        if (!window.SwaggerUIBundle) {
          document.getElementById('swagger-ui').innerHTML = '<div style="padding:16px">Swagger UI CDN failed to load. Open <a href="${specUrl}">${specUrl}</a>.</div>';
          return;
        }
        window.SwaggerUIBundle({ url: '${specUrl}', dom_id: '#swagger-ui' });
      };
    </script>
  </body>
</html>`;
}

async function registerDocs(fastify) {
  fastify.get('/docs/json', async () => buildOpenApiSpec());

  fastify.get('/docs', async (request, reply) => {
    reply.type('text/html; charset=utf-8');
    return buildDocsHtml();
  });
}

export default registerDocs;

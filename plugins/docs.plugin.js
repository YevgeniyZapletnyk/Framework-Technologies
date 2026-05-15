function buildOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Framework Technologies Lab 6 API',
      version: '6.0.0',
      description:
        'REST API for tasks/items with versioning, pagination, rate limiting, details fetch, and GitHub analytics.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
      },
    ],
    paths: {
      '/api/v1/health': { get: { summary: 'Public health check' } },
      '/api/v1/health/details': {
        get: { summary: 'Detailed health check (admin key required)' },
      },
      '/auth/register': {
        post: { summary: 'Register user and save hashed password' },
      },
      '/auth/login': {
        post: { summary: 'Login user and create session in Redis' },
      },
      '/auth/logout': {
        post: { summary: 'Logout user and destroy session' },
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
        post: { summary: 'Create item (session required)' },
      },
      '/api/v1/items/export': { get: { summary: 'Export items to CSV' } },
      '/api/v1/items/stream': {
        get: { summary: 'Stream items as NDJSON' },
      },
      '/api/v1/items/ws': {
        get: { summary: 'WebSocket item updates stream' },
      },
      '/api/v1/items/import': {
        post: { summary: 'Import items from CSV or JSON (session required)' },
      },
      '/api/v1/items/{id}': {
        get: { summary: 'Get item by id' },
        patch: { summary: 'Update item (session required)' },
        delete: { summary: 'Delete item (session required)' },
      },
      '/api/v1/items/{id}/image': {
        post: { summary: 'Upload item image (session required)' },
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

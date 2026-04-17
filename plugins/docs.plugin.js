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
        post: { summary: 'Create item' },
      },
      '/api/v1/items/export': { get: { summary: 'Export items to CSV' } },
      '/api/v1/items/import': {
        post: { summary: 'Import items from CSV or JSON' },
      },
      '/api/v1/items/{id}': {
        get: { summary: 'Get item by id' },
        patch: { summary: 'Update item' },
        delete: { summary: 'Delete item' },
      },
      '/api/v1/items/{id}/image': { post: { summary: 'Upload item image' } },
      '/api/v1/items/{id}/details': {
        get: { summary: 'Get item with external priority details' },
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

function buildFallbackDocs(spec) {
  const pathsHtml = Object.entries(spec.paths)
    .map(([path, methods]) => {
      const methodsHtml = Object.entries(methods)
        .map(
          ([method, config]) =>
            `<li><strong>${method.toUpperCase()}</strong> ${path} — ${config.summary || ''}</li>`,
        )
        .join('');

      return `<ul>${methodsHtml}</ul>`;
    })
    .join('');

  return `
    <div style="padding: 24px; font-family: Arial, sans-serif;">
      <h1>Framework Technologies Lab 6 API</h1>
      <p><strong>Fallback documentation view</strong></p>
      <p>OpenAPI JSON: <a href="/docs/json">/docs/json</a></p>
      <h2>Endpoints</h2>
      ${pathsHtml}
    </div>
  `;
}

function buildDocsHtml(spec) {
  const specUrl = '/docs/json';
  const fallbackHtml = buildFallbackDocs(spec);

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body { margin: 0; font-family: Arial, sans-serif; }
      .fallback-bar { padding: 16px; background: #f5f5f5; border-bottom: 1px solid #ddd; }
    </style>
  </head>
  <body>
    <div class="fallback-bar">
      <strong>API documentation</strong> · OpenAPI JSON:
      <a href="${specUrl}">${specUrl}</a>
    </div>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function () {
        if (!window.SwaggerUIBundle) {
          document.getElementById('swagger-ui').innerHTML = ${JSON.stringify(fallbackHtml)};
          return;
        }

        window.SwaggerUIBundle({
          url: '${specUrl}',
          dom_id: '#swagger-ui'
        });
      };
    </script>
  </body>
</html>`;
}

async function registerDocs(fastify) {
  fastify.get('/docs/json', async () => buildOpenApiSpec());

  fastify.get('/docs', async (request, reply) => {
    const spec = buildOpenApiSpec();
    reply.type('text/html; charset=utf-8');
    return buildDocsHtml(spec);
  });
}

export default registerDocs;

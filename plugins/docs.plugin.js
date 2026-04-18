import path from 'node:path';
import { createRequire } from 'node:module';
import swagger from '@fastify/swagger';
import fastifyStatic from '@fastify/static';

const require = createRequire(import.meta.url);
const swaggerUiRoot = path.dirname(
  require.resolve('swagger-ui-dist/package.json'),
);

async function registerDocs(fastify) {
  await fastify.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: {
        title: 'Lab API',
        description: 'REST API documentation for Lab project',
        version: '1.0.0',
      },
    },
  });

  await fastify.register(fastifyStatic, {
    root: swaggerUiRoot,
    prefix: '/docs-static/',
    decorateReply: false,
  });

  fastify.get('/docs/json', async () => {
    return fastify.swagger();
  });

  fastify.get('/docs', async (request, reply) => {
    reply.type('text/html').send(`
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Lab API Docs</title>
    <link rel="stylesheet" href="/docs-static/swagger-ui.css" />
    <link rel="stylesheet" href="/docs-static/index.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>

    <script src="/docs-static/swagger-ui-bundle.js"></script>
    <script src="/docs-static/swagger-ui-standalone-preset.js"></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: '/docs/json',
          dom_id: '#swagger-ui',
          deepLinking: true,
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIStandalonePreset
          ],
          layout: 'StandaloneLayout'
        });
      };
    </script>
  </body>
</html>
    `);
  });
}

export default registerDocs;

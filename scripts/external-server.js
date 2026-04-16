import Fastify from 'fastify';
import fs from 'node:fs/promises';

const app = Fastify({ logger: true });
const PORT = 3001;

app.get('/priorities', async () => {
  const raw = await fs.readFile(new URL('../db.json', import.meta.url), 'utf8');
  const parsed = JSON.parse(raw);
  return parsed.priorities || [];
});

await app.listen({ port: PORT, host: '127.0.0.1' });

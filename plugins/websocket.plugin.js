import websocket from '@fastify/websocket';

async function registerWebsocket(fastify) {
  await fastify.register(websocket);
}

export default registerWebsocket;

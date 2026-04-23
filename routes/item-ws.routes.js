import service from '#services/task.service';
import { itemEvents } from '#services/item-events.service';

function sendJson(socket, payload, log) {
  if (socket.readyState !== 1) {
    return;
  }

  try {
    socket.send(JSON.stringify(payload));
  } catch (error) {
    log.warn({ err: error }, 'Failed to send websocket message');
  }
}

async function itemWebsocketRoutes(fastify) {
  const clients = new Set();

  const broadcast = (payload) => {
    for (const socket of clients) {
      sendJson(socket, payload, fastify.log);
    }
  };

  itemEvents.on('created', broadcast);
  itemEvents.on('updated', broadcast);
  itemEvents.on('deleted', broadcast);

  fastify.addHook('onClose', async () => {
    itemEvents.off('created', broadcast);
    itemEvents.off('updated', broadcast);
    itemEvents.off('deleted', broadcast);

    for (const socket of clients) {
      socket.close();
    }

    clients.clear();
  });

  fastify.get('/items/ws', { websocket: true }, (socket, request) => {
    clients.add(socket);

    socket.on('close', () => {
      clients.delete(socket);
    });

    socket.on('error', (error) => {
      clients.delete(socket);
      request.log.warn({ err: error }, 'WebSocket connection error');
    });

    void service
      .getTasks()
      .then((items) => {
        sendJson(socket, { event: 'snapshot', data: items }, request.log);
      })
      .catch((error) => {
        request.log.warn({ err: error }, 'Failed to send websocket snapshot');
      });
  });
}

export default itemWebsocketRoutes;

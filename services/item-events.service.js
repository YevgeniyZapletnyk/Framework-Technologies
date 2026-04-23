import { EventEmitter } from 'node:events';

const itemEvents = new EventEmitter();

function emitCreated(data) {
  itemEvents.emit('created', { event: 'created', data });
}

function emitUpdated(data) {
  itemEvents.emit('updated', { event: 'updated', data });
}

function emitDeleted(id) {
  itemEvents.emit('deleted', { event: 'deleted', id });
}

export { itemEvents, emitCreated, emitUpdated, emitDeleted };

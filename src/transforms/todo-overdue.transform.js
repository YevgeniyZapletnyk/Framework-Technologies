import { Transform } from 'node:stream';

function isPastValidDate(value) {
  if (!value) {
    return false;
  }

  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    return false;
  }

  return timestamp < Date.now();
}

class TodoOverdueTransform extends Transform {
  constructor() {
    super({ objectMode: true });
  }

  _transform(item, _encoding, callback) {
    callback(null, {
      ...item,
      isOverdue: isPastValidDate(item.dueDate),
    });
  }
}

export default TodoOverdueTransform;

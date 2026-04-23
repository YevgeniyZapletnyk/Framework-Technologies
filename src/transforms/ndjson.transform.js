import { Transform } from 'node:stream';

class NdjsonTransform extends Transform {
  constructor() {
    super({ objectMode: true });
  }

  _transform(item, _encoding, callback) {
    try {
      callback(null, `${JSON.stringify(item)}\n`);
    } catch (error) {
      callback(error);
    }
  }
}

export default NdjsonTransform;

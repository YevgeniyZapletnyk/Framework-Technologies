import { Transform } from 'node:stream';
import { buildImageUrl } from '#utils/image';

class ItemImageUrlTransform extends Transform {
  constructor(request) {
    super({ objectMode: true });
    this.request = request;
  }

  _transform(item, _encoding, callback) {
    callback(null, {
      ...item,
      image: buildImageUrl(this.request, item.image),
    });
  }
}

export default ItemImageUrlTransform;

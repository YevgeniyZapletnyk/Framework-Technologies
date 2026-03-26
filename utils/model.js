import crypto from 'node:crypto';
import itemModel from '#models/item.model';

function applyModelDefaults(data = {}) {
  return {
    ...itemModel,
    ...data,
  };
}

function getModelHash() {
  return crypto
    .createHash('md5')
    .update(JSON.stringify(itemModel))
    .digest('hex');
}

export { applyModelDefaults, getModelHash };

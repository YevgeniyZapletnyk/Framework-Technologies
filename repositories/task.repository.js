import { Readable } from 'node:stream';
import {
  getTaskModel,
  mapTaskDocumentToEntity,
  mapTaskEntityToDocument,
} from '../db/models/task.model.js';

function buildPriorityFilter(priority) {
  if (!priority) {
    return {};
  }

  return {
    priority: {
      $regex: `^${String(priority).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      $options: 'i',
    },
  };
}

function createTaskRepository(db) {
  const TaskModel = getTaskModel(db);

  async function findAll() {
    const items = await TaskModel.find().sort({ _id: 1 }).lean();
    return items.map(mapTaskDocumentToEntity);
  }

  async function findById(id) {
    const item = await TaskModel.findById(id).lean();
    return mapTaskDocumentToEntity(item);
  }

  async function findMaxId() {
    const item = await TaskModel.findOne()
      .sort({ _id: -1 })
      .select('_id')
      .lean();
    return item?._id ?? 0;
  }

  async function create(data) {
    const createdItem = await TaskModel.create(mapTaskEntityToDocument(data));
    return mapTaskDocumentToEntity(createdItem.toObject());
  }

  async function update(id, updates) {
    const updatedItem = await TaskModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, lean: true, runValidators: true },
    );

    return mapTaskDocumentToEntity(updatedItem);
  }

  async function remove(id) {
    const result = await TaskModel.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  function streamAll(priority) {
    async function* readItems() {
      const cursor = TaskModel.find(buildPriorityFilter(priority))
        .sort({ _id: 1 })
        .lean()
        .cursor();

      for await (const item of cursor) {
        yield mapTaskDocumentToEntity(item);
      }
    }

    return Readable.from(readItems(), { objectMode: true });
  }

  function streamByPriority(priority) {
    return streamAll(priority);
  }

  return {
    findAll,
    findById,
    findMaxId,
    create,
    update,
    remove,
    streamAll,
    streamByPriority,
  };
}

export default createTaskRepository;

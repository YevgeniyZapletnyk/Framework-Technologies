import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    _id: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    done: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      required: true,
      trim: true,
    },
    dueDate: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: null,
    },
  },
  {
    versionKey: false,
    collection: 'items',
  },
);

function getTaskModel(db) {
  return db.models.Task || db.model('Task', taskSchema);
}

function mapTaskDocumentToEntity(document) {
  if (!document) {
    return null;
  }

  return {
    id: document._id,
    title: document.title,
    done: document.done,
    priority: document.priority,
    dueDate: document.dueDate ?? '',
    image: document.image ?? null,
  };
}

function mapTaskEntityToDocument(task) {
  return {
    _id: task.id,
    title: task.title,
    done: task.done ?? false,
    priority: task.priority,
    dueDate: task.dueDate ?? '',
    image: task.image ?? null,
  };
}

export { getTaskModel, mapTaskDocumentToEntity, mapTaskEntityToDocument };

import { loadEnvConfig } from '#config/env';
import { connectToMongo } from '../db/mongo.js';
import {
  getTaskModel,
  mapTaskEntityToDocument,
} from '../db/models/task.model.js';

const initialTasks = [
  {
    id: 1,
    title: 'Learn Node.js',
    done: false,
    priority: 'high',
    dueDate: '2026-03-31',
    image: null,
  },
  {
    id: 2,
    title: 'Write lab report',
    done: false,
    priority: 'medium',
    dueDate: '2026-04-02',
    image: null,
  },
];

async function seed({ force = false } = {}) {
  const config = loadEnvConfig();
  const db = await connectToMongo({
    url: config.MONGO_URL,
    dbName: config.MONGO_DB_NAME,
  });

  try {
    const TaskModel = getTaskModel(db);
    const itemsCount = await TaskModel.countDocuments();

    if (itemsCount > 0 && !force) {
      console.log('Seed skipped because the database is not empty');
      return;
    }

    if (force) {
      await TaskModel.deleteMany({});
    }

    await TaskModel.insertMany(initialTasks.map(mapTaskEntityToDocument));
    console.log(`Seeded ${initialTasks.length} items`);
  } finally {
    await db.close();
  }
}

await seed({ force: process.argv.includes('--force') });

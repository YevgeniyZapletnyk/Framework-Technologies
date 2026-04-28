import mongoose from 'mongoose';
import fp from 'fastify-plugin';

async function connectToMongo({ url, dbName }) {
  return mongoose.createConnection(url, { dbName }).asPromise();
}

async function mongoPlugin(fastify) {
  try {
    const db = await connectToMongo({
      url: fastify.config.MONGO_URL,
      dbName: fastify.config.MONGO_DB_NAME,
    });

    fastify.decorate('db', db);

    fastify.addHook('onClose', async () => {
      await db.close();
    });
  } catch (error) {
    fastify.log.fatal({ err: error }, 'MongoDB connection failed');
    process.exit(1);
  }
}

export default fp(mongoPlugin, {
  name: 'mongo-plugin',
});

export { connectToMongo };

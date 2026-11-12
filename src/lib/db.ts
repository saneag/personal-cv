import { MongoClient, GridFSBucket } from 'mongodb';
const globalDb = globalThis as typeof globalThis & { portfolioMongo?: Promise<MongoClient> };
export function databaseConfigured() {
  return Boolean(process.env.MONGODB_URI);
}
export async function getDb() {
  if (!process.env.MONGODB_URI) throw new Error('MongoDB is not configured');
  if (!globalDb.portfolioMongo)
    globalDb.portfolioMongo = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    })
      .connect()
      .catch((error) => {
        globalDb.portfolioMongo = undefined;
        throw error;
      });
  const client = await globalDb.portfolioMongo;
  return client.db(process.env.MONGODB_DB || 'portfolio');
}
export async function assetBucket() {
  return new GridFSBucket(await getDb(), { bucketName: 'assets' });
}

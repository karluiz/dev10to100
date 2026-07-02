import { Db, MongoClient } from "mongodb";

/**
 * Cache en globalThis para sobrevivir el hot-reload de Next en dev
 * sin abrir una conexión nueva por cada recarga de módulo.
 */
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoDb?: Db;
};

/**
 * Devuelve la base de datos, conectando la primera vez y asegurando
 * el índice único en `date`. Lee MONGODB_URI de forma lazy (los tests
 * la setean antes de la primera llamada).
 */
export async function getDb(): Promise<Db> {
  if (globalForMongo._mongoDb) return globalForMongo._mongoDb;

  const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/devlog";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
  await client.connect();

  const db = client.db();
  await db.collection("entries").createIndex({ date: 1 }, { unique: true });

  globalForMongo._mongoClient = client;
  globalForMongo._mongoDb = db;
  return db;
}

/** Cierra la conexión (solo lo usan los tests). */
export async function closeDb(): Promise<void> {
  await globalForMongo._mongoClient?.close();
  globalForMongo._mongoClient = undefined;
  globalForMongo._mongoDb = undefined;
}

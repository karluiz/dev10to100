import { Db, MongoClient } from "mongodb";

/**
 * Cache en globalThis para sobrevivir el hot-reload de Next en dev
 * sin abrir una conexión nueva por cada recarga de módulo. Se cachea
 * la *promesa* de conexión (no el Db ya resuelto) para que llamadas
 * concurrentes en frío (p.ej. un Promise.all en page.tsx) compartan
 * la misma conexión en vez de crear una cada una.
 */
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoPromise?: Promise<Db>;
};

/**
 * Conecta, guarda el cliente (para poder cerrarlo después) y asegura
 * el índice único en `date`. Lee MONGODB_URI de forma lazy (los tests
 * la setean antes de la primera llamada).
 */
async function connect(): Promise<Db> {
  const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/devlog";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
  await client.connect();

  const db = client.db();
  await db.collection("entries").createIndex({ date: 1 }, { unique: true });

  globalForMongo._mongoClient = client;
  return db;
}

/**
 * Devuelve la base de datos, conectando la primera vez. Si la conexión
 * falla se limpia la cache, para que el siguiente intento (p.ej. el
 * usuario levanta mongod y pulsa "Reintentar") vuelva a conectar.
 */
export function getDb(): Promise<Db> {
  globalForMongo._mongoPromise ??= connect().catch((e: unknown) => {
    globalForMongo._mongoPromise = undefined;
    throw e;
  });
  return globalForMongo._mongoPromise;
}

/** Cierra la conexión (solo lo usan los tests). No lanza si la conexión falló. */
export async function closeDb(): Promise<void> {
  await globalForMongo._mongoPromise?.catch(() => undefined);
  await globalForMongo._mongoClient?.close();
  globalForMongo._mongoClient = undefined;
  globalForMongo._mongoPromise = undefined;
}

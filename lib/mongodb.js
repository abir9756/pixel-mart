// ---------------------------------------------------------------------------
// Shared MongoDB connection for server-side data access.
//
// `lib/auth.js` uses the same MONGODB_URL and database name ("pixelmart") for
// better-auth collections (user, session, account, verification). Product
// queries live in the `products` collection of that same database.
//
// In Next.js dev mode modules reload on every edit, so the connection attempt
// is cached on globalThis to reuse one pool instead of opening a new client on
// each reload.
// ---------------------------------------------------------------------------
import { MongoClient } from "mongodb"

const DB_NAME = "pixelmart"

const globalForMongo = globalThis

export async function getDb() {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not set in the environment")
  }

  if (!globalForMongo.__pixelmartMongo) {
    const client = new MongoClient(process.env.MONGODB_URL, {
      // Fail reasonably fast if the database is unreachable so the Explore
      // page can show its "unavailable" state instead of hanging.
      serverSelectionTimeoutMS: 8000,
    })
    globalForMongo.__pixelmartMongo = {
      client,
      connectPromise: client.connect(),
    }
  }

  const { client, connectPromise } = globalForMongo.__pixelmartMongo

  try {
    await connectPromise
  } catch (error) {
    // Drop the cached failed client so the next request can retry cleanly.
    if (globalForMongo.__pixelmartMongo?.client === client) {
      globalForMongo.__pixelmartMongo = null
      await client.close().catch(() => {})
    }
    throw error
  }

  return client.db(DB_NAME)
}

import { MongoClient } from "mongodb";
import { env } from "./env.js";

const GLOBAL_MONGO_KEY = "__mentorLagbeMongo";

const cached =
  globalThis[GLOBAL_MONGO_KEY] ||
  (globalThis[GLOBAL_MONGO_KEY] = {
    client: null,
    db: null,
    promise: null,
  });

const resolveDbName = (uri) => {
  if (process.env.MONGODB_DB) {
    return process.env.MONGODB_DB;
  }

  const pathPart = uri.replace(/^mongodb(\+srv)?:\/\/[^/]+/, "").split("?")[0];
  const dbFromUri = pathPart.replace(/^\/+/, "").trim();
  return dbFromUri || "mentor-lagbe-server";
};

export const connectDB = async () => {
  if (cached.db) {
    return cached.db;
  }

  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI (or MONGO_URI) is not defined in environment variables");
  }

  if (!cached.promise) {
    const client = new MongoClient(env.mongodbUri);
    cached.client = client;

    cached.promise = client
      .connect()
      .then(async (connectedClient) => {
        const db = connectedClient.db(resolveDbName(env.mongodbUri));
        await db.command({ ping: 1 });
        console.log("Successfully connected and pinged MongoDB!");
        cached.db = db;
        return db;
      })
      .catch((error) => {
        cached.promise = null;
        cached.client = null;
        cached.db = null;
        throw error;
      });
  }

  return cached.promise;
};

export const getClient = async () => {
  await connectDB();
  return cached.client;
};

export const getDb = async () => connectDB();

export const pingDB = async () => {
  const db = await connectDB();
  return db.command({ ping: 1 });
};

export const ensureDbConnection = async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
};

export const getCollection = async (name) => {
  const db = await connectDB();
  return db.collection(name);
};

export const getUsersCollection = () => getCollection("users");
export const getTuitionsCollection = () => getCollection("tuitions");
export const getApplicationsCollection = () => getCollection("applications");
export const getPaymentsCollection = () => getCollection("payments");

import "dotenv/config";
import { MongoClient } from "mongodb";
import app from "./src/app.js";
import { env } from "./src/config/env.js";

const client = env.mongodbUri ? new MongoClient(env.mongodbUri) : null;

export async function connectToMongoDB() {
  if (!client) {
    return null;
  }

  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    const db = client.db("mentor-lagbe-server");
    app.locals.facilitiesCollection = db.collection("facilities");
    return client;
  } catch (err) {
    console.dir(err);
    return null;
  }
}

if (!process.env.VERCEL) {
  connectToMongoDB();

  app.listen(env.port, () => {
    console.log(`Server is running on port: ${env.port}`);
  });
}

export default app;

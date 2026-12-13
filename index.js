import express from "express";
import cors from "cors";
import { MongoClient } from 'mongodb';
import 'dotenv/config';

const port = 5000;

const app = express();

app.use(cors());
app.use(express.json());


const client = new MongoClient(process.env.MONGO_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log('You successfully connected to MongoDB!');
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const connectClient = await connectToMongoDB();
const db = connectClient.db('mentor-lagbe-server');
const facilitiesCollection = db.collection('facilities');

app.post("/facilities", async (req, res) => {

  //step 1: Receive the data from the client
  const facility = req.body;

  //step 2: Insert the data into the MongoDB collection
  const result = await facilitiesCollection.insertOne(facility);

  //step 3: Send aresponse back to the client
    res.send(result);
});

app.get("/facilities", async (req, res) => {
    const result = await facilitiesCollection.find().toArray();
    res.send(result);
});
  

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/test", (req, res) => {
  res.send({message: "test API"});
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
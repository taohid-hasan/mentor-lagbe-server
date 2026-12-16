import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { getAuth } from "./config/auth.js";
import { getHealth } from "./controllers/health.controller.js";
import { handleStripeWebhook } from "./controllers/payments.controller.js";
import apiRouter from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { asyncHandler } from "./utils/asyncHandler.js";

const app = express();

app.set("trust proxy", 1);

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.all(
  "/api/auth/*splat",
  asyncHandler(async (req, res) => {
    const auth = await getAuth();
    return toNodeHandler(auth)(req, res);
  }),
);

app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook,
);

app.use(express.json());

app.get("/", getHealth);

app.get("/test", (req, res) => {
  res.send({ message: "test API" });
});

app.post(
  "/facilities",
  asyncHandler(async (req, res) => {
    const facilitiesCollection = req.app.locals.facilitiesCollection;
    if (!facilitiesCollection) {
      return res.status(503).json({ message: "Database not connected" });
    }
    const result = await facilitiesCollection.insertOne(req.body);
    res.send(result);
  }),
);

app.get(
  "/facilities",
  asyncHandler(async (req, res) => {
    const facilitiesCollection = req.app.locals.facilitiesCollection;
    if (!facilitiesCollection) {
      return res.status(503).json({ message: "Database not connected" });
    }
    const result = await facilitiesCollection.find().toArray();
    res.send(result);
  }),
);

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;


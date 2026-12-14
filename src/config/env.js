import "dotenv/config";

const parseAllowedOrigins = (value) => {
  if (!value) {
    return ["http://localhost:3000"];
  }

  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length > 0 ? origins : ["http://localhost:3000"];
};

const allowedOrigins = parseAllowedOrigins(process.env.CLIENT_URL);

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  clientOrigin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  primaryClientUrl: allowedOrigins[0].replace(/\/+$/, ""),
  trustedOrigins: allowedOrigins,
  mongodbUri: process.env.MONGODB_URI || process.env.MONGO_URI || "",
  betterAuthSecret: process.env.BETTER_AUTH_SECRET || "",
  betterAuthUrl: process.env.BETTER_AUTH_URL || `http://localhost:${Number(process.env.PORT) || 5000}`,
  jwtSecret: process.env.JWT_SECRET || "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
};

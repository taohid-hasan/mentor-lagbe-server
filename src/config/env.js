import "dotenv/config";

const parseAllowedOrigins = (value) => {
  if (!value) {
    return ["http://localhost:3000"];
  }

  const origins = value
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  return origins.length > 0 ? origins : ["http://localhost:3000"];
};

const allowedOrigins = parseAllowedOrigins(process.env.CLIENT_URL);
const defaultPort = Number(process.env.PORT) || 5000;
const defaultServerUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : `http://localhost:${defaultPort}`;

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: defaultPort,
  clientOrigin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  primaryClientUrl: allowedOrigins[0],
  trustedOrigins: allowedOrigins,
  mongodbUri: process.env.MONGODB_URI || process.env.MONGO_URI || "",
  betterAuthSecret: process.env.BETTER_AUTH_SECRET || "",
  betterAuthUrl: (process.env.BETTER_AUTH_URL || defaultServerUrl).replace(/\/+$/, ""),
  jwtSecret: process.env.JWT_SECRET || "",
  get stripeSecretKey() {
    return (process.env.STRIPE_SECRET_KEY || "").trim();
  },
  get stripeWebhookSecret() {
    return (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
  },
};

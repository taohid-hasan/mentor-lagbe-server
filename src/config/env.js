import "dotenv/config";

const parseAllowedOrigins = (value) => {
  if (!value) {
    return "http://localhost:3000";
  }

  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length === 1 ? origins[0] : origins;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  clientOrigin: parseAllowedOrigins(process.env.CLIENT_URL),
  mongodbUri: process.env.MONGODB_URI || process.env.MONGO_URI || "",
};


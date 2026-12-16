import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { connectDB, getClient } from "./db.js";
import { env } from "./env.js";

const GLOBAL_AUTH_KEY = "__mentorLagbeAuthPromise";

const isProduction =
  env.nodeEnv === "production" || process.env.VERCEL === "1";

export const getAuth = async () => {
  if (!globalThis[GLOBAL_AUTH_KEY]) {
    globalThis[GLOBAL_AUTH_KEY] = (async () => {
      const db = await connectDB();
      const client = await getClient();

      return betterAuth({
        secret: env.betterAuthSecret || undefined,
        baseURL: env.betterAuthUrl,
        database: mongodbAdapter(db, { client }),
        emailAndPassword: {
          enabled: true,
        },
        trustedOrigins: env.trustedOrigins,
        user: {
          modelName: "users",
          additionalFields: {
            role: {
              type: "string",
              required: false,
              defaultValue: "student",
              input: true,
            },
            phone: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            bio: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            plan: {
              type: "string",
              required: false,
              defaultValue: "free",
              input: false,
            },
          },
        },
        databaseHooks: {
          user: {
            create: {
              before: async (user) => {
                const role = user.role === "tutor" ? "tutor" : "student";
                return {
                  data: {
                    ...user,
                    role,
                    plan: "free",
                  },
                };
              },
            },
          },
        },
        advanced: {
          useSecureCookies: isProduction,
          defaultCookieAttributes: {
            sameSite: isProduction ? "none" : "lax",
            secure: isProduction,
            httpOnly: true,
          },
        },
      });
    })().catch((error) => {
      globalThis[GLOBAL_AUTH_KEY] = null;
      throw error;
    });
  }

  return globalThis[GLOBAL_AUTH_KEY];
};

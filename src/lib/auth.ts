import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const globalForMongo = globalThis as unknown as {
  __wedplanMongoClient?: MongoClient;
};

function getMongoClient() {
  if (!globalForMongo.__wedplanMongoClient) {
    const uri = process.env.DB_URI || "mongodb://127.0.0.1:27017/wedplan";
    const mongoClient = new MongoClient(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 10000,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 20000,
      retryReads: true,
      retryWrites: true,
    });
    mongoClient.on("topologyClosed", () => {
      if (globalForMongo.__wedplanMongoClient === mongoClient) {
        delete globalForMongo.__wedplanMongoClient;
      }
    });
    globalForMongo.__wedplanMongoClient = mongoClient;
  }
  return globalForMongo.__wedplanMongoClient;
}

const client = getMongoClient();
const db = client.db(process.env.DB_NAME || "wedplan");

const normalizedAuthUrl = (
  process.env.BETTER_AUTH_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_APP_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : null,
      "http://localhost:3000",
    ]
      .filter((origin): origin is string => Boolean(origin))
      .map((origin) => origin.trim().replace(/\/+$/, "")),
  ),
);

const googleClientId = process.env.GOOGLE_CLIENT;
const googleClientSecret = process.env.GOOGLE_SE;

export const auth = betterAuth({
  baseURL: normalizedAuthUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        defaultValue: null,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public registration may ONLY create "customer" or "vendor" — never "admin".
          const safeRole = user.role === "vendor" ? "vendor" : "customer";
          const safeBusinessName =
            safeRole === "vendor" && typeof user.businessName === "string"
              ? user.businessName.trim().slice(0, 100)
              : "";

          return {
            data: {
              ...user,
              role: safeRole,
              businessName: safeBusinessName,
              isBlocked: false,
              subscriptionPlan: "free",
              subscriptionExpiresAt: null,
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  plugins: [jwt(), nextCookies()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 60, // 1 minute
    },
  },
});


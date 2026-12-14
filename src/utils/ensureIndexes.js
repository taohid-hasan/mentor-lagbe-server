import { getTuitionsCollection } from "../config/db.js";

const GLOBAL_INDEXES_KEY = "__mentorLagbeIndexesPromise";

export const ensureIndexes = async () => {
  if (!globalThis[GLOBAL_INDEXES_KEY]) {
    globalThis[GLOBAL_INDEXES_KEY] = (async () => {
      const tuitions = await getTuitionsCollection();

      await Promise.all([
        tuitions.createIndex({ approvalStatus: 1, isActive: 1, createdAt: -1 }),
        tuitions.createIndex({
          approvalStatus: 1,
          isActive: 1,
          subject: 1,
          classLevel: 1,
          mode: 1,
        }),
        tuitions.createIndex({ tutorEmail: 1, createdAt: -1 }),
      ]);
    })().catch((error) => {
      globalThis[GLOBAL_INDEXES_KEY] = null;
      throw error;
    });
  }

  return globalThis[GLOBAL_INDEXES_KEY];
};

import {
  getApplicationsCollection,
  getPaymentsCollection,
  getTuitionsCollection,
} from "../config/db.js";

const GLOBAL_INDEXES_KEY = "__mentorLagbeIndexesPromise";

export const ensureIndexes = async () => {
  if (!globalThis[GLOBAL_INDEXES_KEY]) {
    globalThis[GLOBAL_INDEXES_KEY] = (async () => {
      const [tuitions, applications, payments] = await Promise.all([
        getTuitionsCollection(),
        getApplicationsCollection(),
        getPaymentsCollection(),
      ]);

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
        applications.createIndex(
          { tuitionId: 1, studentEmail: 1 },
          { unique: true },
        ),
        applications.createIndex({ studentEmail: 1, appliedAt: -1 }),
        applications.createIndex({ tutorEmail: 1, appliedAt: -1 }),
        payments.createIndex({ stripeSessionId: 1 }, { unique: true }),
        payments.createIndex({ userEmail: 1, paidAt: -1 }),
      ]);
    })().catch((error) => {
      globalThis[GLOBAL_INDEXES_KEY] = null;
      throw error;
    });
  }

  return globalThis[GLOBAL_INDEXES_KEY];
};

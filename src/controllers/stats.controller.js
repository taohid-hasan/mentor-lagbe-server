import {
  getApplicationsCollection,
  getPaymentsCollection,
  getTuitionsCollection,
  getUsersCollection,
} from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getStudentStats = asyncHandler(async (req, res) => {
  const applicationsCollection = await getApplicationsCollection();

  const [summary] = await applicationsCollection
    .aggregate([
      { $match: { studentEmail: req.user.email } },
      {
        $group: {
          _id: null,
          totalApplied: { $sum: 1 },
          accepted: {
            $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          },
        },
      },
    ])
    .toArray();

  res.status(200).json({
    totalApplied: summary?.totalApplied ?? 0,
    accepted: summary?.accepted ?? 0,
    pending: summary?.pending ?? 0,
    plan: req.user.plan || "free",
  });
});

export const getTutorStats = asyncHandler(async (req, res) => {
  const [tuitionsCollection, applicationsCollection] = await Promise.all([
    getTuitionsCollection(),
    getApplicationsCollection(),
  ]);

  const [[tuitionSummary], totalApplicants] = await Promise.all([
    tuitionsCollection
      .aggregate([
        { $match: { tutorEmail: req.user.email } },
        {
          $group: {
            _id: null,
            totalTuitions: { $sum: 1 },
            activeApproved: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$approvalStatus", "approved"] },
                      { $eq: ["$isActive", true] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray(),
    applicationsCollection.countDocuments({ tutorEmail: req.user.email }),
  ]);

  res.status(200).json({
    totalTuitions: tuitionSummary?.totalTuitions ?? 0,
    activeApproved: tuitionSummary?.activeApproved ?? 0,
    totalApplicants,
    plan: req.user.plan || "free",
  });
});

export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    usersCollection,
    tuitionsCollection,
    paymentsCollection,
  ] = await Promise.all([
    getUsersCollection(),
    getTuitionsCollection(),
    getPaymentsCollection(),
  ]);

  const [[userSummary], [tuitionSummary], [paymentSummary]] = await Promise.all([
    usersCollection
      .aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            totalTutors: {
              $sum: { $cond: [{ $eq: ["$role", "tutor"] }, 1, 0] },
            },
          },
        },
      ])
      .toArray(),
    tuitionsCollection
      .aggregate([
        {
          $group: {
            _id: null,
            pendingTuitions: {
              $sum: { $cond: [{ $eq: ["$approvalStatus", "pending"] }, 1, 0] },
            },
            approvedTuitions: {
              $sum: { $cond: [{ $eq: ["$approvalStatus", "approved"] }, 1, 0] },
            },
          },
        },
      ])
      .toArray(),
    paymentsCollection
      .aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
          },
        },
      ])
      .toArray(),
  ]);

  res.status(200).json({
    totalUsers: userSummary?.totalUsers ?? 0,
    totalTutors: userSummary?.totalTutors ?? 0,
    pendingTuitions: tuitionSummary?.pendingTuitions ?? 0,
    approvedTuitions: tuitionSummary?.approvedTuitions ?? 0,
    totalRevenue: paymentSummary?.totalRevenue ?? 0,
  });
});

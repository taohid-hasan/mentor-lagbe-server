import {
  getApplicationsCollection,
  getTuitionsCollection,
} from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { computeReviewStats, sortReviewsNewestFirst } from "../utils/reviews.js";
import { parseObjectId } from "../utils/validation.js";

export const upsertStudentReview = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  const { rating, feedback } = req.body || {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({
      message: "Rating must be an integer between 1 and 5",
    });
  }

  if (typeof feedback !== "string" || !feedback.trim()) {
    return res.status(400).json({ message: "Feedback is required" });
  }
  const trimmedFeedback = feedback.trim();
  if (trimmedFeedback.length > 1000) {
    return res.status(400).json({
      message: "Feedback must be 1000 characters or fewer",
    });
  }

  const [tuitionsCollection, applicationsCollection] = await Promise.all([
    getTuitionsCollection(),
    getApplicationsCollection(),
  ]);

  const tuition = await tuitionsCollection.findOne({
    _id: tuitionId,
    approvalStatus: "approved",
    isActive: true,
  });

  if (!tuition) {
    return res.status(404).json({ message: "Approved active tuition not found" });
  }

  const acceptedApplication = await applicationsCollection.findOne({
    tuitionId: tuition._id.toString(),
    studentEmail: req.user.email,
    status: "accepted",
  });

  if (!acceptedApplication) {
    return res.status(403).json({
      message: "Only students with an accepted application can review this tuition",
    });
  }

  const now = new Date();
  const existingReviews = Array.isArray(tuition.reviews) ? tuition.reviews : [];
  const alreadyReviewed = existingReviews.some(
    (review) => review.studentEmail === req.user.email,
  );

  if (alreadyReviewed) {
    await tuitionsCollection.updateOne(
      { _id: tuitionId, "reviews.studentEmail": req.user.email },
      {
        $set: {
          "reviews.$.rating": rating,
          "reviews.$.feedback": trimmedFeedback,
          "reviews.$.studentName": req.user.name || "",
          "reviews.$.updatedAt": now,
        },
      },
    );
  } else {
    const newReview = {
      studentEmail: req.user.email,
      studentName: req.user.name || "",
      rating,
      feedback: trimmedFeedback,
      createdAt: now,
      updatedAt: now,
    };

    await tuitionsCollection.updateOne(
      { _id: tuitionId },
      { $push: { reviews: newReview } },
    );
  }

  const updatedTuition = await tuitionsCollection.findOne(
    { _id: tuitionId },
    { projection: { reviews: 1 } },
  );

  const reviews = sortReviewsNewestFirst(updatedTuition?.reviews || []);
  const { averageRating, reviewCount } = computeReviewStats(reviews);
  const currentReview = reviews.find(
    (review) => review.studentEmail === req.user.email,
  );

  res.status(alreadyReviewed ? 200 : 201).json({
    message: alreadyReviewed
      ? "Review updated successfully"
      : "Review submitted successfully",
    review: currentReview,
    reviews,
    averageRating,
    reviewCount,
  });
});

export const getPublicTuitionReviews = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  const tuitionsCollection = await getTuitionsCollection();
  const tuition = await tuitionsCollection.findOne(
    {
      _id: tuitionId,
      approvalStatus: "approved",
      isActive: true,
    },
    { projection: { reviews: 1 } },
  );

  if (!tuition) {
    return res.status(404).json({ message: "Tuition not found" });
  }

  const reviews = sortReviewsNewestFirst(tuition.reviews || []);
  const { averageRating, reviewCount } = computeReviewStats(reviews);

  res.status(200).json({
    reviews,
    averageRating,
    reviewCount,
  });
});

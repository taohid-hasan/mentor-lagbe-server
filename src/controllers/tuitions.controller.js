import { getTuitionsCollection } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ensureIndexes } from "../utils/ensureIndexes.js";
import { computeReviewStats, sortReviewsNewestFirst } from "../utils/reviews.js";
import { escapeRegex, parseObjectId } from "../utils/validation.js";

const PUBLIC_VISIBILITY_FILTER = {
  approvalStatus: "approved",
  isActive: true,
};

const formatTuition = (doc) => {
  const reviews = sortReviewsNewestFirst(doc.reviews || []);
  const { averageRating, reviewCount } = computeReviewStats(reviews);

  return {
    ...doc,
    id: doc._id.toString(),
    _id: doc._id.toString(),
    reviews,
    averageRating,
    reviewCount,
  };
};

export const getPublicTuitions = asyncHandler(async (req, res) => {
  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const { search, subject, classLevel, mode } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));
  const skip = (page - 1) * limit;

  const query = { ...PUBLIC_VISIBILITY_FILTER };

  if (typeof search === "string" && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [{ title: regex }, { subject: regex }];
  }

  if (typeof subject === "string" && subject.trim()) {
    query.subject = subject.trim();
  }

  if (typeof classLevel === "string" && classLevel.trim()) {
    query.classLevel = classLevel.trim();
  }

  if (typeof mode === "string" && mode.trim()) {
    query.mode = mode.trim();
  }

  const [items, total] = await Promise.all([
    tuitionsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    tuitionsCollection.countDocuments(query),
  ]);

  const pages = Math.ceil(total / limit);

  res.status(200).json({
    items: items.map(formatTuition),
    total,
    page,
    pages,
  });
});

export const getLatestTuitions = asyncHandler(async (_req, res) => {
  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const items = await tuitionsCollection
    .find(PUBLIC_VISIBILITY_FILTER)
    .sort({ createdAt: -1 })
    .limit(6)
    .toArray();

  res.status(200).json({
    items: items.map(formatTuition),
  });
});

export const getTuitionFilters = asyncHandler(async (_req, res) => {
  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const [subjects, classLevels] = await Promise.all([
    tuitionsCollection.distinct("subject", PUBLIC_VISIBILITY_FILTER),
    tuitionsCollection.distinct("classLevel", PUBLIC_VISIBILITY_FILTER),
  ]);

  res.status(200).json({
    subjects: subjects.filter(Boolean).sort((a, b) => String(a).localeCompare(String(b))),
    classLevels: classLevels.filter(Boolean).sort((a, b) => String(a).localeCompare(String(b))),
  });
});

export const getPublicTuitionById = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const tuition = await tuitionsCollection.findOne({
    _id: tuitionId,
    ...PUBLIC_VISIBILITY_FILTER,
  });

  if (!tuition) {
    return res.status(404).json({ message: "Tuition not found" });
  }

  res.status(200).json({
    item: formatTuition(tuition),
  });
});

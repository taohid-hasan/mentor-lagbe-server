import { getTuitionsCollection } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ensureIndexes } from "../utils/ensureIndexes.js";
import { parseObjectId } from "../utils/validation.js";

const FREE_PLAN_TUITION_LIMIT = 2;

const formatTuition = (doc) => ({
  ...doc,
  id: doc._id.toString(),
  _id: doc._id.toString(),
});

const normalizeMode = (value) => {
  if (typeof value !== "string") return null;
  const lower = value.trim().toLowerCase();
  if (lower === "online") return "Online";
  if (lower === "offline") return "Offline";
  return null;
};

const validateNonEmptyString = (value, label, maxLen) => {
  if (typeof value !== "string" || !value.trim()) {
    return { error: `${label} is required` };
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLen) {
    return { error: `${label} must be ${maxLen} characters or fewer` };
  }
  return { value: trimmed };
};

const validateTuitionFields = (body, { partial = false } = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request body" };
  }

  const data = {};

  const stringSpecs = [
    ["title", "Title", 150],
    ["subject", "Subject", 80],
    ["classLevel", "Class level", 80],
    ["location", "Location", 150],
    ["description", "Description", 2000],
  ];

  for (const [key, label, maxLen] of stringSpecs) {
    if (!partial || body[key] !== undefined) {
      const result = validateNonEmptyString(body[key], label, maxLen);
      if (result.error) return { error: result.error };
      data[key] = result.value;
    }
  }

  if (!partial || body.mode !== undefined) {
    const mode = normalizeMode(body.mode);
    if (!mode) {
      return { error: "Mode must be Online or Offline" };
    }
    data.mode = mode;
  }

  if (!partial || body.monthlyFee !== undefined) {
    const raw = body.monthlyFee;
    const fee =
      typeof raw === "number"
        ? raw
        : typeof raw === "string" && raw.trim() !== ""
          ? Number(raw)
          : Number.NaN;
    if (!Number.isFinite(fee) || fee <= 0) {
      return { error: "Monthly fee must be a positive number" };
    }
    data.monthlyFee = fee;
  }

  if (!partial || body.daysPerWeek !== undefined) {
    const raw = body.daysPerWeek;
    if (typeof raw === "number") {
      if (!Number.isInteger(raw) || raw < 1 || raw > 7) {
        return { error: "Days per week must be an integer between 1 and 7" };
      }
      data.daysPerWeek = raw;
    } else if (typeof raw === "string" && raw.trim()) {
      const trimmed = raw.trim();
      if (trimmed.length > 40) {
        return { error: "Days per week must be 40 characters or fewer" };
      }
      data.daysPerWeek = trimmed;
    } else {
      return { error: "Days per week is required" };
    }
  }

  if (!partial || body.bannerImage !== undefined) {
    const raw = body.bannerImage;
    if (raw === undefined || raw === "") {
      data.bannerImage = "";
    } else if (typeof raw !== "string") {
      return { error: "Banner image must be a URL string" };
    } else {
      const trimmed = raw.trim();
      if (trimmed && (trimmed.length > 1000 || !/^https?:\/\/.+/.test(trimmed))) {
        return { error: "Banner image must be a valid http(s) URL" };
      }
      data.bannerImage = trimmed;
    }
  }

  if (partial && Object.keys(data).length === 0) {
    return { error: "Provide at least one updatable field" };
  }

  return { data };
};

export const createTutorTuition = asyncHandler(async (req, res) => {
  const { data, error } = validateTuitionFields(req.body, { partial: false });
  if (error) {
    return res.status(400).json({ message: error });
  }

  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  if (req.user.plan !== "pro") {
    const existingCount = await tuitionsCollection.countDocuments({
      tutorEmail: req.user.email,
    });
    if (existingCount >= FREE_PLAN_TUITION_LIMIT) {
      return res.status(403).json({
        message: "Free plan allows a maximum of 2 tuition posts. Upgrade to Pro for unlimited posts.",
      });
    }
  }

  const now = new Date();
  const doc = {
    ...data,
    tutorName: req.user.name || "",
    tutorEmail: req.user.email,
    approvalStatus: "pending",
    isActive: true,
    reviews: [],
    createdAt: now,
    updatedAt: now,
  };

  const result = await tuitionsCollection.insertOne(doc);

  res.status(201).json({
    message: "Tuition created and pending approval",
    item: formatTuition({ ...doc, _id: result.insertedId }),
  });
});

export const getTutorTuitions = asyncHandler(async (req, res) => {
  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const items = await tuitionsCollection
    .find({ tutorEmail: req.user.email })
    .sort({ createdAt: -1 })
    .toArray();

  res.status(200).json({
    items: items.map(formatTuition),
  });
});

export const updateTutorTuition = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  const { data, error } = validateTuitionFields(req.body, { partial: true });
  if (error) {
    return res.status(400).json({ message: error });
  }

  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const updated = await tuitionsCollection.findOneAndUpdate(
    { _id: tuitionId, tutorEmail: req.user.email },
    { $set: { ...data, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    return res.status(404).json({ message: "Tuition not found" });
  }

  res.status(200).json({
    message: "Tuition updated successfully",
    item: formatTuition(updated),
  });
});

export const deleteTutorTuition = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const result = await tuitionsCollection.deleteOne({
    _id: tuitionId,
    tutorEmail: req.user.email,
  });

  if (result.deletedCount === 0) {
    return res.status(404).json({ message: "Tuition not found" });
  }

  res.status(200).json({ message: "Tuition deleted successfully" });
});

export const toggleTutorTuitionActive = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const existing = await tuitionsCollection.findOne(
    { _id: tuitionId, tutorEmail: req.user.email },
    { projection: { isActive: 1 } },
  );

  if (!existing) {
    return res.status(404).json({ message: "Tuition not found" });
  }

  const nextActive = !existing.isActive;
  const updated = await tuitionsCollection.findOneAndUpdate(
    { _id: tuitionId, tutorEmail: req.user.email },
    { $set: { isActive: nextActive, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  res.status(200).json({
    message: `Tuition ${nextActive ? "activated" : "deactivated"}`,
    item: formatTuition(updated),
  });
});

import { getTuitionsCollection } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ensureIndexes } from "../utils/ensureIndexes.js";
import { parseObjectId } from "../utils/validation.js";

const VALID_STATUS_FILTERS = new Set(["pending", "approved", "rejected"]);
const VALID_DECISIONS = new Set(["approved", "rejected"]);

const formatTuition = (doc) => ({
  ...doc,
  id: doc._id.toString(),
  _id: doc._id.toString(),
});

export const getAdminTuitions = asyncHandler(async (req, res) => {
  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const query = {};
  const { status } = req.query;

  if (typeof status === "string" && status.trim()) {
    const normalized = status.trim().toLowerCase();
    if (!VALID_STATUS_FILTERS.has(normalized)) {
      return res.status(400).json({
        message: "Status filter must be one of: pending, approved, rejected",
      });
    }
    query.approvalStatus = normalized;
  }

  const items = await tuitionsCollection
    .find(query)
    .sort({ createdAt: -1 })
    .toArray();

  res.status(200).json({
    items: items.map(formatTuition),
  });
});

export const updateTuitionApprovalStatus = asyncHandler(async (req, res) => {
  const tuitionId = parseObjectId(req.params.id);
  if (!tuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  const { approvalStatus } = req.body || {};
  if (typeof approvalStatus !== "string" || !VALID_DECISIONS.has(approvalStatus)) {
    return res.status(400).json({
      message: "approvalStatus must be approved or rejected",
    });
  }

  await ensureIndexes();
  const tuitionsCollection = await getTuitionsCollection();

  const updated = await tuitionsCollection.findOneAndUpdate(
    { _id: tuitionId },
    { $set: { approvalStatus, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    return res.status(404).json({ message: "Tuition not found" });
  }

  res.status(200).json({
    message: `Tuition ${approvalStatus}`,
    item: formatTuition(updated),
  });
});

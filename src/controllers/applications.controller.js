import {
  getApplicationsCollection,
  getTuitionsCollection,
} from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ensureIndexes } from "../utils/ensureIndexes.js";
import { parseObjectId } from "../utils/validation.js";

const VALID_TUTOR_DECISIONS = new Set(["accepted", "rejected"]);

const formatApplication = (doc) => ({
  ...doc,
  id: doc._id.toString(),
  _id: doc._id.toString(),
});

export const createStudentApplication = asyncHandler(async (req, res) => {
  const { tuitionId, studentPhone, preferredSchedule, studentNote } = req.body || {};

  const parsedTuitionId = parseObjectId(tuitionId);
  if (!parsedTuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  if (typeof studentPhone !== "string" || !studentPhone.trim()) {
    return res.status(400).json({ message: "Student phone is required" });
  }
  const phone = studentPhone.trim();
  if (phone.length > 30) {
    return res.status(400).json({ message: "Student phone must be 30 characters or fewer" });
  }

  if (typeof preferredSchedule !== "string" || !preferredSchedule.trim()) {
    return res.status(400).json({ message: "Preferred schedule is required" });
  }
  const schedule = preferredSchedule.trim();
  if (schedule.length > 150) {
    return res.status(400).json({ message: "Preferred schedule must be 150 characters or fewer" });
  }

  let note = "";
  if (studentNote !== undefined) {
    if (typeof studentNote !== "string") {
      return res.status(400).json({ message: "Student note must be a string" });
    }
    note = studentNote.trim();
    if (note.length > 1000) {
      return res.status(400).json({ message: "Student note must be 1000 characters or fewer" });
    }
  }

  await ensureIndexes();
  const [tuitionsCollection, applicationsCollection] = await Promise.all([
    getTuitionsCollection(),
    getApplicationsCollection(),
  ]);

  const tuition = await tuitionsCollection.findOne({
    _id: parsedTuitionId,
    approvalStatus: "approved",
    isActive: true,
  });

  if (!tuition) {
    return res.status(404).json({ message: "Approved active tuition not found" });
  }

  const normalizedTuitionId = tuition._id.toString();

  const existing = await applicationsCollection.findOne({
    tuitionId: normalizedTuitionId,
    studentEmail: req.user.email,
  });

  if (existing) {
    return res.status(409).json({
      message: "You have already applied to this tuition",
    });
  }

  const now = new Date();
  const doc = {
    tuitionId: normalizedTuitionId,
    tuitionTitle: tuition.title || "",
    subject: tuition.subject || "",
    monthlyFee: tuition.monthlyFee ?? 0,
    tutorEmail: tuition.tutorEmail || "",
    tutorName: tuition.tutorName || "",
    studentName: req.user.name || "",
    studentEmail: req.user.email,
    studentPhone: phone,
    preferredSchedule: schedule,
    studentNote: note,
    status: "pending",
    appliedAt: now,
    updatedAt: now,
  };

  try {
    const result = await applicationsCollection.insertOne(doc);
    return res.status(201).json({
      message: "Application submitted successfully",
      item: formatApplication({ ...doc, _id: result.insertedId }),
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        message: "You have already applied to this tuition",
      });
    }
    throw err;
  }
});

export const getStudentApplications = asyncHandler(async (req, res) => {
  await ensureIndexes();
  const applicationsCollection = await getApplicationsCollection();

  const items = await applicationsCollection
    .find({ studentEmail: req.user.email })
    .sort({ appliedAt: -1 })
    .toArray();

  res.status(200).json({
    items: items.map(formatApplication),
  });
});

export const deleteStudentApplication = asyncHandler(async (req, res) => {
  const applicationId = parseObjectId(req.params.id);
  if (!applicationId) {
    return res.status(400).json({ message: "Invalid application ID" });
  }

  await ensureIndexes();
  const applicationsCollection = await getApplicationsCollection();

  const existing = await applicationsCollection.findOne({
    _id: applicationId,
    studentEmail: req.user.email,
  });

  if (!existing) {
    return res.status(404).json({ message: "Application not found" });
  }

  if (existing.status !== "pending") {
    return res.status(400).json({
      message: "Only pending applications can be deleted",
    });
  }

  await applicationsCollection.deleteOne({
    _id: applicationId,
    studentEmail: req.user.email,
    status: "pending",
  });

  res.status(200).json({ message: "Application deleted successfully" });
});

export const getTutorApplicants = asyncHandler(async (req, res) => {
  await ensureIndexes();
  const applicationsCollection = await getApplicationsCollection();

  const items = await applicationsCollection
    .find({ tutorEmail: req.user.email })
    .sort({ appliedAt: -1 })
    .toArray();

  res.status(200).json({
    items: items.map(formatApplication),
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const applicationId = parseObjectId(req.params.id);
  if (!applicationId) {
    return res.status(400).json({ message: "Invalid application ID" });
  }

  const { status } = req.body || {};
  if (typeof status !== "string" || !VALID_TUTOR_DECISIONS.has(status)) {
    return res.status(400).json({
      message: "Status must be accepted or rejected",
    });
  }

  await ensureIndexes();
  const applicationsCollection = await getApplicationsCollection();

  const updated = await applicationsCollection.findOneAndUpdate(
    { _id: applicationId, tutorEmail: req.user.email },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    return res.status(404).json({ message: "Application not found" });
  }

  res.status(200).json({
    message: `Application ${status}`,
    item: formatApplication(updated),
  });
});

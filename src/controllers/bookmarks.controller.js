import { getTuitionsCollection, getUsersCollection } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { parseObjectId } from "../utils/validation.js";

const FREE_PLAN_BOOKMARK_LIMIT = 5;

const formatTuition = (doc) => ({
  ...doc,
  id: doc._id.toString(),
  _id: doc._id.toString(),
});

export const addStudentBookmark = asyncHandler(async (req, res) => {
  const parsedTuitionId = parseObjectId(req.params.tuitionId);
  if (!parsedTuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  const [tuitionsCollection, usersCollection] = await Promise.all([
    getTuitionsCollection(),
    getUsersCollection(),
  ]);

  const tuition = await tuitionsCollection.findOne(
    {
      _id: parsedTuitionId,
      approvalStatus: "approved",
      isActive: true,
    },
    { projection: { _id: 1 } },
  );

  if (!tuition) {
    return res.status(404).json({ message: "Approved active tuition not found" });
  }

  const normalizedId = tuition._id.toString();
  const dbUser = await usersCollection.findOne(
    { email: req.user.email },
    { projection: { bookmarks: 1 } },
  );
  const currentBookmarks = Array.isArray(dbUser?.bookmarks) ? dbUser.bookmarks : [];

  if (currentBookmarks.includes(normalizedId)) {
    return res.status(409).json({ message: "Tuition is already bookmarked" });
  }

  if (req.user.plan !== "pro" && currentBookmarks.length >= FREE_PLAN_BOOKMARK_LIMIT) {
    return res.status(403).json({
      message: "Free plan allows a maximum of 5 bookmarks. Upgrade to Pro for unlimited bookmarks.",
    });
  }

  const updated = await usersCollection.findOneAndUpdate(
    { email: req.user.email },
    {
      $addToSet: { bookmarks: normalizedId },
      $set: { updatedAt: new Date() },
    },
    { returnDocument: "after", projection: { bookmarks: 1 } },
  );

  res.status(201).json({
    message: "Tuition bookmarked",
    bookmarks: updated?.bookmarks || [],
  });
});

export const removeStudentBookmark = asyncHandler(async (req, res) => {
  const parsedTuitionId = parseObjectId(req.params.tuitionId);
  if (!parsedTuitionId) {
    return res.status(400).json({ message: "Invalid tuition ID" });
  }

  const normalizedId = parsedTuitionId.toString();
  const usersCollection = await getUsersCollection();

  const updated = await usersCollection.findOneAndUpdate(
    { email: req.user.email },
    {
      $pull: { bookmarks: normalizedId },
      $set: { updatedAt: new Date() },
    },
    { returnDocument: "after", projection: { bookmarks: 1 } },
  );

  res.status(200).json({
    message: "Bookmark removed",
    bookmarks: updated?.bookmarks || [],
  });
});

export const getStudentBookmarks = asyncHandler(async (req, res) => {
  const [usersCollection, tuitionsCollection] = await Promise.all([
    getUsersCollection(),
    getTuitionsCollection(),
  ]);

  const dbUser = await usersCollection.findOne(
    { email: req.user.email },
    { projection: { bookmarks: 1 } },
  );

  const bookmarkIds = Array.isArray(dbUser?.bookmarks) ? dbUser.bookmarks : [];
  const objectIds = bookmarkIds
    .map((id) => parseObjectId(id))
    .filter(Boolean);

  if (objectIds.length === 0) {
    return res.status(200).json({ items: [] });
  }

  const tuitions = await tuitionsCollection
    .find({
      _id: { $in: objectIds },
      approvalStatus: "approved",
      isActive: true,
    })
    .toArray();

  const tuitionById = new Map(tuitions.map((t) => [t._id.toString(), t]));
  const orderedItems = [...bookmarkIds]
    .reverse()
    .map((id) => tuitionById.get(id))
    .filter(Boolean)
    .map(formatTuition);

  res.status(200).json({ items: orderedItems });
});

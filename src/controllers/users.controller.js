import { getUsersCollection } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { parseObjectId } from "../utils/validation.js";

const ALLOWED_ROLES = new Set(["student", "tutor", "admin"]);
const ALLOWED_PROFILE_FIELDS = ["name", "phone", "bio", "image"];

const formatUser = (user) => ({
  id: user._id.toString(),
  _id: user._id.toString(),
  name: user.name || "",
  email: user.email,
  image: user.image || "",
  role: user.role || "student",
  phone: user.phone || "",
  bio: user.bio || "",
  plan: user.plan || "free",
  emailVerified: Boolean(user.emailVerified),
  createdAt: user.createdAt || null,
  updatedAt: user.updatedAt || null,
});

export const getMe = asyncHandler(async (req, res) => {
  const usersCollection = await getUsersCollection();
  const user = await usersCollection.findOne({ email: req.user.email });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ user: formatUser(user) });
});

export const updateMe = asyncHandler(async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: "Invalid request body" });
  }

  const updates = {};

  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (body[field] === undefined) {
      continue;
    }

    if (typeof body[field] !== "string") {
      return res.status(400).json({ message: `${field} must be a string` });
    }

    const trimmed = body[field].trim();

    if (field === "name") {
      if (!trimmed) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      if (trimmed.length > 100) {
        return res.status(400).json({ message: "Name must be 100 characters or fewer" });
      }
    }

    if (field === "phone" && trimmed.length > 30) {
      return res.status(400).json({ message: "Phone must be 30 characters or fewer" });
    }

    if (field === "bio" && trimmed.length > 500) {
      return res.status(400).json({ message: "Bio must be 500 characters or fewer" });
    }

    if (field === "image" && trimmed) {
      if (trimmed.length > 1000 || !/^https?:\/\/.+/.test(trimmed)) {
        return res.status(400).json({ message: "Image must be a valid http(s) URL" });
      }
    }

    updates[field] = trimmed;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      message: "Provide at least one updatable field: name, phone, bio, image",
    });
  }

  updates.updatedAt = new Date();

  const usersCollection = await getUsersCollection();
  const updatedUser = await usersCollection.findOneAndUpdate(
    { email: req.user.email },
    { $set: updates },
    { returnDocument: "after" },
  );

  if (!updatedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({
    message: "Profile updated successfully",
    user: formatUser(updatedUser),
  });
});

export const getAllUsers = asyncHandler(async (_req, res) => {
  const usersCollection = await getUsersCollection();
  const users = await usersCollection.find({}).sort({ createdAt: -1 }).toArray();

  res.status(200).json({
    users: users.map(formatUser),
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const targetId = parseObjectId(req.params.id);
  if (!targetId) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  const { role } = req.body || {};
  if (typeof role !== "string" || !ALLOWED_ROLES.has(role)) {
    return res.status(400).json({
      message: "Role must be one of: student, tutor, admin",
    });
  }

  const usersCollection = await getUsersCollection();
  const targetUser = await usersCollection.findOne({ _id: targetId });

  if (!targetUser) {
    return res.status(404).json({ message: "User not found" });
  }

  const isSelf =
    targetUser._id.toString() === req.user.id ||
    targetUser.email === req.user.email;

  if (isSelf && role !== "admin") {
    return res.status(400).json({ message: "Admin cannot demote self" });
  }

  const updatedUser = await usersCollection.findOneAndUpdate(
    { _id: targetId },
    { $set: { role, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  res.status(200).json({
    message: "User role updated successfully",
    user: formatUser(updatedUser),
  });
});

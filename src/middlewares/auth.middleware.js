import jwt from "jsonwebtoken";
import { getUsersCollection } from "../config/db.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: missing Bearer token" });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: "Unauthorized: empty Bearer token" });
  }

  if (!env.jwtSecret) {
    return next(new Error("JWT_SECRET is not configured"));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Unauthorized: invalid or expired token" });
  }
};

const createRoleMiddleware = (...allowedRoles) =>
  asyncHandler(async (req, res, next) => {
    if (!req.user?.email) {
      return res.status(401).json({ message: "Unauthorized: authentication required" });
    }

    const usersCollection = await getUsersCollection();
    const dbUser = await usersCollection.findOne(
      { email: req.user.email },
      { projection: { role: 1, plan: 1, email: 1, name: 1 } },
    );

    if (!dbUser) {
      return res.status(401).json({ message: "Unauthorized: user not found" });
    }

    const dbRole = dbUser.role || "student";
    if (!allowedRoles.includes(dbRole)) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions" });
    }

    req.user = {
      ...req.user,
      id: dbUser._id?.toString() || req.user.id,
      name: dbUser.name || "",
      role: dbRole,
      plan: dbUser.plan || "free",
    };

    return next();
  });

export const verifyStudent = createRoleMiddleware("student");
export const verifyTutor = createRoleMiddleware("tutor");
export const verifyAdmin = createRoleMiddleware("admin");
export const verifyStudentOrTutor = createRoleMiddleware("student", "tutor");

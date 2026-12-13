import jwt from "jsonwebtoken";
import { fromNodeHeaders } from "better-auth/node";
import { getAuth } from "../config/auth.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getJwtToken = asyncHandler(async (req, res) => {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user) {
    return res.status(401).json({ message: "Unauthorized: valid session required" });
  }

  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const payload = {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role || "student",
  };

  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });

  res.status(200).json({ token });
});

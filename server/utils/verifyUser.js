import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import { errorHandler } from "./error.js";

export const verifyUser = async (req, res, next) => {
  const token = req.cookies?.access_token;
  if (!token) return next(errorHandler(401, "Please sign in to continue."));
  if (!process.env.JWT_SECRET) return next(errorHandler(500, "Authentication is not configured."));

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(errorHandler(401, "Your session is invalid or has expired. Please sign in again."));
  }

  if (!payload?.id || !mongoose.isValidObjectId(payload.id)) {
    return next(errorHandler(401, "Invalid authentication token."));
  }

  try {
    // Read the current role from MongoDB so deleted users and revoked admin roles
    // cannot keep using stale JWT claims until token expiry.
    const user = await User.findById(payload.id).select("_id isAdmin").lean();
    if (!user) return next(errorHandler(401, "This account no longer exists."));
    req.user = { id: String(user._id), isAdmin: Boolean(user.isAdmin) };
    return next();
  } catch (error) {
    return next(error);
  }
};

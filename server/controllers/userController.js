import { errorHandler } from "../utils/error.js";
import bcryptjs from "bcryptjs";
import User from "../models/user.model.js";
import Bookmark from "../models/bookmark.model.js";
import ReadingList from "../models/readingList.model.js";
import Comment from "../models/commentModel.js";

export const test = (req, res) => res.status(200).json({ message: "API is working" });

export const updateUser = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.userId) return next(errorHandler(403, "You can only update your own account."));
    const user = await User.findById(req.params.userId);
    if (!user) return next(errorHandler(404, "User not found."));

    const { username, email, profilePicture, password } = req.body;
    if (username !== undefined) {
      const normalized = String(username).trim().toLowerCase();
      if (!/^[a-z0-9]{7,20}$/.test(normalized)) return next(errorHandler(400, "Username must be 7–20 lowercase letters or numbers."));
      user.username = normalized;
    }
    if (email !== undefined && String(email).trim().toLowerCase() !== user.email) {
      return next(errorHandler(400, "Email changes are not supported without an email verification flow."));
    }
    if (profilePicture !== undefined) {
      if (typeof profilePicture !== "string" || profilePicture.length > 2048 || (profilePicture && !/^https:\/\//i.test(profilePicture))) {
        return next(errorHandler(400, "Profile image must be a valid HTTPS URL."));
      }
      user.profilePicture = profilePicture;
    }
    if (password) {
      if (String(password).length < 8 || String(password).length > 128) return next(errorHandler(400, "Password must be between 8 and 128 characters."));
      user.password = await bcryptjs.hash(password, 12);
    }
    await user.save();
    const { password: _password, ...safeUser } = user.toObject();
    res.status(200).json({ message: "User updated successfully", validUser: safeUser });
  } catch (error) {
    if (error.code === 11000) return next(errorHandler(409, "Email or username is already in use."));
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    if (!req.user.isAdmin && req.user.id !== targetId) return next(errorHandler(403, "You are not allowed to delete this account."));
    if (req.user.isAdmin && req.user.id === targetId) return next(errorHandler(400, "Use the account settings to manage your own account."));
    const target = await User.findById(targetId);
    if (!target) return next(errorHandler(404, "User not found."));
    if (target.isAdmin) return next(errorHandler(403, "Administrator accounts cannot be deleted through this endpoint."));
    await Promise.all([
      Bookmark.deleteMany({ userId: target._id }),
      ReadingList.deleteMany({ userId: target._id }),
      Comment.deleteMany({ userId: String(target._id) }),
    ]);
    await target.deleteOne();
    const response = res.status(200);
    if (req.user.id === targetId) {
      response.clearCookie("access_token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
    }
    response.json({ message: "User has been deleted." });
  } catch (error) { next(error); }
};

export const signout = (req, res) => {
  res.clearCookie("access_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  }).status(200).json({ message: "Signed out successfully." });
};

export const getUsers = async (req, res, next) => {
  try {
    if (!req.user.isAdmin) return next(errorHandler(403, "Administrator access is required."));
    const startIndex = Math.max(0, Number.parseInt(req.query.startIndex, 10) || 0);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));
    const sortDirection = req.query.order === "asc" ? 1 : -1;
    const [users, totalUsers, oneMonthAgoUsers] = await Promise.all([
      User.find().select("-password").sort({ createdAt: sortDirection }).skip(startIndex).limit(limit).lean(),
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }),
    ]);
    res.status(200).json({ users, totalUsers, oneMonthAgoUsers });
  } catch (error) { next(error); }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select("username profilePicture createdAt").lean();
    if (!user) return next(errorHandler(404, "User not found."));
    res.status(200).json({ users: user });
  } catch (error) { next(error); }
};

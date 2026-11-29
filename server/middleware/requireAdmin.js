import { errorHandler } from "../utils/error.js";

export const requireAdmin = (req, res, next) => {
  if (!req.user?.isAdmin) return next(errorHandler(403, "Administrator access is required."));
  next();
};

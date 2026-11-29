import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDb from "./database/db.js";
import userRoutes from "./routes/userRoute.js";
import authRoutes from "./routes/authRoute.js";
import postRoutes from "./routes/postRoute.js";
import commentRoutes from "./routes/commentRoute.js";
import bookmarkRoutes from "./routes/bookmarkRoute.js";
import { initializeRedis, closeRedis } from "./services/redisCache.js";
import { startPublishingWorker, stopPublishingWorker } from "./services/postPublishing.js";

const app = express();
app.disable("x-powered-by");
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error("Origin is not allowed by CORS.");
    error.statusCode = 403;
    return callback(error);
  },
  credentials: true,
}));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "degraded", database: connected ? "connected" : "disconnected" });
});
app.use("/api/user", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/post", postRoutes);
app.use("/api/comment", commentRoutes);
app.use("/api/bookmarks", bookmarkRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found." }));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.name === "MulterError") {
    const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ success: false, message: status === 413 ? "Image size must be 2MB or smaller." : err.message });
  }
  if (err.message?.startsWith("Only JPEG, PNG, WebP and GIF")) return res.status(400).json({ success: false, message: err.message });
  if (err.name === "ValidationError") return res.status(400).json({ success: false, message: err.message });
  if (err.name === "CastError") return res.status(400).json({ success: false, message: "Invalid resource ID." });
  if (err.code === 11000) return res.status(409).json({ success: false, message: "A record with that value already exists." });
  if (err.type === "entity.parse.failed") return res.status(400).json({ success: false, message: "Invalid JSON request body." });
  if (err.http_code === 401 || err.http_code === 403) {
    return res.status(502).json({ success: false, message: "Cloudinary rejected the upload. Check the server-side Cloudinary credentials and upload permissions." });
  }
  console.error("Request failed:", err);
  const status = Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
  const message = status >= 500 && process.env.NODE_ENV === "production" ? "Internal server error." : (err.message || "Internal server error.");
  return res.status(status).json({ success: false, statusCode: status, message });
});

const start = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }
  await connectDb();
  await initializeRedis();
  startPublishingWorker();
  const port = Number(process.env.PORT) || 5000;
  const server = app.listen(port, () => console.info(`API server listening on port ${port}.`));
  const shutdown = async (signal) => {
    console.info(`${signal} received. Shutting down gracefully.`);
    stopPublishingWorker();
    server.close(async () => {
      await closeRedis();
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
};

if (process.env.NODE_ENV !== "test") {
  start().catch((error) => {
    console.error("Server startup failed:", error);
    process.exit(1);
  });
}

export default app;

import express from "express";
import { verifyUser } from "../utils/verifyUser.js";
import {
  createPost, getPosts, deletePost, updatePost, getAdminPosts,
  recordPostView, getPostAnalytics,
} from "../controllers/postController.js";
import upload, { validateImageSignature } from "../middleware/uploadImage.js";
import { createRateLimit } from "../middleware/rateLimit.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = express.Router();
router.get("/getposts", getPosts);
router.post("/view/:postId", createRateLimit({ max: 120, windowMs: 60_000 }), recordPostView);
router.get("/admin", verifyUser, requireAdmin, getAdminPosts);
router.get("/analytics", verifyUser, requireAdmin, getPostAnalytics);
router.post("/create", verifyUser, requireAdmin, upload.single("image"), validateImageSignature, createPost);
router.delete("/deletepost/:postId/:userId", verifyUser, requireAdmin, deletePost);
router.put("/updatepost/:postId/:userId", verifyUser, requireAdmin, upload.single("image"), validateImageSignature, updatePost);
export default router;

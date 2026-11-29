import crypto from "node:crypto";
import { errorHandler } from "../utils/error.js";
import Post from "../models/post.model.js";
import Bookmark from "../models/bookmark.model.js";
import ReadingList from "../models/readingList.model.js";
import PostView from "../models/postView.model.js";
import Comment from "../models/commentModel.js";
import cloudinary from "../config/cloudinary.js";
import { uploadImageToCloudinary } from "../utils/cloudinaryUpload.js";
import { deleteCachePattern, getCached, setCached } from "../services/redisCache.js";

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cleanText = (value = "") => String(value).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();
const makeSlug = (value = "") => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 150) || "story";
const validStatuses = new Set(["draft", "scheduled", "published"]);
const queryString = (value) => typeof value === "string" ? value : "";

const validatePostPayload = ({ title, content, status, scheduledAt }) => {
  if (typeof title !== "string" || !title.trim() || title.trim().length > 180) {
    return "Title is required and must be 180 characters or fewer.";
  }
  if (typeof content !== "string" || !cleanText(content)) return "Story content is required.";
  if (content.length > 500_000) return "Story content is too large.";
  if (status && !validStatuses.has(status)) return "Invalid publishing status.";
  if (status === "scheduled") {
    const date = new Date(scheduledAt);
    if (!scheduledAt || Number.isNaN(date.getTime()) || date <= new Date()) {
      return "Choose a valid future publishing date and time.";
    }
  }
  return null;
};

const applyPublishingState = (post, status, scheduledAt) => {
  const wasPublished = post.status === "published";
  const nextStatus = status || "published";
  post.status = nextStatus;
  if (nextStatus === "scheduled") {
    post.scheduledAt = new Date(scheduledAt);
    post.publishedAt = null;
  } else if (nextStatus === "draft") {
    post.scheduledAt = null;
    post.publishedAt = null;
  } else {
    post.scheduledAt = null;
    if (!wasPublished || !post.publishedAt) post.publishedAt = new Date();
  }
};

const ensureAdmin = (req, next) => {
  if (!req.user?.isAdmin) {
    next(errorHandler(403, "Administrator access is required."));
    return false;
  }
  return true;
};

export const createPost = async (req, res, next) => {
  let uploaded = null;
  try {
    if (!ensureAdmin(req, next)) return;
    const { title, content, category, status = "published", scheduledAt } = req.body;
    const validationError = validatePostPayload({ title, content, status, scheduledAt });
    if (validationError) return next(errorHandler(400, validationError));

    let slug = makeSlug(title);
    let suffix = 1;
    while (await Post.exists({ slug })) {
      suffix += 1;
      slug = `${makeSlug(title)}-${suffix}`;
    }

    const post = new Post({
      userId: req.user.id,
      title: title.trim(),
      content,
      category: (typeof category === "string" && category.trim() ? category : "uncategorized").trim().toLowerCase().slice(0, 80),
      slug,
      status,
      publishedAt: status === "published" ? new Date() : null,
      scheduledAt: status === "scheduled" ? new Date(scheduledAt) : null,
    });

    if (req.file) {
      uploaded = await uploadImageToCloudinary(req.file);
      post.image = uploaded.secure_url;
      post.imagePublicId = uploaded.public_id;
    }

    const savedPost = await post.save();
    await Promise.all([deleteCachePattern("mern-blog:posts:*"), deleteCachePattern("mern-blog:analytics:*")]);
    return res.status(201).json({ message: "Post created successfully", post: savedPost });
  } catch (error) {
    if (uploaded?.public_id) {
      try { await cloudinary.uploader.destroy(uploaded.public_id); } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      }
    }
    next(error);
  }
};

export const getPosts = async (req, res, next) => {
  try {
    const startIndex = Math.max(0, Number.parseInt(req.query.startIndex, 10) || 0);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));
    const sortDirection = req.query.order === "asc" ? 1 : -1;
    const filters = { status: "published" };

    const userId = queryString(req.query.userId);
    const category = queryString(req.query.category);
    const slug = queryString(req.query.slug);
    const postId = queryString(req.query.postId);
    const requestedSearch = queryString(req.query.searchTerm);
    if (userId) filters.userId = userId;
    if (category) filters.category = category.toLowerCase().slice(0, 80);
    if (slug) filters.slug = slug.slice(0, 180);
    if (postId) filters._id = postId;
    if (requestedSearch) {
      const searchTerm = requestedSearch.trim().slice(0, 100);
      if (searchTerm) {
        const regex = new RegExp(escapeRegex(searchTerm), "i");
        filters.$or = [{ title: regex }, { content: regex }];
      }
    }

    const cacheKey = `mern-blog:posts:${JSON.stringify({
      userId: userId || null,
      category: category ? category.toLowerCase().slice(0, 80) : null,
      slug: slug || null,
      postId: postId || null,
      searchTerm: requestedSearch ? requestedSearch.trim().slice(0, 100) : null,
      startIndex, limit, sortDirection,
    })}`;
    const cached = await getCached(cacheKey);
    if (cached) return res.status(200).json(cached);

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const [posts, totalPosts, lastMonthPost] = await Promise.all([
      Post.find(filters).sort({ publishedAt: sortDirection, _id: sortDirection }).skip(startIndex).limit(limit).lean(),
      Post.countDocuments(filters),
      Post.countDocuments({ ...filters, publishedAt: { $gte: oneMonthAgo } }),
    ]);

    const response = { posts, totalPosts, lastMonthPost, page: Math.floor(startIndex / limit) + 1, limit };
    await setCached(cacheKey, response, 60);
    return res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getAdminPosts = async (req, res, next) => {
  try {
    if (!ensureAdmin(req, next)) return;
    const startIndex = Math.max(0, Number.parseInt(req.query.startIndex, 10) || 0);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const status = req.query.status;
    const filters = {};
    if (status && !validStatuses.has(status)) return next(errorHandler(400, "Invalid post status filter."));
    if (status) filters.status = status;
    const postId = queryString(req.query.postId);
    if (postId) filters._id = postId;
    const [posts, totalPosts] = await Promise.all([
      Post.find(filters).sort({ updatedAt: -1 }).skip(startIndex).limit(limit).lean(),
      Post.countDocuments(filters),
    ]);
    res.status(200).json({ posts, totalPosts, limit, startIndex });
  } catch (error) { next(error); }
};

export const updatePost = async (req, res, next) => {
  let uploaded = null;
  try {
    const { postId, userId } = req.params;
    if (!req.user?.isAdmin || req.user.id !== userId) return next(errorHandler(403, "You are not allowed to update this post."));
    const post = await Post.findById(postId);
    if (!post) return next(errorHandler(404, "Post not found."));

    const { title, content, category, status, scheduledAt } = req.body;
    const validationError = validatePostPayload({
      title,
      content,
      status: status || post.status,
      scheduledAt: status === "scheduled" || (!status && post.status === "scheduled") ? (scheduledAt || post.scheduledAt) : scheduledAt,
    });
    if (validationError) return next(errorHandler(400, validationError));

    post.title = title.trim();
    post.content = content;
    post.category = (typeof category === "string" && category.trim() ? category : "uncategorized").trim().toLowerCase().slice(0, 80);
    const nextStatus = status || post.status;
    if (nextStatus === "scheduled" && !scheduledAt && !post.scheduledAt) {
      return next(errorHandler(400, "Choose a future publishing date and time."));
    }
    if (status) applyPublishingState(post, status, scheduledAt || post.scheduledAt);

    const previousPublicId = post.imagePublicId;
    if (req.file) {
      uploaded = await uploadImageToCloudinary(req.file);
      post.image = uploaded.secure_url;
      post.imagePublicId = uploaded.public_id;
    }

    const updatedPost = await post.save();
    if (uploaded && previousPublicId && previousPublicId !== uploaded.public_id) {
      try { await cloudinary.uploader.destroy(previousPublicId); } catch (error) {
        console.warn("Old Cloudinary image cleanup failed:", error.message);
      }
    }
    await Promise.all([deleteCachePattern("mern-blog:posts:*"), deleteCachePattern("mern-blog:analytics:*")]);
    res.status(200).json({ message: "Post updated successfully", post: updatedPost });
  } catch (error) {
    if (uploaded?.public_id) {
      try { await cloudinary.uploader.destroy(uploaded.public_id); } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      }
    }
    next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const { userId, postId } = req.params;
    if (!req.user?.isAdmin || req.user.id !== userId) return next(errorHandler(403, "You are not allowed to delete this post."));
    const post = await Post.findById(postId);
    if (!post) return next(errorHandler(404, "Post not found."));
    await Promise.all([
      Bookmark.deleteMany({ postId: post._id }),
      ReadingList.updateMany({}, { $pull: { posts: post._id } }),
      PostView.deleteMany({ postId: post._id }),
      Comment.deleteMany({ postId: String(post._id) }),
    ]);
    await post.deleteOne();
    if (post.imagePublicId) {
      try { await cloudinary.uploader.destroy(post.imagePublicId); } catch (error) {
        console.warn("Cloudinary image cleanup failed:", error.message);
      }
    }
    await Promise.all([deleteCachePattern("mern-blog:posts:*"), deleteCachePattern("mern-blog:analytics:*")]);
    res.status(200).json({ message: "Post has been deleted." });
  } catch (error) { next(error); }
};

export const recordPostView = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.postId, status: "published" }).select("_id");
    if (!post) return next(errorHandler(404, "Post not found."));
    const dayKey = new Date().toISOString().slice(0, 10);
    const suppliedVisitorId = String(req.get("x-visitor-id") || "").slice(0, 80);
    const visitorKey = crypto.createHash("sha256")
      .update(suppliedVisitorId ? `visitor:${suppliedVisitorId}` : `${req.ip || "unknown"}|${req.get("user-agent") || "unknown"}`)
      .digest("hex");
    try {
      await PostView.create({ postId: post._id, visitorKey, dayKey });
      await Post.updateOne({ _id: post._id }, { $inc: { viewCount: 1 } });
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
    res.status(200).json({ message: "View recorded." });
  } catch (error) { next(error); }
};

export const getPostAnalytics = async (req, res, next) => {
  try {
    if (!ensureAdmin(req, next)) return;
    const cached = await getCached("mern-blog:analytics:overview");
    if (cached) return res.status(200).json(cached);
    const since = new Date();
    since.setDate(since.getDate() - 30);
    const [postStats, topPosts, categoryStats, monthlyViews] = await Promise.all([
      Post.aggregate([
        { $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          publishedPosts: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } },
          draftPosts: { $sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] } },
          scheduledPosts: { $sum: { $cond: [{ $eq: ["$status", "scheduled"] }, 1, 0] } },
          totalViews: { $sum: "$viewCount" },
        } },
      ]),
      Post.find({ status: "published" }).sort({ viewCount: -1 }).limit(5).select("title slug category viewCount publishedAt").lean(),
      Post.aggregate([
        { $match: { status: "published" } },
        { $group: { _id: "$category", posts: { $sum: 1 }, views: { $sum: "$viewCount" } } },
        { $sort: { views: -1 } },
      ]),
      PostView.aggregate([
        { $match: { viewedAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$viewedAt" } }, views: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);
    const response = {
      overview: postStats[0] || { totalPosts: 0, publishedPosts: 0, draftPosts: 0, scheduledPosts: 0, totalViews: 0 },
      topPosts,
      categories: categoryStats,
      viewsLast30Days: monthlyViews,
    };
    await setCached("mern-blog:analytics:overview", response, 60);
    res.status(200).json(response);
  } catch (error) { next(error); }
};

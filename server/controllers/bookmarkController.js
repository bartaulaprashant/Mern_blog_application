import mongoose from "mongoose";
import Bookmark from "../models/bookmark.model.js";
import ReadingList from "../models/readingList.model.js";
import Post from "../models/post.model.js";
import { errorHandler } from "../utils/error.js";

export const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate({ path: "postId", match: { status: "published" }, select: "title slug category image content publishedAt viewCount" })
      .lean();
    res.status(200).json({ bookmarks: bookmarks.filter((item) => item.postId) });
  } catch (error) { next(error); }
};

export const getBookmarkStatus = async (req, res, next) => {
  try {
    const isBookmarked = await Bookmark.exists({ userId: req.user.id, postId: req.params.postId });
    res.status(200).json({ isBookmarked: Boolean(isBookmarked) });
  } catch (error) { next(error); }
};

export const addBookmark = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.postId)) return next(errorHandler(400, "Invalid post ID."));
    const post = await Post.findOne({ _id: req.params.postId, status: "published" }).select("_id");
    if (!post) return next(errorHandler(404, "Published post not found."));
    await Bookmark.updateOne(
      { userId: req.user.id, postId: post._id },
      { $setOnInsert: { userId: req.user.id, postId: post._id } },
      { upsert: true },
    );
    res.status(200).json({ message: "Story saved to bookmarks." });
  } catch (error) {
    if (error.code === 11000) return res.status(200).json({ message: "Story is already bookmarked." });
    next(error);
  }
};

export const removeBookmark = async (req, res, next) => {
  try {
    await Bookmark.deleteOne({ userId: req.user.id, postId: req.params.postId });
    res.status(200).json({ message: "Bookmark removed." });
  } catch (error) { next(error); }
};

export const getReadingLists = async (req, res, next) => {
  try {
    const lists = await ReadingList.find({ userId: req.user.id }).sort({ updatedAt: -1 })
      .populate({ path: "posts", match: { status: "published" }, select: "title slug category image content publishedAt" })
      .lean();
    res.status(200).json({ lists });
  } catch (error) { next(error); }
};

export const createReadingList = async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    if (!name || name.length > 60 || description.length > 240) return next(errorHandler(400, "List name is required (maximum 60 characters); description must be 240 characters or fewer."));
    const list = await ReadingList.create({ userId: req.user.id, name, description });
    res.status(201).json({ list });
  } catch (error) {
    if (error.code === 11000) return next(errorHandler(409, "You already have a reading list with that name."));
    next(error);
  }
};

export const updateReadingList = async (req, res, next) => {
  try {
    const list = await ReadingList.findOne({ _id: req.params.listId, userId: req.user.id });
    if (!list) return next(errorHandler(404, "Reading list not found."));
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name || name.length > 60) return next(errorHandler(400, "List name must be between 1 and 60 characters."));
      list.name = name;
    }
    if (req.body.description !== undefined) {
      const description = String(req.body.description).trim();
      if (description.length > 240) return next(errorHandler(400, "Description must be 240 characters or fewer."));
      list.description = description;
    }
    await list.save();
    res.status(200).json({ list });
  } catch (error) {
    if (error.code === 11000) return next(errorHandler(409, "A reading list with that name already exists."));
    next(error);
  }
};

export const deleteReadingList = async (req, res, next) => {
  try {
    const result = await ReadingList.deleteOne({ _id: req.params.listId, userId: req.user.id });
    if (!result.deletedCount) return next(errorHandler(404, "Reading list not found."));
    res.status(200).json({ message: "Reading list deleted." });
  } catch (error) { next(error); }
};

export const addPostToReadingList = async (req, res, next) => {
  try {
    const [list, post] = await Promise.all([
      ReadingList.findOne({ _id: req.params.listId, userId: req.user.id }),
      Post.findOne({ _id: req.params.postId, status: "published" }).select("_id"),
    ]);
    if (!list) return next(errorHandler(404, "Reading list not found."));
    if (!post) return next(errorHandler(404, "Published post not found."));
    await ReadingList.updateOne({ _id: list._id, userId: req.user.id }, { $addToSet: { posts: post._id } });
    res.status(200).json({ message: "Story added to reading list." });
  } catch (error) { next(error); }
};

export const removePostFromReadingList = async (req, res, next) => {
  try {
    const result = await ReadingList.updateOne(
      { _id: req.params.listId, userId: req.user.id },
      { $pull: { posts: req.params.postId } },
    );
    if (!result.matchedCount) return next(errorHandler(404, "Reading list not found."));
    res.status(200).json({ message: "Story removed from reading list." });
  } catch (error) { next(error); }
};

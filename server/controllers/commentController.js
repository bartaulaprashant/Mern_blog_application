import Comment from "../models/commentModel.js";
import Post from "../models/post.model.js";
import { errorHandler } from "../utils/error.js";

export const createComment = async (req, res, next) => {
  try {
    const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
    const postId = req.body.postId;
    if (!content || content.length > 200) return next(errorHandler(400, "Comments must be between 1 and 200 characters."));
    const post = await Post.findOne({ _id: postId, status: "published" }).select("_id");
    if (!post) return next(errorHandler(404, "Post not found."));
    const comment = await Comment.create({ content, postId: String(post._id), userId: req.user.id });
    res.status(201).json({ message: "Comment created", comment });
  } catch (error) { next(error); }
};

export const getPostComments = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.postId, status: "published" }).select("_id");
    if (!post) return next(errorHandler(404, "Post not found."));
    const comments = await Comment.find({ postId: String(post._id) }).sort({ createdAt: -1 }).limit(100).lean();
    res.status(200).json({ comments });
  } catch (error) { next(error); }
};

export const likeComment = async (req, res, next) => {
  try {
    const commentId = req.params.commentId;
    const userId = req.user.id;
    let comment = await Comment.findOneAndUpdate(
      { _id: commentId, liked: { $ne: userId } },
      { $addToSet: { liked: userId }, $inc: { numberOfLikes: 1 } },
      { new: true },
    );
    if (!comment) {
      const exists = await Comment.exists({ _id: commentId });
      if (!exists) return next(errorHandler(404, "Comment not found."));
      comment = await Comment.findOneAndUpdate(
        { _id: commentId, liked: userId },
        { $pull: { liked: userId }, $inc: { numberOfLikes: -1 } },
        { new: true },
      );
    }
    if (!comment) comment = await Comment.findById(commentId);
    res.status(200).json({ comment });
  } catch (error) { next(error); }
};

export const editComment = async (req, res, next) => {
  try {
    const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
    if (!content || content.length > 200) return next(errorHandler(400, "Comments must be between 1 and 200 characters."));
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return next(errorHandler(404, "Comment not found."));
    if (comment.userId !== req.user.id && !req.user.isAdmin) return next(errorHandler(403, "You cannot edit this comment."));
    comment.content = content;
    await comment.save();
    res.status(200).json({ editedComment: comment });
  } catch (error) { next(error); }
};

export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return next(errorHandler(404, "Comment not found."));
    if (comment.userId !== req.user.id && !req.user.isAdmin) return next(errorHandler(403, "You cannot delete this comment."));
    await comment.deleteOne();
    res.status(200).json({ message: "Comment has been deleted." });
  } catch (error) { next(error); }
};

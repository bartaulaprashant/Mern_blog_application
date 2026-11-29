import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  content: { type: String, required: true, trim: true, maxlength: 200 },
  postId: { type: String, required: true},
  userId: { type: String, required: true },
  liked: { type: [String], default: [] },
  numberOfLikes: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

commentSchema.index({ postId: 1, createdAt: -1 });
export default mongoose.model("comment", commentSchema);

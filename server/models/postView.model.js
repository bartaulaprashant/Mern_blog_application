import mongoose, { Schema } from "mongoose";

const postViewSchema = new Schema({
  postId: { type: Schema.Types.ObjectId, ref: "post", required: true },
  visitorKey: { type: String, required: true },
  dayKey: { type: String, required: true },
  viewedAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 },
});

postViewSchema.index({ postId: 1, visitorKey: 1, dayKey: 1 }, { unique: true });
export default mongoose.model("postView", postViewSchema);

import mongoose, { Schema } from "mongoose";

const bookmarkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "user", required: true },
    postId: { type: Schema.Types.ObjectId, ref: "post", required: true },
  },
  { timestamps: true },
);

bookmarkSchema.index({ userId: 1, postId: 1 }, { unique: true });
export default mongoose.model("bookmark", bookmarkSchema);

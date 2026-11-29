import mongoose, { Schema } from "mongoose";

const readingListSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "user", required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 240, default: "" },
    posts: [{ type: Schema.Types.ObjectId, ref: "post" }],
  },
  { timestamps: true },
);

readingListSchema.index({ userId: 1, name: 1 }, { unique: true });
export default mongoose.model("readingList", readingListSchema);

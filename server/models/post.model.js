import mongoose, { Schema } from "mongoose";

const postSchema = new Schema(
  {
    userId: { type: String, required: true },
    content: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    image: {
      type: String,
      default:
        "https://plus.unsplash.com/premium_photo-1672363353886-a106864f5cb9?w=400&auto=format&fit=crop&q=60",
    },
    imagePublicId: { type: String, default: null },
    category: { type: String, default: "uncategorized", trim: true, lowercase: true },
    slug: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["draft", "scheduled", "published"],
      default: "published",
    },
    scheduledAt: { type: Date, default: null, index: true },
    publishedAt: { type: Date, default: Date.now, index: true },
    viewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ category: 1, status: 1, publishedAt: -1 });
postSchema.index({ userId: 1, updatedAt: -1 });
postSchema.index({ status: 1, viewCount: -1 });

export default mongoose.model("post", postSchema);

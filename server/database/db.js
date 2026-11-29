import mongoose from "mongoose";

const connectDb = async () => {
  const uri = process.env.MONGO_URL || process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGO_URL (or MONGODB_URI) environment variable.");
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
    maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE) || 10,
  });

  const [Post, User, Comment, Bookmark, ReadingList, PostView] = await Promise.all([
    import("../models/post.model.js").then((module) => module.default),
    import("../models/user.model.js").then((module) => module.default),
    import("../models/commentModel.js").then((module) => module.default),
    import("../models/bookmark.model.js").then((module) => module.default),
    import("../models/readingList.model.js").then((module) => module.default),
    import("../models/postView.model.js").then((module) => module.default),
  ]);

  // Existing records predate publishing states; keep them publicly visible.
  await Post.updateMany({ status: { $exists: false } }, { $set: { status: "published" } });
  await Post.updateMany({ publishedAt: { $exists: false } }, [{ $set: { publishedAt: "$createdAt" } }]);
  await Post.updateMany({ viewCount: { $exists: false } }, { $set: { viewCount: 0 } });

  // Wait for unique, compound and TTL indexes before accepting requests.
  await Promise.all([Post, User, Comment, Bookmark, ReadingList, PostView].map((model) => model.init()));
  console.info("MongoDB connected and model indexes are ready.");
};

export default connectDb;

import Post from "../models/post.model.js";
import { deleteCachePattern } from "./redisCache.js";

let workerTimer;
let isRunning = false;

export const publishDuePosts = async () => {
  if (isRunning) return 0;
  isRunning = true;
  let published = 0;
  try {
    // Each update is atomic. Multiple server instances cannot publish the same post twice.
    while (true) {
      const post = await Post.findOneAndUpdate(
        { status: "scheduled", scheduledAt: { $lte: new Date() } },
        { $set: { status: "published", publishedAt: new Date(), scheduledAt: null } },
        { new: true, sort: { scheduledAt: 1 } },
      );
      if (!post) break;
      published += 1;
    }
    if (published) await Promise.all([deleteCachePattern("mern-blog:posts:*"), deleteCachePattern("mern-blog:analytics:*")]);
  } catch (error) {
    console.error("Scheduled publishing worker failed:", error.message);
  } finally {
    isRunning = false;
  }
  return published;
};

export const startPublishingWorker = () => {
  if (workerTimer) return;
  publishDuePosts();
  workerTimer = setInterval(publishDuePosts, 30_000);
  workerTimer.unref?.();
};

export const stopPublishingWorker = () => {
  if (workerTimer) clearInterval(workerTimer);
  workerTimer = undefined;
};

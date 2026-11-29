let client;
let ready = false;
let initializationAttempted = false;

export const initializeRedis = async () => {
  if (initializationAttempted) return ready;
  initializationAttempted = true;
  if (!process.env.REDIS_URL) {
    console.info("Redis cache disabled: REDIS_URL is not configured.");
    return false;
  }

  try {
    const { createClient } = await import("redis");
    client = createClient({
      url: process.env.REDIS_URL,
      socket: { connectTimeout: 2000, reconnectStrategy: (retries) => retries > 2 ? false : 150 },
    });
    client.on("error", (error) => {
      ready = false;
      console.error("Redis connection error:", error.message);
    });
    client.on("ready", () => { ready = true; });
    client.on("end", () => { ready = false; });
    await client.connect();
    ready = true;
    console.info("Redis cache connected.");
  } catch (error) {
    ready = false;
    console.warn(`Redis cache unavailable; using MongoDB directly. ${error.message}`);
  }
  return ready;
};

export const getCached = async (key) => {
  if (!ready || !client?.isReady) return null;
  try {
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.warn("Redis read failed:", error.message);
    return null;
  }
};

export const setCached = async (key, value, ttlSeconds = 60) => {
  if (!ready || !client?.isReady) return;
  try {
    await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (error) {
    console.warn("Redis write failed:", error.message);
  }
};

export const deleteCachePattern = async (pattern = "mern-blog:posts:*") => {
  if (!ready || !client?.isReady) return;
  try {
    const keys = [];
    for await (const key of client.scanIterator({ MATCH: pattern, COUNT: 100 })) keys.push(key);
    if (keys.length) await client.del(keys);
  } catch (error) {
    console.warn("Redis invalidation failed:", error.message);
  }
};

export const closeRedis = async () => {
  try {
    if (client?.isOpen) await client.quit();
  } catch (error) {
    console.warn("Redis shutdown warning:", error.message);
  } finally {
    ready = false;
  }
};

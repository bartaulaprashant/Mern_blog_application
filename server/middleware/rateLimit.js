const buckets = new Map();

export const createRateLimit = ({ windowMs = 60_000, max = 30, message = "Too many requests. Please try again shortly." } = {}) =>
  (req, res, next) => {
    const now = Date.now();
    const route = req.route?.path || req.path;
    const key = `${req.ip || "unknown"}:${req.baseUrl}${route}`;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > max) {
      res.set("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message });
    }
    // Opportunistic cleanup prevents unbounded growth in this single-process limiter.
    if (buckets.size > 5000) {
      for (const [entry, value] of buckets) if (value.resetAt <= now) buckets.delete(entry);
    }
    next();
  };

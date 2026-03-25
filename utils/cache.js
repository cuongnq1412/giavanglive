const store = {};

export async function getCached(key, ttlSeconds, fn) {
  const now = Date.now();
  if (store[key] && (now - store[key].ts) < ttlSeconds * 1000) return store[key].data;
  const data = await fn();
  store[key] = { data, ts: now };
  return data;
}

// TTL mặc định cho tất cả scrape: 600 giây (10 phút)
export const DEFAULT_TTL = 600;

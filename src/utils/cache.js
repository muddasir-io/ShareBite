// Lightweight in-memory TTL cache for rarely changing data (lists, stores, profiles, settings).

const store = new Map();

export const CACHE_TTL = {
  SHORT: 30 * 1000,   // 30 seconds
  MEDIUM: 60 * 1000,  // 1 minute
  LONG: 5 * 60 * 1000, // 5 minutes
};

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

export function setCached(key, value, ttlMs = CACHE_TTL.MEDIUM) {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
  return value;
}

export function invalidateCache(key) {
  store.delete(key);
}

export function invalidateCachePrefix(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function clearAllCache() {
  store.clear();
}

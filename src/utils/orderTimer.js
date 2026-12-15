export const PICKUP_WINDOW_MS = 45 * 60 * 1000;

export function getOrderCountdown(createdAt, nowMs = Date.now()) {
  if (!createdAt) {
    return { remainingMs: 0, expired: false, label: '--:--' };
  }
  const deadline = new Date(createdAt).getTime() + PICKUP_WINDOW_MS;
  const remainingMs = deadline - nowMs;
  if (remainingMs <= 0) {
    return { remainingMs: 0, expired: true, label: '00:00' };
  }
  const totalSec = Math.floor(remainingMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return {
    remainingMs,
    expired: false,
    label: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  };
}

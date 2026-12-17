import { LoginAttempt } from "../models/LoginAttempt.js";
const MAX_FAILURES = 5;
const WINDOW_MS = 10 * 60 * 1000;
// Keep a short pause after repeated failures while allowing a quick retry.
const BLOCK_MS = 60 * 1000;
/** Returns seconds to wait if this client is blocked, otherwise 0. */
export async function loginBlockedFor(key) {
  const doc = await LoginAttempt.findOne({ key }).lean();
  if (doc?.blockedUntil && doc.blockedUntil.getTime() > Date.now()) {
    // Older records lack blockedAt and used a 15-minute duration.
    const blockStartedAt = doc.blockedAt?.getTime() ?? (doc.blockedUntil.getTime() - 15 * 60 * 1000);
    const effectiveBlockedUntil = Math.min(doc.blockedUntil.getTime(), blockStartedAt + BLOCK_MS);
    return Math.max(0, Math.ceil((effectiveBlockedUntil - Date.now()) / 1000));
  }
  return 0;
}
export async function recordLoginFailure(key) {
  const now = Date.now();
  const doc = await LoginAttempt.findOne({ key });
  let count = 1;
  let windowStart = new Date(now);
  if (doc && now - doc.windowStart.getTime() <= WINDOW_MS) {
    count = doc.count + 1;
    windowStart = doc.windowStart;
  }
  const blocked = count >= MAX_FAILURES;
  await LoginAttempt.findOneAndUpdate(
    { key },
    {
      key,
      count,
      windowStart,
      blockedUntil: blocked ? new Date(now + BLOCK_MS) : null,
      blockedAt: blocked ? new Date(now) : null,
      expiresAt: new Date(now + BLOCK_MS + WINDOW_MS),
    },
    { upsert: true },
  );
  return blocked;
}
export async function clearLoginFailures(key) {
  await LoginAttempt.deleteOne({ key });
}

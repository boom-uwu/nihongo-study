import { kana } from './kana.js';
const ids = new Set(kana.map(k => k.id));
export const OWNER_EMAIL = 'cscscs62066206@gmail.com';
export const cacheKey = uid => `nihongo:v1:${uid || 'guest'}`;
export function isAuthorized(user) { return user?.email === OWNER_EMAIL && user.emailVerified === true; }
export function validProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id,p]) => ids.has(id) && p && Number.isSafeInteger(p.attempts) && p.attempts >= 1 && Number.isSafeInteger(p.correct) && p.correct >= 0 && p.correct <= p.attempts && typeof p.lastCorrect === 'boolean' && Number.isFinite(p.lastReviewed) && p.lastReviewed >= 0).map(([id,p]) => [id,{attempts:p.attempts,correct:p.correct,lastCorrect:p.lastCorrect,lastReviewed:p.lastReviewed}]));
}
export function readCache(storage, uid) {
  try { return validProgress(JSON.parse(storage.getItem(cacheKey(uid)) || '{}')); } catch { return {}; }
}
export function writeCache(storage, uid, progress) { storage.setItem(cacheKey(uid), JSON.stringify(progress)); }
export function acceptSnapshot(hasAuthoritativeSnapshot, metadata) {
  return hasAuthoritativeSnapshot || !metadata.fromCache;
}
export function cloudFields(correct, increment, timestamp) {
  return {attempts:increment(1), correct:increment(correct ? 1 : 0), lastCorrect:correct, lastReviewed:timestamp()};
}

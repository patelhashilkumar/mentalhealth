import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const newId = () => randomBytes(6).toString('hex');
export const newSecret = () => randomBytes(18).toString('base64url');
export const scramble = (secret: string) => createHash('sha256').update(secret).digest('hex');

export function matches(secret: string, hash: string) {
  const a = Buffer.from(scramble(secret), 'hex');
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Links look like id.id.secret. Null when the shape is wrong. */
export function splitKey(value: string | null, ids: 1 | 2): string[] | null {
  const parts = value?.split('.') ?? [];
  if (parts.length !== ids + 1) return null;
  if (!parts.slice(0, ids).every(p => /^[0-9a-f]{12}$/.test(p)) || !/^[\w-]{24}$/.test(parts[ids])) return null;
  return parts;
}

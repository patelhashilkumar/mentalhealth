import { env } from 'cloudflare:workers';
import { Problem } from '../lib/circle.ts';

/** Slows down anyone hammering the site. Real use, even with several phones on one connection, stays far below this. */
export async function limit(req: Request, kind: 'any' | 'new') {
  const who = req.headers.get('cf-connecting-ip') ?? 'local';
  const { success } = await (kind === 'new' ? env.NEW_GROUPS : env.REQUESTS).limit({ key: who });
  if (!success) throw new Problem('That\u2019s a lot at once. Wait a minute and try again. If you need someone now, tap Help now.', 429);
}

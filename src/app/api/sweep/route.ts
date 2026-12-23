import { Problem } from '@/lib/circle';
import { respond } from '@/server/http';
import { matches, scramble } from '@/server/keys';
import { sweep } from '@/server/notify';

/** Called every few minutes by a scheduler when online. On your own computer a timer does it. */
export const POST = (req: Request) => respond(async () => {
  const wanted = process.env.MINDWELL_SWEEP_KEY;
  const given = req.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!wanted || !given || !matches(given, scramble(wanted))) throw new Problem('Not allowed.', 401);
  await sweep();
  return { ok: true };
});

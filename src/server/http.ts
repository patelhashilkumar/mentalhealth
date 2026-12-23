import { ZodError } from 'zod';
import { Problem } from '../lib/circle.ts';

/** Runs a route and turns problems into plain answers. Unexpected errors stay on the server. */
export async function respond(work: () => Promise<unknown>): Promise<Response> {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    return Response.json(await work(), { headers });
  } catch (e) {
    if (e instanceof Problem) return Response.json({ error: e.message }, { status: e.status, headers });
    if (e instanceof ZodError || e instanceof SyntaxError) return Response.json({ error: 'Something in that wasn\u2019t filled in correctly.' }, { status: 400, headers });
    console.error(e);
    return Response.json({ error: 'That didn\u2019t work. Try again in a moment.' }, { status: 500, headers });
  }
}

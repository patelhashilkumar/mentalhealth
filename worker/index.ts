import handler from 'vinext/server/fetch-handler';
import { sweep } from '../src/server/notify.ts';

const PRIVATE = /^\/(h|today|helping)\/[^/]+\/?$/;

export default {
  fetch(request, env, ctx) {
    // Every private link opens the same ready-made page, and only the browser
    // reads the private part, so opening one costs almost nothing.
    const url = new URL(request.url);
    const page = PRIVATE.exec(url.pathname)?.[1];
    if (!page) return handler.fetch(request, env, ctx);
    url.pathname = `/${page}`;
    return handler.fetch(new Request(url, request), env, ctx);
  },
  /** Every minute: bring in the next person where nobody has answered, nudge hellos, and delete old days. */
  async scheduled(_event, _env, ctx) {
    ctx.waitUntil(sweep());
  },
} satisfies ExportedHandler<Env>;

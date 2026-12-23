import { useEffect, useState } from 'react';

/**
 * The private part of a link like /h/abc. The page itself is the same file for
 * everybody, so only the browser reads it. Null until the page has started.
 */
export function useLastPart(): string | null {
  const [part, setPart] = useState<string | null>(null);
  useEffect(() => setPart(location.pathname.split('/')[2] ?? ''), []);
  return part;
}

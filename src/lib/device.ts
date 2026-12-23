/** What this phone remembers: the owner's key, and the links needed to reach their people. */
export type Mine = { key: string; codes: Record<string, string>; token?: string };

const MINE = 'mindwell.mine';
const HELPING = 'mindwell.helping';

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

/** False when the browser would not save, e.g. in some private windows. */
function write(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const getMine = () => {
  const m = read<Mine>(MINE);
  return m && typeof m.key === 'string' ? { ...m, codes: m.codes ?? {} } : null;
};
export const setMine = (m: Mine | null) => write(MINE, m);

/** Personal links this phone has joined with, so the link sent to everyone can find the right page. */
export const helpingCode = (circle: string) => read<Record<string, string>>(HELPING)?.[circle] ?? null;
export const rememberHelping = (circle: string, code: string) => write(HELPING, { ...read<Record<string, string>>(HELPING), [circle]: code });

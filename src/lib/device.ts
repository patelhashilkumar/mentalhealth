import { isLesson, type LessonId } from './lessons.ts';

/** What this phone remembers: the owner's key, the links that reach their people, and what each is taught. */
export type Mine = { key: string; codes: Record<string, string>; lessons?: Record<string, LessonId>; token?: string };
type Helping = { code: string; lesson?: LessonId };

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

const asMine = (m: Mine | null): Mine | null => (m && typeof m.key === 'string' ? { ...m, codes: m.codes ?? {} } : null);
export const getMine = () => asMine(read<Mine>(MINE));
export const setMine = (m: Mine | null) => write(MINE, m);

/** Personal links this phone has joined with, so links and notifications can find the right page. */
export function getHelping(circle: string): Helping | null {
  const h = read<Record<string, Helping | string>>(HELPING)?.[circle];
  if (!h) return null;
  return typeof h === 'string' ? { code: h } : { code: h.code, lesson: isLesson(h.lesson) ? h.lesson : undefined };
}
export const rememberHelping = (circle: string, h: Helping) => write(HELPING, { ...read<object>(HELPING), [circle]: h });

/** Moving a button to another phone. It travels after the # in a link, which browsers never send to a server. */
export const pack = (m: Mine) => btoa(encodeURIComponent(JSON.stringify({ key: m.key, codes: m.codes, lessons: m.lessons, token: m.token }))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unpack(text: string): Mine | null {
  try {
    return asMine(JSON.parse(decodeURIComponent(atob(text.replace(/-/g, '+').replace(/_/g, '/')))) as Mine);
  } catch {
    return null;
  }
}

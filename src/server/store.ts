import type { Circle } from '../lib/circle.ts';
import { files } from './files.ts';

export type Store = {
  create(c: Circle): Promise<void>;
  read(id: string): Promise<Circle | null>;
  /** Loads, changes and saves as one step. Saves nothing if the change throws. Null when there is no such group. */
  update<T>(id: string, change: (c: Circle) => T): Promise<T | null>;
  erase(id: string): Promise<void>;
  all(): Promise<string[]>;
  /** A value made once and then kept, such as the keys that sign notifications. */
  setting<T>(name: string, make: () => T): Promise<T>;
};

let chosen: Promise<Store> | undefined;

/** Firestore on a hosting service, files on your own computer. */
export function store(): Promise<Store> {
  const online = process.env.K_SERVICE || process.env.VERCEL || process.env.MINDWELL_STORE === 'firestore';
  chosen ??= online ? import('./firestore.ts').then(m => m.firestore) : Promise.resolve(files);
  return chosen;
}

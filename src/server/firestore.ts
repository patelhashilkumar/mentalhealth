import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { prune, type Circle } from '../lib/circle.ts';
import type { Store } from './store.ts';

let db: Firestore | undefined;
function connect(): Firestore {
  if (!db) {
    const app = getApps()[0] ?? initializeApp(process.env.MINDWELL_PROJECT ? { projectId: process.env.MINDWELL_PROJECT } : undefined);
    db = getFirestore(app);
    db.settings({ ignoreUndefinedProperties: true });
  }
  return db;
}

const circle = (id: string) => {
  if (!/^[0-9a-f]{12}$/.test(id)) throw new Error('Bad group id');
  return connect().collection('circles').doc(id);
};

export const firestore: Store = {
  async create(c) {
    await circle(c.id).create(c);
  },
  async read(id) {
    const doc = await circle(id).get();
    return doc.exists ? (doc.data() as Circle) : null;
  },
  update(id, change) {
    const ref = circle(id);
    return connect().runTransaction(async t => {
      const doc = await t.get(ref);
      if (!doc.exists) return null;
      const c = doc.data() as Circle;
      const result = change(c);
      prune(c, Date.now());
      t.set(ref, c);
      return result;
    }, { maxAttempts: 15 });
  },
  async erase(id) {
    await circle(id).delete();
  },
  async all() {
    return (await connect().collection('circles').select().get()).docs.map(d => d.id);
  },
  setting(name, make) {
    const ref = connect().collection('settings').doc(name);
    return connect().runTransaction(async t => {
      const doc = await t.get(ref);
      if (doc.exists) return doc.data()!.value;
      const value = make();
      t.create(ref, { value });
      return value;
    });
  },
};

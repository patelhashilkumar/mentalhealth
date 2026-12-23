'use client';

import { useState, type FormEvent } from 'react';
import { Oops } from '@/components/ui';
import { JOBS, type Job } from '@/lib/jobs';

const OWN = 'own';

/** Picks a job, or writes one. Adding someone new also asks for their name. */
export default function JobForm({ person, current, onSave, onCancel }: {
  person?: string;
  current?: Job;
  onSave: (name: string, job: Job) => Promise<void>;
  onCancel?: () => void;
}) {
  const listed = current && JOBS.some(j => j.title === current.title);
  const [name, setName] = useState(person ?? '');
  const [pick, setPick] = useState(current ? (listed ? current.title : OWN) : '');
  const [own, setOwn] = useState(current && !listed ? current.title : '');
  const [say, setSay] = useState(current && !listed ? current.say : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const who = name.trim() || 'they';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const job = pick === OWN
      ? { title: own.trim(), coming: own.trim(), how: '', say: say.trim() || 'I\u2019m here.', avoid: 'What\u2019s wrong with you?' }
      : JOBS.find(j => j.title === pick);
    if (!name.trim()) return setError('Add their name first.');
    if (!job?.title) return setError(`Choose something for ${name.trim()} to do.`);
    setBusy(true);
    try {
      await onSave(name.trim(), job);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-7">
      {!person && (
        <label className="block text-xl font-bold">Who would you want with you?
          <input className="box mt-3 text-2xl" value={name} onChange={e => setName(e.target.value)} maxLength={30} placeholder="Mum, Dev, my neighbour" autoComplete="off" />
        </label>
      )}
      <fieldset>
        <legend className="mb-3 text-xl font-bold">What could {who} do on a bad day?</legend>
        <div className="flex flex-wrap gap-2.5">
          {[...JOBS.map(j => j.title), OWN].map(t => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="job" value={t} checked={pick === t} onChange={() => setPick(t)} className="peer sr-only" />
              <span className="pill line !min-h-12 !px-5 peer-checked:bg-night peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-offset-4">
                {t === OWN ? 'Something else' : t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {pick === OWN && (
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-bold">Their job
            <input className="box mt-2 font-normal" value={own} onChange={e => setOwn(e.target.value)} maxLength={80} placeholder="Take me for a drive" />
          </label>
          <label className="block font-bold">Something good for them to say
            <input className="box mt-2 font-normal" value={say} onChange={e => setSay(e.target.value)} maxLength={160} placeholder="Optional" />
          </label>
        </div>
      )}
      <Oops text={error} />
      <div className="flex flex-wrap gap-2.5">
        <button className="pill bg-night text-white" disabled={busy}>{person ? 'Save job' : `Add ${name.trim() || 'person'}`}</button>
        {onCancel && <button type="button" className="pill line" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

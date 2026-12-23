'use client';

import { useState } from 'react';
import type { HelperView } from '@/lib/circle';

const LIMITS = [{ n: 1, label: 'Once' }, { n: 2, label: 'Twice' }, { n: 4, label: 'Four times' }, { n: null, label: 'Whenever needed' }];
const hours = Array.from({ length: 24 }, (_, h) => h);
const clock = (h: number) => new Date(2026, 0, 1, h).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** A helper's own limits. Come now goes past all of them, and the page says so. */
export default function Care({ view, act, busy }: { view: HelperView; act: (b: Record<string, unknown>) => Promise<void>; busy: boolean }) {
  const { owner, care } = view;
  const [from, setFrom] = useState(care.quiet?.from ?? 22);
  const [to, setTo] = useState(care.quiet?.to ?? 8);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const resting = Boolean(care.restUntil && care.restUntil > Date.now());
  const save = (x: Partial<{ limit: number | null; quiet: object | null; restDays: number | null }>) =>
    act({ do: 'care', limit: care.limit, quiet: care.quiet, restDays: null, ...x });
  const pick = 'pill line !min-h-12 !px-5 aria-pressed:bg-night aria-pressed:text-white aria-pressed:shadow-none';

  return (
    <section className="max-w-4xl space-y-7 border-t-[3px] border-night pt-7">
      <div>
        <h2 className="text-2xl font-bold">You have limits too</h2>
        <p className="mt-1 max-w-[56ch]">{owner} will see that you&rsquo;re resting, and never why. If {owner} isn&rsquo;t safe, or nobody else can come, you may still be asked.</p>
      </div>
      <fieldset>
        <legend className="mb-3 text-lg font-bold">How often in a month is okay?</legend>
        <div className="flex flex-wrap gap-2.5">{LIMITS.map(l => <button key={l.label} type="button" className={pick} aria-pressed={care.limit === l.n} disabled={busy} onClick={() => save({ limit: l.n })}>{l.label}</button>)}</div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-lg font-bold">Quiet hours</legend>
        <div className="flex flex-wrap items-center gap-2.5">
          {([['From', from, setFrom], ['to', to, setTo]] as const).map(([label, value, set]) => (
            <label key={label} className="flex items-center gap-2.5">{label}
              <select className="box !w-auto !py-3" value={value} onChange={e => set(Number(e.target.value))}>{hours.map(h => <option key={h} value={h}>{clock(h)}</option>)}</select>
            </label>
          ))}
          <button type="button" className="pill line !min-h-12" disabled={busy || from === to} onClick={() => save({ quiet: { from, to, zone } })}>{care.quiet ? 'Update' : 'Set'}</button>
          {care.quiet && <button type="button" className="min-h-12 px-2 font-bold underline decoration-2 underline-offset-4" disabled={busy} onClick={() => save({ quiet: null })}>Turn off</button>}
        </div>
        {care.quiet && <p className="mt-2">On, from {clock(care.quiet.from)} to {clock(care.quiet.to)}.</p>}
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-lg font-bold">Need a break?</legend>
        {resting ? (
          <p>You&rsquo;re resting until {new Date(care.restUntil!).toLocaleDateString([], { day: 'numeric', month: 'long' })}. <button type="button" className="min-h-12 font-bold underline decoration-2 underline-offset-4" disabled={busy} onClick={() => save({})}>I&rsquo;m back</button></p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="pill line !min-h-12" disabled={busy} onClick={() => save({ restDays: 7 })}>Rest for a week</button>
            <button type="button" className="pill line !min-h-12" disabled={busy} onClick={() => save({ restDays: 30 })}>Rest for a month</button>
          </div>
        )}
      </fieldset>
    </section>
  );
}

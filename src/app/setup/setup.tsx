'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Alerts from '@/components/alerts';
import Send from '@/components/send';
import { Bar, HEX, fit, Notice, Oops } from '@/components/ui';
import type { OwnerView } from '@/lib/circle';
import { getMine, pack } from '@/lib/device';
import { LESSONS, LESSON_IDS, isLesson, type LessonId } from '@/lib/lessons';
import { copy, inviteText } from '@/lib/share';
import { useRouter } from 'next/navigation';
import { useCircle } from '@/lib/use-circle';
import { usePoll } from '@/lib/use-poll';
import JobForm from './job-form';

const MOST = 5;

export default function Setup() {
  const c = useCircle();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePoll(c.refresh, 5000, Boolean(c.mine));

  if (c.gone) {
    return (
      <div className="flex min-h-dvh flex-col"><Bar />
        <Notice title="This group is gone">
          <p>It was erased, or this copy of MindWell has been reset.</p>
          <button type="button" className="pill mt-6 bg-white text-night" onClick={c.forget}>Start again</button>
        </Notice>
      </div>
    );
  }
  if (!c.ready || (c.mine && !c.view)) {
    return <div className="flex min-h-dvh flex-col"><Bar /><div className="edge"><Oops text={c.error} /></div></div>;
  }
  if (!c.mine || !c.view) return <NameFirst onSave={c.create} />;

  const { people } = c.view;
  const joined = people.filter(p => p.status === 'in').length;
  const open = adding || people.length === 0;
  return (
    <div className="flex min-h-dvh flex-col">
      <Bar>{joined > 0 && <Link href="/now" className="pill !hidden !min-h-12 bg-gold !px-5 text-night sm:!inline-flex">My button</Link>}</Bar>
      <main className="flex flex-1 flex-col">
        <div className="edge pb-10 pt-6">
          <h1 className="loud text-[clamp(3.6rem,13vw,11rem)]">{people.length ? 'Your people' : 'Who are your people?'}</h1>
          <p className="mt-5 max-w-[48ch] text-xl">
            {!people.length && 'Do this on a day that feels okay. Start with whoever comes to mind first. If you\u2019re under 18, make sure one of them is an adult you trust.'}
            {people.length > 0 && !joined && 'Send each of them their link. Your button works as soon as one person says yes.'}
            {joined > 0 && (joined === people.length ? 'Everyone is in. Your button is ready.' : 'Your button is ready. It asks the people who have said yes.')}
          </p>
          {joined > 0 && <Link href="/now" className="pill mt-6 bg-gold text-night sm:hidden">My button</Link>}
          {c.error && <div className="mt-5"><Oops text={c.error} /></div>}
        </div>

        {people.map(p => <PersonBlock key={p.id} person={p} code={c.mine?.codes[p.id]} lesson={c.mine?.lessons?.[p.id]} teach={c.teach} change={c.change} />)}

        {people.length < MOST && (
          <section className="edge bg-white py-10 text-night">
            {open ? (
              <JobForm
                key={people.length}
                onSave={async (name, job) => { await c.change({ do: 'add', name, job }); setAdding(false); }}
                onCancel={people.length ? () => setAdding(false) : undefined}
              />
            ) : (
              <button type="button" className="pill bg-night text-white" onClick={() => setAdding(true)}>Add another person</button>
            )}
          </section>
        )}
        {joined > 0 && (
          <section className="edge space-y-10 border-b-2 border-white/15 py-12">
            <div>
              <h2 className="text-xl font-bold">Try it before you need it</h2>
              <p className="mt-1 max-w-[52ch]">A practice works like the real thing, and tells everyone that you&rsquo;re okay.</p>
              <button type="button" className="pill mt-4 bg-white text-night" onClick={async () => {
                try {
                  if (!c.view?.press) await c.change({ do: 'press', level: 'heavy', practice: true });
                  router.push('/now');
                } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
              }}>Start a practice</button>
              <div className="mt-3"><Oops text={error} /></div>
            </div>
            <Alerts why="Know when someone says yes" onSave={s => c.change({ do: 'push', subscription: { endpoint: s.endpoint, keys: s.keys } })} />
            <Move />
          </section>
        )}
        <Erase onErase={c.eraseAll} />
      </main>
    </div>
  );
}

function NameFirst({ onSave }: { onSave: (name: string) => Promise<void> }) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Type a name your people will know.');
    setBusy(true);
    try {
      await onSave(name.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  };
  return (
    <div className="flex min-h-dvh flex-col bg-gold text-night">
      <Bar />
      <main className="edge flex flex-1 flex-col justify-center pb-24">
        <form onSubmit={submit} className="space-y-8">
          <h1 className="loud text-[clamp(3.8rem,13vw,12rem)]"><label htmlFor="me">What do your people call you?</label></h1>
          <input id="me" className="box max-w-xl text-3xl font-bold" value={name} onChange={e => setName(e.target.value)} maxLength={30} autoComplete="given-name" />
          <Oops text={error} />
          <button className="pill min-h-16 bg-night px-10 text-xl text-white" disabled={busy}>Next</button>
          <p className="max-w-[48ch]">Only the people you invite will see it. There&rsquo;s no account, so use the phone you&rsquo;ll have with you on a bad day.</p>
        </form>
      </main>
    </div>
  );
}

type Shown = OwnerView['people'][number];
/** The link carries the keys to the whole group, so it is copied, never sent for them. */
function Move() {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <h2 className="text-xl font-bold">Use your button on another phone</h2>
      <p className="mt-1 max-w-[56ch]">Copy this link and open it on the other phone. Anyone who has it can use your button, so don&rsquo;t send it to anybody else. It&rsquo;s also your way back in if you lose this phone.</p>
      <button type="button" className="pill line mt-4" onClick={async () => { const m = getMine(); if (m) setCopied(await copy(`${location.origin}/move#${pack(m)}`)); }}>{copied ? 'Copied' : 'Copy my private link'}</button>
    </div>
  );
}

const STATUS = { invited: 'Not answered yet', in: 'Said yes', declined: 'Can\u2019t do this right now' };

function PersonBlock({ person: p, code, lesson, teach, change }: { person: Shown; code?: string; lesson?: LessonId; teach: (id: string, l: LessonId | null) => void; change: (b: Record<string, unknown>) => Promise<unknown> }) {
  const [mode, setMode] = useState<'idle' | 'invite' | 'job' | 'remove'>(p.status === 'invited' ? 'invite' : 'idle');
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(location.origin), []);
  useEffect(() => { if (p.status !== 'invited') setMode(m => (m === 'invite' ? 'idle' : m)); }, [p.status]);

  const remove = async () => {
    try {
      await change({ do: 'remove', id: p.id });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <section className="edge py-8 text-night" style={{ background: HEX[p.color] }} aria-label={p.name}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 className="loud name max-w-full break-words" style={fit(p.name)}>{p.name}</h2>
        <p className="pb-2 text-xl font-semibold sm:text-right">{p.job.title}<span className="block text-lg font-normal">{p.resting ? 'Resting for now' : STATUS[p.status]}{p.alerts && ', gets notifications'}</span></p>
      </div>
      <div className="mt-6">
        {mode === 'invite' && code && (
          <>
            <label className="mb-6 block max-w-xl text-lg font-bold">What should {p.name} learn about?
              <select className="box mt-2 font-normal" value={lesson ?? ''} onChange={e => teach(p.id, isLesson(e.target.value) ? e.target.value : null)}>
                <option value="">Just the basics, without naming anything</option>
                {LESSON_IDS.map(l => <option key={l} value={l}>{LESSONS[l].name}</option>)}
              </select>
              <span className="mt-2 block text-base font-normal">{lesson ? `The link will show ${p.name} that this is about ${LESSONS[lesson].name}. MindWell doesn\u2019t store it.` : `${p.name} won\u2019t be told what you live with.`}</span>
            </label>
            <p className="mb-3 text-lg font-bold">Send {p.name} their link</p>
            <Send dark text={inviteText(p.name, `${origin}/h/${code}${lesson ? `#${lesson}` : ''}`)} />
          </>
        )}
        {mode === 'invite' && !code && <p>Their link is on the phone you invited them from. To send a new one, remove {p.name} and add them again.</p>}
        {mode === 'job' && (
          <JobForm person={p.name} current={p.job} onCancel={() => setMode('idle')}
            onSave={async (_, job) => { await change({ do: 'job', id: p.id, job }); setMode(p.status === 'invited' ? 'invite' : 'idle'); }} />
        )}
        {mode === 'remove' && (
          <div>
            <p className="mb-3 max-w-[46ch] text-lg font-semibold">Remove {p.name}? Their link stops working. MindWell won&rsquo;t tell them. If you share a chat group, take them out of that too.</p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" className="pill bg-night text-white" onClick={remove}>Remove {p.name}</button>
              <button type="button" className="pill line" onClick={() => setMode('idle')}>Keep</button>
            </div>
          </div>
        )}
        <Oops text={error} />
        {(mode === 'idle' || mode === 'invite') && (
          <div className="mt-4 flex flex-wrap gap-x-6 font-bold">
            {mode === 'idle' && <TextButton onClick={() => setMode('invite')}>Send link{p.status !== 'invited' && ' again'}</TextButton>}
            <TextButton onClick={() => setMode('job')}>Change job</TextButton>
            <TextButton onClick={() => setMode('remove')}>Remove</TextButton>
          </div>
        )}
      </div>
    </section>
  );
}

const TextButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} className="min-h-12 underline decoration-2 underline-offset-4">{children}</button>
);

function Erase({ onErase }: { onErase: () => Promise<void> }) {
  const box = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  return (
    <footer className="edge py-12">
      <p className="max-w-[60ch]">MindWell keeps your names, jobs and answers so your people can see them. Bad days are deleted after 30 days. For a year after one, your people get a nudge now and then to say hello.</p>
      <button type="button" className="mt-3 min-h-12 font-bold underline decoration-2 underline-offset-4" onClick={() => box.current?.showModal()}>Erase everything</button>
      <dialog ref={box} className="w-[min(92vw,34rem)] rounded-3xl bg-white p-7 text-night">
        <h2 className="loud text-6xl">Erase everything?</h2>
        <p className="mb-6 mt-4">Your group is deleted for good, and your people&rsquo;s links stop working. This can&rsquo;t be undone.</p>
        <Oops text={error} />
        <div className="mt-2 flex flex-wrap gap-2.5">
          <button type="button" className="pill bg-night text-white" onClick={() => onErase().catch(e => setError(e.message))}>Erase everything</button>
          <button type="button" className="pill line" onClick={() => box.current?.close()}>Keep it</button>
        </div>
      </dialog>
    </footer>
  );
}

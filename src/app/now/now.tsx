'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Send from '@/components/send';
import { Bar, HEX, fit, Notice, Oops } from '@/components/ui';
import type { Level, OwnerView } from '@/lib/circle';
import { LINES } from '@/lib/lines';
import { pressText } from '@/lib/share';
import { useCircle } from '@/lib/use-circle';
import { usePoll } from '@/lib/use-poll';

const LEVELS: { level: Level; word: string; means: string; color: string }[] = [
  { level: 'heavy', word: 'Heavy', means: 'I could use some company', color: HEX.mint },
  { level: 'bad', word: 'Bad', means: 'I can\u2019t do today alone', color: HEX.gold },
  { level: 'now', word: 'Come now', means: 'I\u2019m not safe by myself', color: HEX.coral },
];

export default function Now() {
  const c = useCircle();
  const [choosing, setChoosing] = useState(false);
  const [done, setDone] = useState<'real' | 'practice' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const press = c.view?.press ?? null;
  usePoll(c.refresh, press ? 2500 : 15_000, Boolean(c.mine));

  const act = async (body: Record<string, unknown>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const made = await c.change(body);
      setChoosing(false);
      return made;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const back = () => {
    setDone(null);
    // Someone may have said they were glad in the meantime.
    void c.refresh();
  };

  const ask = async (level: Level) => {
    const made = await act({ do: press ? 'raise' : 'press', level });
    const token = made && (made.token ?? c.mine?.token);
    // Open the phone's own share screen straight away. The buttons on the wall do the same if this is refused.
    // Notifications can fail, so on Come now the message always goes out as well.
    if (token && (level === 'now' || !made.view.press?.alerted) && navigator.share) navigator.share({ text: pressText(level, `${location.origin}/today/${token}`) }).catch(() => undefined);
  };

  if (c.ready && !c.mine) {
    return <Shell><Notice title="No people yet"><p>Choose at least one person, and your button will be here.</p><Link href="/setup" className="pill mt-6 bg-white text-night">Choose my people</Link></Notice></Shell>;
  }
  if (c.gone) {
    return <Shell><Notice title="This group is gone"><p>It was erased, or this copy of MindWell has been reset.</p><Link href="/setup" className="pill mt-6 bg-white text-night">Set it up again</Link></Notice></Shell>;
  }
  if (!c.view) {
    // Never leave somebody on a bad day looking at an empty screen.
    return <Shell>{c.error && <Notice title="Can’t connect"><Oops text={c.error} /><Lines /></Notice>}</Shell>;
  }
  if (press && !(press.practice && choosing)) return <Wall view={c.view} press={press} token={c.mine?.token} busy={busy} error={error ?? c.error} onWorse={() => ask('now')} onReal={() => setChoosing(true)} onEnd={async () => { const was = press.practice; if (await act({ do: 'end' })) setDone(was ? 'practice' : 'real'); }} />;
  if (!c.view.people.some(p => p.status === 'in')) {
    return <Shell><Notice title="Waiting for a yes"><p>Your button works as soon as one of your people says yes to their invitation.</p><Link href="/setup" className="pill mt-6 bg-white text-night">See my people</Link></Notice></Shell>;
  }
  if (choosing) {
    return (
      <main className="flex h-dvh min-h-[34rem] flex-col" aria-label="How bad is it?">
        <h1 className="sr-only">How bad is it?</h1>
        {LEVELS.map(l => (
          <button key={l.level} type="button" disabled={busy} onClick={() => ask(l.level)} style={{ background: l.color }}
            className="edge flex flex-1 flex-wrap content-center items-baseline gap-x-8 gap-y-1 text-left text-night focus-visible:!rounded-none focus-visible:!outline-offset-[-10px]">
            <span className="loud text-[clamp(4.6rem,min(18vw,24dvh),15rem)]">{l.word}</span>
            <span className="text-xl font-semibold sm:text-2xl">{l.means}</span>
          </button>
        ))}
        <div className="edge flex flex-wrap items-center justify-between gap-3 py-2">
          <button type="button" className="min-h-12 font-bold underline decoration-2 underline-offset-4" onClick={() => setChoosing(false)}>Go back</button>
          <Oops text={error} />
          <Link href="/help" className="flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4">Help now</Link>
        </div>
      </main>
    );
  }
  if (done === 'practice') {
    return <Shell><Notice title="That’s all it is"><p>One press, and they know what to do. On a real day it works just the same.</p><button type="button" className="pill mt-6 bg-gold text-night" onClick={back}>See my button</button></Notice></Shell>;
  }
  if (done) {
    return <Shell><Notice title="You asked. That took something."><p>Your people know you&rsquo;re okay for now. The button is here whenever you need it again.</p>{c.view.often && <p className="mt-4">It&rsquo;s been a hard month, and you&rsquo;re allowed to ask this often. More support might make it lighter: <Link href="/setup" className="font-bold underline underline-offset-4">add another person, or give someone the job of helping you see a doctor</Link>.</p>}<button type="button" className="pill mt-6 bg-gold text-night" onClick={back}>Back to my button</button></Notice></Shell>;
  }

  const { glad } = c.view;
  return (
    <Shell people>
      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-10">
        <h1 className="sr-only">My button</h1>
        <button type="button" onClick={() => setChoosing(true)}
          className="grid aspect-square w-[min(88vw,66dvh)] place-items-center rounded-full bg-gold text-night transition-transform hover:scale-[1.02] focus-visible:!rounded-full active:scale-95">
          <span className="loud text-[min(24vw,18dvh)]">I need<br />my<br />people</span>
        </button>
        {glad && <p className="max-w-[40ch] text-center text-xl"><strong>{glad.name}:</strong> &ldquo;{glad.text}&rdquo;</p>}
      </main>
    </Shell>
  );
}

const Shell = ({ children, people }: { children?: React.ReactNode; people?: boolean }) => (
  <div className="flex min-h-dvh flex-col">
    <Bar>{people && <Link href="/setup" className="py-2 font-bold underline decoration-2 underline-offset-4">My people</Link>}</Bar>
    {children}
  </div>
);

const Lines = () => (
  <p className="mt-5 text-lg">
    {LINES.map(l => <span key={l.country} className="mr-5 inline-block py-1"><a className="font-bold underline underline-offset-4" href={`tel:${l.tel}`}>{l.number}</a> {l.country}</span>)}
  </p>
);

function Wall({ view, press, token, busy, error, onWorse, onReal, onEnd }: {
  view: OwnerView;
  press: NonNullable<OwnerView['press']>;
  token?: string;
  busy: boolean;
  error: string | null;
  onWorse: () => void;
  onReal: () => void;
  onEnd: () => void;
}) {
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(location.origin), []);
  const urgent = press.level === 'now';
  const nobody = press.people.every(p => !p.coming);
  // Told plainly, and early: waiting alone in silence is the worst outcome.
  const tooLong = nobody && press.waited > (urgent ? 3 : 10) * 60_000;

  return (
    <main className="flex min-h-dvh flex-col">
      <h1 className="sr-only">Your people</h1>
      {(urgent || tooLong) && (
        <section className="edge bg-white py-5 text-night" role="alert">
          <p className="text-xl font-bold">{urgent ? 'In danger right now? Call your local emergency number.' : 'Nobody has answered yet. You don\u2019t have to wait alone.'}</p>
          <p className="mt-1">You can talk to a trained person while your people are being asked.</p>
          <Lines />
        </section>
      )}
      {press.practice && <p className="edge bg-white py-4 text-xl font-bold text-night">This is a practice. Your people are told you&rsquo;re okay.</p>}
      {press.level === 'heavy' && !press.practice && nobody && press.people.length > 2 && <p className="edge py-4 text-lg">Two people are asked first. If they can&rsquo;t, the others are asked too.</p>}
      <ul className="flex flex-1 flex-col" aria-live="polite">
        {press.people.map(p => (
          <li key={p.id} className="block-row" data-yes={Boolean(p.coming)} style={{ '--c': HEX[p.color] } as React.CSSProperties}>
            <span className="loud max-w-[60%] break-words" style={fit(p.name)}>{p.name}</span>
            <span className="max-w-[16ch] text-right text-lg font-semibold sm:text-2xl">{p.coming ?? <span className="font-normal">{p.resting ? 'Resting today' : 'No answer yet'}</span>}</span>
          </li>
        ))}
      </ul>
      <section className="edge space-y-5 py-6">
        {token ? (
          <div>
            {press.alerted && <p className="mb-1 text-xl font-bold">Your people are being notified.</p>}
            <p className={press.alerted ? 'mb-3' : 'mb-3 text-xl font-bold'}>{press.alerted ? urgent ? 'Send it yourself too, to be sure.' : 'No answer? You can also send it yourself.' : urgent ? 'Send this to your people now' : nobody ? 'Now send this to your people' : 'Send it again'}</p>
            <Send text={pressText(press.level, `${origin}/today/${token}`, press.practice)} />
          </div>
        ) : <p>To send the link again, open MindWell on the phone you pressed the button on.</p>}
        {view.glad && nobody && <p className="text-xl"><strong>{view.glad.name}, last time:</strong> &ldquo;{view.glad.text}&rdquo;</p>}
        <Oops text={error} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-bold">
          <button type="button" className="min-h-12 underline decoration-2 underline-offset-4" disabled={busy} onClick={onEnd}>{press.practice ? 'End the practice' : <>That&rsquo;s enough, thank you</>}</button>
          {press.practice && <button type="button" className="min-h-12 underline decoration-2 underline-offset-4" disabled={busy} onClick={onReal}>This is real now</button>}
          {!urgent && !press.practice && <button type="button" className="min-h-12 underline decoration-2 underline-offset-4" disabled={busy} onClick={onWorse}>It got worse. Come now</button>}
          <Link href="/help" className="flex min-h-12 items-center underline decoration-2 underline-offset-4">Help now</Link>
        </div>
      </section>
    </main>
  );
}

'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Bar, HEX, Notice, Oops } from '@/components/ui';
import { ApiError, api } from '@/lib/api';
import { GLADS, type HelperView, type When } from '@/lib/circle';
import { rememberHelping } from '@/lib/device';
import { usePoll } from '@/lib/use-poll';

type Do = (body: Record<string, unknown>) => Promise<void>;

/** Everything one of your people sees, from the invitation to "glad you asked". */
export default function Helper({ code, press }: { code?: string; press?: { token: string; person: string } }) {
  const [view, setView] = useState<HelperView | null>(null);
  const [gone, setGone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const token = press?.token;
  const person = press?.person;

  const headers = useCallback((): Record<string, string> => (code ? { 'x-code': code } : { 'x-press': token ?? '', 'x-person': person ?? '' }), [code, token, person]);
  const fail = (e: unknown) => {
    if (e instanceof ApiError && e.status === 404) setGone(true);
    else setError(e instanceof Error ? e.message : String(e));
  };
  usePoll(async () => {
    try {
      setView(await api<HelperView>('/api/helper', headers()));
      setError(null);
    } catch (e) { fail(e); }
  }, 5000, !gone);

  const act: Do = async body => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      setView(await api<HelperView>('/api/helper', headers(), 'POST', body));
    } catch (e) { fail(e); } finally { setBusy(false); }
  };

  const joinedCircle = view?.status === 'in' ? view.circle : null;
  useEffect(() => { if (joinedCircle && code) rememberHelping(joinedCircle, code); }, [joinedCircle, code]);

  if (gone) {
    return (
      <div className="flex min-h-dvh flex-col"><Bar />
        <Notice title={press ? 'This one is over' : 'This link isn’t in use'}>
          <p>{press ? 'The day this link was for has ended. If you’re worried, message them yourself. You don’t need a link for that.' : 'It may have been replaced. Nothing is needed from you.'}</p>
        </Notice>
      </div>
    );
  }
  if (!view) return <div className="min-h-dvh"><Bar /><div className="edge"><Oops text={error} /></div></div>;

  return (
    <div className="flex min-h-dvh flex-col text-night" style={{ background: HEX[view.color] }}>
      <Bar />
      <main className="edge flex flex-1 flex-col justify-center gap-8 pb-20 pt-6" aria-busy={busy}>
        <Body view={view} act={act} busy={busy} />
        <Oops text={error} />
      </main>
    </div>
  );
}

const Big = ({ children }: { children: React.ReactNode }) => <h1 className="loud max-w-[12ch] break-words text-[clamp(3.6rem,min(13vw,17dvh),11rem)]">{children}</h1>;
const Part = ({ title, children }: { title: string; children: React.ReactNode }) => <div><h2 className="font-bold">{title}</h2><div>{children}</div></div>;
const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid max-w-6xl gap-x-14 gap-y-6 text-xl [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">{children}</div>;

function Yes({ onClick, busy, children }: { onClick: () => void; busy: boolean; children: React.ReactNode }) {
  return <button type="button" className="pill min-h-16 bg-night px-9 text-xl text-white" disabled={busy} onClick={onClick}>{children}</button>;
}
function No({ onClick, busy, children }: { onClick: () => void; busy: boolean; children: React.ReactNode }) {
  return <button type="button" className="pill line min-h-16 px-9 text-xl" disabled={busy} onClick={onClick}>{children}</button>;
}

function Body({ view, act, busy }: { view: HelperView; act: Do; busy: boolean }) {
  const { owner, job, status, press, thanked } = view;

  if (status === 'declined') {
    return <><Big>That&rsquo;s okay</Big><p className="max-w-[46ch] text-xl">Thank you for being honest. {owner} will see that now isn&rsquo;t a good time. If that changes, come back here.</p><div><No busy={busy} onClick={() => act({ do: 'join', yes: true })}>I can do it after all</No></div></>;
  }

  if (status === 'invited') {
    return (
      <>
        <Big>{owner} picked you</Big>
        <p className="max-w-[50ch] text-2xl font-semibold">Some days {owner} may need people but not be able to explain. On those days you&rsquo;d get a message with one clear thing to do.</p>
        <Grid>
          <Part title="Your job">{job.title}. {job.how}</Part>
          <Part title="It’s fine to say">&ldquo;{job.say}&rdquo;</Part>
          <Part title="Better not to say">&ldquo;{job.avoid}&rdquo;</Part>
        </Grid>
        <section className="max-w-6xl border-t-[3px] border-night pt-6">
          <h2 className="mb-4 text-2xl font-bold">Before you say yes, three things that help</h2>
          <Grid>
            <Part title="Be there, don’t fix">You don&rsquo;t need answers. Company counts more than advice.</Part>
            <Part title="Leave criticism out">Even kind pushing can feel like blame. Skip &ldquo;you should&rdquo;.</Part>
            <Part title="If you fear for their life">Ask straight out: &ldquo;Are you thinking about suicide?&rdquo; Asking doesn&rsquo;t plant the idea. Stay with them and call for help.</Part>
          </Grid>
        </section>
        <div className="flex flex-wrap gap-3">
          <Yes busy={busy} onClick={() => act({ do: 'join', yes: true })}>Yes, count me in</Yes>
          <No busy={busy} onClick={() => act({ do: 'join', yes: false })}>Not right now</No>
        </div>
        <p className="max-w-[52ch]">You can say &ldquo;I can&rsquo;t today&rdquo; any time, and {owner} won&rsquo;t be told that you did.</p>
      </>
    );
  }

  if (press) return press.level === 'now' ? <Urgent view={view} act={act} busy={busy} /> : <Asked view={view} act={act} busy={busy} />;

  if (thanked) {
    return thanked.glad
      ? <><Big>{owner} will see that</Big><p className="max-w-[46ch] text-xl">It will be there the next time asking feels too hard. Thank you for showing up. Look after yourself today too.</p></>
      : (
        <>
          <Big>{owner} is okay for now</Big>
          <p className="max-w-[46ch] text-2xl font-semibold">People often regret asking for help, because they think they were a burden. One line from you can change that.</p>
          <div className="flex flex-col items-start gap-3">
            {GLADS.map((g, line) => <button key={g} type="button" disabled={busy} onClick={() => act({ do: 'glad', line })} className="pill line min-h-16 !justify-start px-8 text-left text-xl">{g}</button>)}
          </div>
        </>
      );
  }

  return (
    <>
      <Big>You&rsquo;re one of {owner}&rsquo;s people</Big>
      <p className="max-w-[46ch] text-2xl font-semibold">Nothing is needed right now. When {owner} has a bad day, you&rsquo;ll get a message with a link, and your job will be here.</p>
      <Grid><Part title="Your job">{job.title}. {job.how}</Part><Part title="Don’t wait for a bad day">Say hello this week. It doesn&rsquo;t need to be about this.</Part></Grid>
      <div><button type="button" disabled={busy} className="min-h-12 font-bold underline decoration-2 underline-offset-4" onClick={() => act({ do: 'join', yes: false })}>I can&rsquo;t do this any more</button></div>
    </>
  );
}

const WHENS: { when: When; label: string }[] = [{ when: 'now', label: 'Right now' }, { when: 'soon', label: 'Within an hour' }, { when: 'later', label: 'Later today' }];

function Asked({ view: { owner, job, press }, act, busy }: { view: HelperView; act: Do; busy: boolean }) {
  const a = press?.answer;
  if (a && !a.yes) return <CantToday owner={owner} act={act} busy={busy} />;
  if (a) {
    return (
      <>
        <Big>{owner} can see you&rsquo;re coming</Big>
        <Grid><Part title="Your job">{job.title}. {job.how}</Part><Part title="Say">&ldquo;{job.say}&rdquo;</Part><Part title="Not this">&ldquo;{job.avoid}&rdquo;</Part></Grid>
        <fieldset>
          <legend className="mb-3 text-xl font-bold">When?</legend>
          <div className="flex flex-wrap gap-2.5">
            {WHENS.map(w => (
              <button key={w.when} type="button" aria-pressed={a.when === w.when} disabled={busy} onClick={() => act({ do: 'answer', yes: true, when: w.when })}
                className="pill line aria-pressed:bg-night aria-pressed:text-white aria-pressed:shadow-none">{w.label}</button>
            ))}
          </div>
        </fieldset>
        <div><button type="button" disabled={busy} className="min-h-12 font-bold underline decoration-2 underline-offset-4" onClick={() => act({ do: 'answer', yes: false })}>I can&rsquo;t after all</button></div>
      </>
    );
  }
  return (
    <>
      <Big>{owner} is having a {press?.level === 'heavy' ? 'heavy' : 'bad'} day</Big>
      <Grid>
        <Part title="Your job">{job.title}. {job.how}</Part>
        <Part title="Say this">&ldquo;{job.say}&rdquo;</Part>
        <Part title="Not this">&ldquo;{job.avoid}&rdquo;</Part>
      </Grid>
      <div className="flex flex-wrap gap-3">
        <Yes busy={busy} onClick={() => act({ do: 'answer', yes: true })}>I&rsquo;ve got it</Yes>
        <No busy={busy} onClick={() => act({ do: 'answer', yes: false })}>I can&rsquo;t today</No>
      </div>
    </>
  );
}

function CantToday({ owner, act, busy }: { owner: string; act: Do; busy: boolean }) {
  return <><Big>That&rsquo;s okay</Big><p className="max-w-[46ch] text-xl">{owner} won&rsquo;t be told you said no. If you get a minute later, even one kind message helps.</p><div><No busy={busy} onClick={() => act({ do: 'answer', yes: true })}>I can do it after all</No></div></>;
}

function Urgent({ view: { owner, press }, act, busy }: { view: HelperView; act: Do; busy: boolean }) {
  const a = press?.answer;
  const sure = a?.yes ? a.how ?? 'going' : null;
  if (a && !a.yes) return <><CantTodayUrgent owner={owner} /><div><No busy={busy} onClick={() => act({ do: 'answer', yes: true, how: 'calling' })}>I can call after all</No></div></>;
  return (
    <>
      <Big>{sure ? `${owner} knows you’re ${sure === 'calling' ? 'calling' : 'coming'}` : `${owner} needs you now`}</Big>
      <p className="max-w-[44ch] text-2xl font-bold">{owner} says they aren&rsquo;t safe alone. If you think their life is in danger, or you can&rsquo;t reach them, call your local emergency number.</p>
      {!sure && (
        <div className="flex flex-wrap gap-3">
          <Yes busy={busy} onClick={() => act({ do: 'answer', yes: true, how: 'going' })}>I&rsquo;m going there</Yes>
          <Yes busy={busy} onClick={() => act({ do: 'answer', yes: true, how: 'calling' })}>I&rsquo;m calling now</Yes>
          <No busy={busy} onClick={() => act({ do: 'answer', yes: false })}>I can&rsquo;t</No>
        </div>
      )}
      <Grid>
        <Part title="Ask straight out">&ldquo;Are you thinking about suicide?&rdquo; Asking doesn&rsquo;t make it more likely.</Part>
        <Part title="Stay and listen">On the phone or in the room. Don&rsquo;t argue with how they feel.</Part>
        <Part title="Make it safer">Ask if there is anything near them they could use to hurt themselves, and move it away.</Part>
        <Part title="Bring in help"><Link href="/help" className="font-bold underline underline-offset-4">Call a crisis line together</Link>. You don&rsquo;t have to handle this on your own.</Part>
        <Part title="Check tomorrow">And the day after. Staying in touch protects people.</Part>
      </Grid>
    </>
  );
}

const CantTodayUrgent = ({ owner }: { owner: string }) => (
  <><Big>Then pass it on</Big><p className="max-w-[46ch] text-2xl font-semibold">Call someone who can reach {owner}, or your local emergency number. Please don&rsquo;t assume that somebody else has.</p></>
);

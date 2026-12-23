'use client';

import { useEffect, useState } from 'react';
import Helper from '@/components/helper';
import { Bar, HEX, fit, Notice, Oops } from '@/components/ui';
import { ApiError, api } from '@/lib/api';
import type { Color } from '@/lib/circle';
import { getHelping } from '@/lib/device';
import { useLastPart } from '@/lib/use-last-part';

type Choice = { choose: { id: string; name: string; color: Color }[]; owner: string; circle: string };

/** The one link sent to everybody. Phones that joined earlier go straight to their own page. */
export default function Today() {
  const token = useLastPart();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [me, setMe] = useState<string | null>(null);
  const [error, setError] = useState<{ text: string; gone: boolean } | null>(null);
  const [tries, setTries] = useState(0);

  const pick = (id: string) => {
    setMe(id);
    try { sessionStorage.setItem(`mindwell.today.${token}`, id); } catch { /* they can tap their name again */ }
  };

  useEffect(() => {
    if (token === null) return;
    const code = getHelping(token.split('.')[0])?.code;
    if (code) {
      location.replace(`/h/${code}`);
      return;
    }
    // Coming back to this page later in the day.
    try {
      const before = sessionStorage.getItem(`mindwell.today.${token}`);
      if (before) {
        setMe(before);
        return;
      }
    } catch { /* ask again */ }
    let current = true;
    setError(null);
    api<Choice>('/api/helper', { 'x-press': token })
      .then(c => { if (current) setChoice(c); })
      .catch(e => { if (current) setError({ text: e.message, gone: e instanceof ApiError && e.status === 404 }); });
    return () => { current = false; };
  }, [token, tries]);

  if (me && token) return <Helper press={{ token, person: me }} />;
  if (error?.gone) return <div className="flex min-h-dvh flex-col"><Bar /><Notice title="This one is over"><p>The day this link was for has ended. If you&rsquo;re worried, message them yourself. You don&rsquo;t need a link for that.</p></Notice></div>;
  if (error) return <div className="flex min-h-dvh flex-col"><Bar /><Notice title="Can’t connect"><Oops text={error.text} /><button type="button" className="pill mt-6 bg-white text-night" onClick={() => setTries(n => n + 1)}>Try again</button></Notice></div>;
  if (!choice) return <div className="min-h-dvh"><Bar /></div>;
  return (
    <main className="flex min-h-dvh flex-col">
      <div className="edge py-8">
        <h1 className="loud text-[clamp(3.4rem,12vw,9rem)]">{choice.owner} needs you today</h1>
        <p className="mt-4 text-xl font-semibold">Which one are you?</p>
      </div>
      {choice.choose.map(p => (
        <button key={p.id} type="button" onClick={() => pick(p.id)} style={{ background: HEX[p.color] }}
          className="edge flex min-h-28 flex-1 items-center text-left text-night focus-visible:!rounded-none focus-visible:!outline-offset-[-10px]">
          <span className="loud name max-w-full break-words" style={fit(p.name)}>{p.name}</span>
        </button>
      ))}
    </main>
  );
}

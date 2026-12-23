'use client';

import { useEffect, useRef, useState } from 'react';
import { HEX } from '@/components/ui';

const PEOPLE = [
  { name: 'Mum', color: HEX.gold, coming: 'Bringing food, within an hour', after: 1300 },
  { name: 'Arjun', color: HEX.sky, coming: 'Staying on a call with you', after: 3000 },
  { name: 'Dev', color: HEX.mint, coming: 'Coming over, later today', after: 4500 },
];

/** The real moment, with made-up people. Nothing is sent. */
export default function Demo() {
  const [yes, setYes] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = () => timers.current.forEach(clearTimeout);
  useEffect(() => clear, []);
  const press = () => {
    clear();
    setYes(0);
    timers.current = PEOPLE.map((p, i) => setTimeout(() => setYes(i + 1), p.after));
  };

  if (yes === null) {
    return (
      <div className="grid h-[42rem] max-h-[100dvh] place-items-center px-4">
        <button type="button" onClick={press} className="grid aspect-square w-[min(86vw,34rem,78dvh)] place-items-center rounded-full bg-gold text-night transition-transform hover:scale-[1.02] focus-visible:!rounded-full active:scale-95">
          <span className="loud text-center text-[min(23vw,9rem,20dvh)]">I need<br />my<br />people</span>
        </button>
      </div>
    );
  }
  return (
    <div className="flex h-[42rem] max-h-[100dvh] flex-col">
      <ul className="flex flex-1 flex-col" aria-live="polite">
        {PEOPLE.map((p, i) => (
          <li key={p.name} className="block-row" data-yes={i < yes} style={{ '--c': p.color } as React.CSSProperties}>
            <span className="loud">{p.name}</span>
            <span className="max-w-[16ch] text-right text-lg font-semibold sm:text-2xl">{i < yes ? p.coming : <span className="font-normal">No answer yet</span>}</span>
          </li>
        ))}
      </ul>
      <div className="edge flex min-h-20 items-center"><button type="button" className="min-h-12 font-bold underline decoration-2 underline-offset-4" onClick={() => { clear(); setYes(null); }}>Try it again</button></div>
    </div>
  );
}

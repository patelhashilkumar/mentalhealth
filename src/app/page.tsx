import { Bar, HEX } from '@/components/ui';
import Start from './start';

const STEPS = [
  { color: HEX.sky, word: 'Choose', text: 'On a good day, pick up to five people you trust. One is enough.' },
  { color: HEX.lilac, word: 'Give jobs', text: 'Mum brings food. Dev stays on a call. They learn what helps, and what to avoid saying.' },
  { color: HEX.mint, word: 'Press', text: 'On a bad day you don\u2019t explain anything. They already know what to do.' },
];

export default function Page() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Bar />
      <main>
        <section className="edge flex min-h-[calc(100dvh-5rem)] flex-col justify-center gap-10 pb-16">
          <h1 className="loud text-[clamp(4.2rem,min(17vw,27dvh),17rem)] text-gold">One button. Your people come.</h1>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
            <Start />
            <p className="max-w-[42ch] text-xl">Mental illness makes it hard to ask for help, and the people who love you don&rsquo;t know what to do. MindWell sorts out both.</p>
          </div>
        </section>
        <ol>
          {STEPS.map(s => (
            <li key={s.word} style={{ background: s.color }} className="edge flex flex-wrap items-center justify-between gap-x-12 gap-y-4 py-12 text-night">
              <h2 className="loud text-[clamp(4rem,14vw,12rem)]">{s.word}</h2>
              <p className="max-w-[30ch] text-xl font-semibold sm:text-2xl">{s.text}</p>
            </li>
          ))}
        </ol>
        <footer className="edge py-12">
          <p className="max-w-[62ch]">No account and no app to install. MindWell is new and hasn&rsquo;t been tested by researchers yet. It isn&rsquo;t an emergency service and doesn&rsquo;t replace treatment.</p>
        </footer>
      </main>
    </div>
  );
}

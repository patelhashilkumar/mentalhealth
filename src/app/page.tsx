import Link from 'next/link';
import { Bar, HEX } from '@/components/ui';
import { LESSONS, LESSON_IDS } from '@/lib/lessons';
import Demo from './demo';
import Start from './start';

const STEPS = [
  { color: HEX.sky, word: 'Choose', text: 'On a good day, pick up to five people you trust. One is enough.' },
  { color: HEX.lilac, word: 'Teach', text: 'Each gets one job and a two-minute lesson on what helps with your illness, and what makes it worse.' },
  { color: HEX.mint, word: 'Press', text: 'On a bad day you don\u2019t explain anything. They already know what to do.' },
  { color: HEX.coral, word: 'Stay', text: 'Support fades when a crisis is over. Your people get a nudge to say hello for a year.' },
];
const ON = 'underline decoration-2 underline-offset-4';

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

        <section className="border-t-2 border-white/15" aria-labelledby="try">
          <div className="edge pt-14"><h2 id="try" className="text-2xl font-bold">Press it. This is a demo, so nothing is sent.</h2></div>
          <Demo />
        </section>

        <ol>
          {STEPS.map(s => (
            <li key={s.word} style={{ background: s.color }} className="edge flex flex-wrap items-center justify-between gap-x-12 gap-y-4 py-12 text-night">
              <h2 className="loud text-[clamp(4rem,14vw,12rem)]">{s.word}</h2>
              <p className="max-w-[30ch] text-xl font-semibold sm:text-2xl">{s.text}</p>
            </li>
          ))}
        </ol>

        <section className="edge bg-white py-16 text-night">
          <h2 className="loud max-w-[14ch] text-[clamp(3.2rem,10vw,8rem)]">Love isn&rsquo;t always enough to go on</h2>
          <p className="mt-6 max-w-[56ch] text-xl">Some kind help makes an illness worse. Reassuring someone with OCD can feed it. So everyone learns what helps, and anyone can read it here.</p>
          <ul className="mt-8 grid gap-x-10 border-t-[3px] border-night sm:grid-cols-2">
            {LESSON_IDS.map(id => <li key={id} className="border-b-[3px] border-night"><Link href={`/learn/${id}`} className="block py-4 text-2xl font-bold hover:underline">{LESSONS[id].name}</Link></li>)}
          </ul>
        </section>

        <section className="edge bg-white pb-16 text-night">
          <h2 className="text-2xl font-bold">Why we think it could help</h2>
          <div className="mt-4 max-w-[64ch] space-y-4 text-lg">
            <p>In one hospital trial, suicidal teenagers chose their own caring adults, who were taught how to help and supported for three months. <a className={ON} href="https://pubmed.ncbi.nlm.nih.gov/30725077/" target="_blank" rel="noopener noreferrer">Over the next 11 to 14 years</a>, two of those teenagers died, against 13 in the other group. It was one study, and its <a className={ON} href="https://pubmed.ncbi.nlm.nih.gov/19803568/" target="_blank" rel="noopener noreferrer">results in the first year were small</a>.</p>
            <p>People also <a className={ON} href="https://pubmed.ncbi.nlm.nih.gov/36067802/" target="_blank" rel="noopener noreferrer">underestimate how willing others are to help</a>, and how good helping feels.</p>
            <p>MindWell itself is new. Nobody has tested it in a study yet, and we won&rsquo;t claim that it works until somebody has.</p>
          </div>
        </section>

        <footer className="edge space-y-5 py-12">
          <p className="max-w-[62ch]">No account and no app to install. MindWell isn&rsquo;t an emergency service and doesn&rsquo;t replace treatment.</p>
          <p className="flex flex-wrap gap-x-6 font-bold">
            <Link href="/help" className={`${ON} py-2`}>Help now</Link><Link href="/learn" className={`${ON} py-2`}>How to help someone</Link><Link href="/carers" className={`${ON} py-2`}>Support for people who help</Link>
          </p>
        </footer>
      </main>
    </div>
  );
}

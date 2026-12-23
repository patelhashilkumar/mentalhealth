import type { Metadata } from 'next';
import Link from 'next/link';
import { Bar } from '@/components/ui';

export const metadata: Metadata = { title: 'Support for people who help' };

const PARTS = [
  { title: 'You can say no', text: 'In MindWell, \u201cI can\u2019t today\u201d stays private. Set a limit or take a week off before you\u2019re worn out, not after.' },
  { title: 'You can\u2019t cure this', text: 'You didn\u2019t cause it, and it isn\u2019t your job to fix it. Being there is already the help.' },
  { title: 'Have someone of your own', text: 'Tell one person how it is for you. You can do that without sharing anything private about the person you help.' },
  { title: 'Keep something that\u2019s yours', text: 'A sport, a friend, an evening. Taking care of yourself makes it easier to cope.' },
  { title: 'Learn, and meet others', text: 'Across 21 trials, teaching and support groups improved how caring felt. The evidence is of low quality, but the effect was large.' },
  { title: 'Some days are too much', text: 'If you\u2019re not okay, or you\u2019re not safe, the same helplines are there for you.' },
];

export default function Page() {
  return (
    <div className="min-h-dvh bg-coral text-night">
      <Bar />
      <main className="edge pb-20 pt-6">
        <h1 className="loud text-[clamp(3.6rem,13vw,11rem)]">Look after you, too</h1>
        <div className="mt-10 grid max-w-6xl gap-x-14 gap-y-8 text-xl md:grid-cols-2">
          {PARTS.map(p => <section key={p.title}><h2 className="text-2xl font-bold">{p.title}</h2><p className="mt-1">{p.text}</p></section>)}
        </div>
        <Link href="/help" className="pill mt-10 bg-night text-white">Talk to someone now</Link>
        <p className="mt-10">Based on <a className="underline underline-offset-4" href="https://pubmed.ncbi.nlm.nih.gov/25833867/" target="_blank" rel="noopener noreferrer">a review of support for carers, 2015</a> and <a className="underline underline-offset-4" href="https://www.ptsd.va.gov/family/how_family_member.asp" target="_blank" rel="noopener noreferrer">advice for families from the US National Center for PTSD</a>.</p>
      </main>
    </div>
  );
}

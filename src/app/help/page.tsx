import type { Metadata } from 'next';
import { Bar } from '@/components/ui';
import { LINES } from '@/lib/lines';

export const metadata: Metadata = { title: 'Help now' };

export default function Page() {
  return (
    <div className="min-h-dvh bg-white text-night">
      <Bar />
      <main className="edge max-w-5xl pb-20 pt-6">
        <h1 className="loud text-[clamp(3.6rem,13vw,10rem)]">Talk to someone now</h1>
        <p className="mt-6 max-w-[44ch] text-2xl font-semibold">If you or someone else is in danger, call your local emergency number first.</p>
        <ul className="mt-10 border-t-[3px] border-night">
          {LINES.map(l => (
            <li key={l.country} className="border-b-[3px] border-night">
              <a href={`tel:${l.tel}`} className="flex flex-wrap items-center justify-between gap-x-6 py-4">
                <span><span className="block text-xl font-bold">{l.name}</span>{l.country}</span>
                <span className="loud text-6xl">{l.number}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xl">Somewhere else? <a className="font-bold underline underline-offset-4" href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">Find a line in your country</a></p>
        <p className="mt-8 max-w-[60ch]">MindWell isn&rsquo;t an emergency service, and nobody here is watching for messages. It helps you reach your own people. It doesn&rsquo;t replace treatment.</p>
      </main>
    </div>
  );
}

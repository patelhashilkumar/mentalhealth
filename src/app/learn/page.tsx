import type { Metadata } from 'next';
import Link from 'next/link';
import { Bar, HEX } from '@/components/ui';
import { COLORS } from '@/lib/circle';
import { LESSONS, LESSON_IDS } from '@/lib/lessons';

export const metadata: Metadata = { title: 'How to help someone', description: 'What helps, what to leave out and what to say, for eight mental illnesses.' };

export default function Page() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Bar />
      <main>
        <div className="edge pb-12 pt-6">
          <h1 className="loud text-[clamp(3.6rem,13vw,11rem)]">How to help someone</h1>
          <p className="mt-6 max-w-[46ch] text-xl">Two minutes each. What helps, what to leave out, and something you could say.</p>
        </div>
        <ul>
          {LESSON_IDS.map((id, i) => (
            <li key={id}><Link href={`/learn/${id}`} style={{ background: HEX[COLORS[i % COLORS.length]] }} className="edge block py-7 text-night focus-visible:!rounded-none focus-visible:!outline-offset-[-10px]"><span className="loud text-[clamp(2.7rem,9.5vw,8rem)]">{LESSONS[id].name}</span></Link></li>
          ))}
        </ul>
      </main>
    </div>
  );
}

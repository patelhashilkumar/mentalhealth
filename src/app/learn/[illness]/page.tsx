import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LessonBody from '@/components/lesson';
import { Bar, HEX } from '@/components/ui';
import { COLORS } from '@/lib/circle';
import { LESSONS, LESSON_IDS, isLesson } from '@/lib/lessons';

type Props = { params: Promise<{ illness: string }> };

export const generateStaticParams = () => LESSON_IDS.map(illness => ({ illness }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { illness } = await params;
  return isLesson(illness) ? { title: `How to help with ${LESSONS[illness].name}` } : {};
}

export default async function Page({ params }: Props) {
  const { illness } = await params;
  if (!isLesson(illness)) notFound();
  return (
    <div className="min-h-dvh text-night" style={{ background: HEX[COLORS[LESSON_IDS.indexOf(illness) % COLORS.length]] }}>
      <Bar />
      <main className="edge space-y-10 pb-20 pt-6">
        <h1 className="loud text-[clamp(3.2rem,12vw,10rem)]">{LESSONS[illness].name}</h1>
        <LessonBody lesson={LESSONS[illness]} />
        <p><Link href="/learn" className="font-bold underline decoration-2 underline-offset-4">All eight</Link></p>
      </main>
    </div>
  );
}

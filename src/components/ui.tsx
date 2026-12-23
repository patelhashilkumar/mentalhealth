import Link from 'next/link';
import type { Color } from '@/lib/circle';
import { cn } from '@/lib/cn';

export const HEX: Record<Color, string> = { gold: '#ffb11f', sky: '#86cbff', lilac: '#d3b0ff', mint: '#86e5b4', coral: '#ff8573' };

export function Bar({ children, home = '/' }: { children?: React.ReactNode; home?: string }) {
  return (
    <header className="edge flex items-center justify-between gap-4 py-4">
      <Link href={home} className="py-2 text-xl font-bold">MindWell</Link>
      <div className="flex items-center gap-5">
        {children}
        <Link href="/help" className="py-2 font-bold underline decoration-2 underline-offset-4">Help now</Link>
      </div>
    </header>
  );
}

/** A quiet full-page message: loading, gone, or something went wrong. */
export function Notice({ title, children, className }: { title: string; children?: React.ReactNode; className?: string }) {
  return (
    <main className={cn('edge flex flex-1 flex-col justify-center gap-6 pb-24', className)}>
      <h1 className="loud text-[clamp(3.2rem,11vw,9rem)]">{title}</h1>
      <div className="max-w-[48ch] text-xl">{children}</div>
    </main>
  );
}

export const Oops = ({ text }: { text: string | null }) => (text ? <p role="alert" className="rounded-2xl bg-white px-5 py-3.5 font-semibold text-night">{text}</p> : null);

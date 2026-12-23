import type { Lesson as L } from '@/lib/lessons';

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h2 className="font-bold">{title}</h2>
    <ul className="mt-1 space-y-2">{items.map(i => <li key={i}>{i}</li>)}</ul>
  </div>
);

export default function LessonBody({ lesson: l, sources = true }: { lesson: L; sources?: boolean }) {
  return (
    <div className="space-y-8">
      <p className="max-w-[50ch] text-2xl font-semibold">{l.like}</p>
      <div className="grid max-w-6xl gap-x-14 gap-y-7 text-xl md:grid-cols-2">
        <List title="What helps" items={l.help} />
        <List title="What to leave out" items={l.avoid} />
        <div><h2 className="font-bold">Something you could say</h2><p className="mt-1">&ldquo;{l.say}&rdquo;</p></div>
        <div><h2 className="font-bold">When it needs more than friends</h2><p className="mt-1">{l.more}</p></div>
      </div>
      {sources && (
        <details className="max-w-[60ch]">
          <summary className="min-h-11 cursor-pointer content-center font-bold underline decoration-2 underline-offset-4">Where this comes from</summary>
          <ul className="mt-2 space-y-1.5">{l.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.name}</a></li>)}</ul>
          <p className="mt-3">These are our plain-language summaries. A clinician hasn&rsquo;t reviewed them yet.</p>
        </details>
      )}
    </div>
  );
}

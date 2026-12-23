import Link from 'next/link';
import { Bar, Notice } from '@/components/ui';

export default function NotFound() {
  return <div className="flex min-h-dvh flex-col"><Bar /><Notice title="Nothing here"><p>That page doesn&rsquo;t exist. If someone sent you a link, check that you opened the whole thing.</p><Link href="/" className="pill mt-6 bg-white text-night">Go to MindWell</Link></Notice></div>;
}

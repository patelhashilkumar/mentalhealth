import type { Metadata } from 'next';
import Today from './today';

export const metadata: Metadata = { title: 'You\u2019re needed today' };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  return <Today token={(await params).token} />;
}

import type { Metadata } from 'next';
import Helper from '@/components/helper';

export const metadata: Metadata = { title: 'For you' };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  return <Helper code={(await params).code} />;
}

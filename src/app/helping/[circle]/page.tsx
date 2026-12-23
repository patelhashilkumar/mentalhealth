import type { Metadata } from 'next';
import Find from './find';

export const metadata: Metadata = { title: 'For you' };

export default async function Page({ params }: { params: Promise<{ circle: string }> }) {
  return <Find circle={(await params).circle} />;
}

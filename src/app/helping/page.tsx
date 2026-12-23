import type { Metadata } from 'next';
import Find from './find';

export const metadata: Metadata = { title: 'For you' };

export default function Page() {
  return <Find />;
}

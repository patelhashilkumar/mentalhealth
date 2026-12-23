import type { Metadata } from 'next';
import Today from './today';

export const metadata: Metadata = { title: 'You\u2019re needed today' };

export default function Page() {
  return <Today />;
}

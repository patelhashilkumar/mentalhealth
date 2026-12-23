import type { Metadata } from 'next';
import Mine from './mine';

export const metadata: Metadata = { title: 'For you' };

export default function Page() {
  return <Mine />;
}

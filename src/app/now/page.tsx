import type { Metadata } from 'next';
import Now from './now';

export const metadata: Metadata = { title: 'My button' };

export default function Page() {
  return <Now />;
}

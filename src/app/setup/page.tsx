import type { Metadata } from 'next';
import Setup from './setup';

export const metadata: Metadata = { title: 'My people' };

export default function Page() {
  return <Setup />;
}

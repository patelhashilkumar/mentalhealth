import type { Metadata } from 'next';
import Move from './move';

export const metadata: Metadata = { title: 'Move my button' };

export default function Page() {
  return <Move />;
}

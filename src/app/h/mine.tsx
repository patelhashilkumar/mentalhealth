'use client';

import Helper from '@/components/helper';
import { Bar } from '@/components/ui';
import { useLastPart } from '@/lib/use-last-part';

export default function Mine() {
  const code = useLastPart();
  return code === null ? <div className="min-h-dvh"><Bar /></div> : <Helper code={code} />;
}

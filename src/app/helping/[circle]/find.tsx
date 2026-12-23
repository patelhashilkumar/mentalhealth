'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bar, Notice } from '@/components/ui';
import { getHelping } from '@/lib/device';

/** Where a notification lands. The private link stays on this phone, so this only looks it up. */
export default function Find({ circle }: { circle: string }) {
  const router = useRouter();
  const [lost, setLost] = useState(false);
  useEffect(() => {
    const code = getHelping(circle)?.code;
    if (code) router.replace(`/h/${code}`);
    else setLost(true);
  }, [circle, router]);
  return <div className="flex min-h-dvh flex-col"><Bar />{lost && <Notice title="Open their message"><p>This phone has forgotten your link. Open the message they sent you, or just call them.</p></Notice>}</div>;
}

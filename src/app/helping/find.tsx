'use client';

import { useEffect, useState } from 'react';
import { Bar, Notice } from '@/components/ui';
import { getHelping } from '@/lib/device';
import { useLastPart } from '@/lib/use-last-part';

/** Where a notification lands. The private link stays on this phone, so this only looks it up. */
export default function Find() {
  const circle = useLastPart();
  const [lost, setLost] = useState(false);
  useEffect(() => {
    if (circle === null) return;
    const code = getHelping(circle)?.code;
    if (code) location.replace(`/h/${code}`);
    else setLost(true);
  }, [circle]);
  return <div className="flex min-h-dvh flex-col"><Bar />{lost && <Notice title="Open their message"><p>This phone has forgotten your link. Open the message they sent you, or just call them.</p></Notice>}</div>;
}

'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bar, Notice } from '@/components/ui';
import { getMine, setMine, unpack, type Mine } from '@/lib/device';

export default function Move() {
  const router = useRouter();
  const [incoming, setIncoming] = useState<Mine | null | undefined>();
  const [replaces, setReplaces] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const m = unpack(location.hash.slice(1));
    const here = getMine();
    setIncoming(m);
    setReplaces(Boolean(m && here && here.key !== m.key));
  }, []);

  const save = () => {
    if (!incoming || !setMine(incoming)) return setFailed(true);
    router.replace('/now');
  };
  return (
    <div className="flex min-h-dvh flex-col"><Bar />
      {incoming === null && <Notice title="That link is incomplete"><p>Copy it again from My people on your other phone, and open the whole thing here.</p></Notice>}
      {incoming && (
        <Notice title="Put my button on this phone">
          <p>It keeps working on your other phone too.</p>
          {replaces && <p className="mt-3 font-bold">This phone already has a different button. It will be replaced.</p>}
          {failed && <p role="alert" className="mt-3 font-bold">This browser won&rsquo;t save anything. Try a normal window instead of a private one.</p>}
          <button type="button" className="pill mt-6 bg-gold text-night" onClick={save}>Use it here</button>
        </Notice>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type State = 'checking' | 'off' | 'on' | 'busy' | 'refused' | 'iphone' | 'unsupported';

const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

/** Turns on notifications for this phone. */
export default function Alerts({ why, onSave }: { why: string; onSave: (s: PushSubscriptionJSON) => Promise<unknown> }) {
  const [state, setState] = useState<State>('checking');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const works = window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    if (!works) {
      // On iPhone and iPad this appears only once MindWell is on the home screen.
      const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
      setState(apple && window.isSecureContext ? 'iphone' : 'unsupported');
    } else if (Notification.permission === 'denied') setState('refused');
    else navigator.serviceWorker.getRegistration().then(r => r?.pushManager.getSubscription()).then(s => setState(s ? 'on' : 'off')).catch(() => setState('off'));
  }, []);

  const turnOn = async () => {
    setState('busy');
    setError(null);
    try {
      if (await Notification.requestPermission() !== 'granted') return setState(Notification.permission === 'denied' ? 'refused' : 'off');
      const { key } = await api<{ key: string }>('/api/push', {});
      const reg = await navigator.serviceWorker.ready;
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) });
      await onSave(s.toJSON());
      setState('on');
    } catch (e) {
      console.error(e);
      setError('Notifications couldn\u2019t be turned on. Messages will still reach you the usual way.');
      setState('off');
    }
  };

  if (state === 'checking' || state === 'unsupported') return null;
  return (
    <section>
      <h2 className="text-xl font-bold">{state === 'on' ? 'Notifications are on for this phone' : why}</h2>
      {(state === 'off' || state === 'busy') && <button type="button" className="pill line mt-3" disabled={state === 'busy'} onClick={turnOn}>{state === 'busy' ? 'One moment' : 'Turn on notifications'}</button>}
      {state === 'refused' && <p className="mt-1 max-w-[52ch]">This browser is blocking them. You can allow notifications for MindWell in your browser&rsquo;s site settings.</p>}
      {state === 'iphone' && <p className="mt-1 max-w-[52ch]">On an iPhone, first add this page to your home screen: tap Share, then Add to Home Screen. Open it from there and this button will appear.</p>}
      {error && <p role="alert" className="mt-2 max-w-[52ch] font-semibold">{error}</p>}
    </section>
  );
}

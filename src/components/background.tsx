'use client';

import { useEffect } from 'react';

/** Sets up the helper that keeps helplines working offline and shows notifications. */
export default function Background() {
  useEffect(() => {
    if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('/sw.js').catch(e => console.error('Offline help is not available:', e));
  }, []);
  return null;
}

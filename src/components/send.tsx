'use client';

import { useEffect, useState } from 'react';
import { copy, onlyHere, sms, whatsapp } from '@/lib/share';

/** Ways to send a message from the person's own phone. Nothing is sent by the site. */
export default function Send({ text, dark }: { text: string; dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(onlyHere()), []);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(id);
  }, [copied]);
  const main = dark ? 'bg-night text-white' : 'bg-white text-night';
  return (
    <div>
      <div className="flex flex-wrap gap-2.5">
        <a className={`pill ${main}`} href={whatsapp(text)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="pill line" href={sms(text)}>Text message</a>
        <button type="button" className="pill line" onClick={async () => setCopied(await copy(text))}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {local && <p className="mt-3 max-w-[52ch] text-base">You&rsquo;re on a test address, so this link opens only on this computer.</p>}
    </div>
  );
}

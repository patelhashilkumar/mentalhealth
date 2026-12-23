'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getMine } from '@/lib/device';

export default function Start() {
  const [back, setBack] = useState(false);
  useEffect(() => setBack(Boolean(getMine())), []);
  return <Link href={back ? '/now' : '/setup'} className="pill min-h-16 bg-white px-9 text-xl text-night">{back ? 'Open my button' : 'Choose my people'}</Link>;
}

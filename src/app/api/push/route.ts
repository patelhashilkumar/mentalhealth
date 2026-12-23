import { respond } from '@/server/http';
import { pushKeys } from '@/server/notify';

export const dynamic = 'force-dynamic';
/** The public half of the key, which a phone needs before it can agree to notifications. */
export const GET = () => respond(async () => ({ key: (await pushKeys()).publicKey }));

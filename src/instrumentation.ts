/** On your own computer, look round every minute. Online, a scheduler calls /api/sweep instead. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.K_SERVICE || process.env.VERCEL) return;
  const { sweep } = await import('./server/notify.ts');
  setInterval(() => { sweep().catch(e => console.error('Sweep failed:', e)); }, 60_000).unref();
}

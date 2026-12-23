'use client';

/** For anyone who needs this page gone from the screen right now. The back button won't bring it back. */
export default function Exit() {
  return (
    <button type="button" onClick={() => location.replace('https://www.google.com')} aria-label="Leave this page quickly" title="Leave this page quickly"
      className="-mr-2 grid size-11 place-items-center">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
    </button>
  );
}

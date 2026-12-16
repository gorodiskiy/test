/** "Jun 12, 2025" (short) or "June 12, 2025" (long), same as GB.fmtDate. */
export const fmtDate = (iso: string, long = false) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(
    'en-US',
    long ? { month: 'long', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' },
  );

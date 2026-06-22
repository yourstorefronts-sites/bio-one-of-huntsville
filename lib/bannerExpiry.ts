// Computes the absolute UTC instant when an offer expires: the start of the
// day AFTER the selected last day, in the owner's chosen IANA timezone
// (i.e., picking 2026-08-16 in America/Chicago keeps the offer live through
// all of Aug 16 Chicago time; cutoff = 2026-08-17T00:00:00 Chicago = 05:00Z).
// No dependencies: iteratively resolves the timezone offset via Intl, which
// also converges across DST transitions.
export function bannerExpiryUtcISO(lastDay: string, timeZone: string): string {
  const [y, m, d] = lastDay.split('-').map(Number);
  // target wall-clock: 00:00:00 on the day AFTER lastDay, in timeZone
  const target = Date.UTC(y, m - 1, d + 1, 0, 0, 0); // Date.UTC normalizes overflow (d+1 past month end)
  let ts = target; // first guess: pretend tz is UTC
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone, hour12: false, year: 'numeric', month: '2-digit',
      day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(ts));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
    const diff = target - wall;
    if (diff === 0) break;
    ts += diff;
  }
  return new Date(ts).toISOString();
}

export function bannerExpired(expiresAt: string | null | undefined): boolean {
  return !!expiresAt && Date.parse(expiresAt) <= Date.now();
}

// Date wording for the one-thing card. Kept apart from parse-next.ts
// because that file uses node:crypto, and this one runs in the browser.

const MONTHS = [
  "January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December",
];

export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!m) return iso || "";
  return Number(m[3]) + " " + MONTHS[Number(m[2]) - 1];
}

// The same wording as the claude.ai board: Today, Yesterday or N days ago,
// and stale once a pick is more than two days old. `now` is null until the
// page is running in the browser, so the server and the first paint agree.
export function pickedLabel(picked: string, now: number | null): { text: string; stale: boolean } {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(picked || "");
  if (!m) return { text: "Not recorded", stale: true };
  const clock = m[4] + ":" + m[5];
  if (now === null) return { text: longDate(picked) + ", " + clock, stale: false };

  const today = new Date(now);
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startPicked = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  const days = Math.round((startToday - startPicked) / 864e5);
  const rel = days <= 0 ? "Today" : days === 1 ? "Yesterday" : days + " days ago";
  return { text: rel + ", " + clock, stale: days > 2 };
}

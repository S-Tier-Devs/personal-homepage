/** "Jul 21" from a YYYY-MM-DD string. */
export function formatShortDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/**
 * Plain-text preview of a note's sanitized HTML body. Tags become spaces so
 * adjacent blocks don't fuse into one word; only the entities the sanitizer
 * emits need decoding.
 */
export function noteSnippet(html: string, maxLength = 120): string {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

/** "just now", "5m ago", "3h ago", "yesterday", "4d ago", then "Jul 12". */
export function relativeTime(iso: string, nowMs: number): string {
  const diff = nowMs - Date.parse(iso);

  if (diff < MINUTE_MS) {
    return "just now";
  }
  if (diff < HOUR_MS) {
    return `${Math.floor(diff / MINUTE_MS)}m ago`;
  }
  if (diff < DAY_MS) {
    return `${Math.floor(diff / HOUR_MS)}h ago`;
  }
  if (diff < 2 * DAY_MS) {
    return "yesterday";
  }
  if (diff < 7 * DAY_MS) {
    return `${Math.floor(diff / DAY_MS)}d ago`;
  }

  return formatShortDate(iso.slice(0, 10));
}

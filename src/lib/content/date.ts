import type { Lang } from "@/lib/i18n/language-context";

/** Sort key for news dates like "Jun 2026" — higher = more recent. */
export function parseNewsDateKey(date: string): number {
  const [monthStr, yearStr] = date.trim().split(/\s+/);
  const parsedMonth = monthStr ? new Date(`${monthStr} 1, 2000`).getMonth() : Number.NaN;
  const month = Number.isNaN(parsedMonth) ? 0 : parsedMonth;
  const year = Number(yearStr);
  if (Number.isNaN(year) || !monthStr || Number.isNaN(parsedMonth)) {
    const parsed = Date.parse(`${date} 1`);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return year * 12 + month;
}

/** ISO month string for `<time datetime>` from labels like "Jun 2026". */
export function newsDateTimeAttr(date: string): string | undefined {
  const key = parseNewsDateKey(date);
  if (!Number.isFinite(key) || key <= 0) {
    return undefined;
  }
  const year = Math.floor(key / 12);
  const month = (key % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Format dates such as "Sep 2026" as "2026 年 9 月" in Chinese mode. */
export function formatDisplayDate(date: string, lang: Lang): string {
  const trimmed = date.trim();
  if (!trimmed || lang === "en") {
    return trimmed;
  }
  const iso = newsDateTimeAttr(trimmed);
  if (iso && /^\d{4}-\d{2}$/.test(iso)) {
    const [year, month] = iso.split("-");
    return `${year} 年 ${Number.parseInt(month, 10)} 月`;
  }
  const yearOnly = trimmed.match(/^((?:19|20)\d{2})$/);
  if (yearOnly) {
    return `${yearOnly[1]} 年`;
  }
  return trimmed;
}

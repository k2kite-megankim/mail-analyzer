const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

function toKstParts(date: Date): { year: number; month: number; day: number; hour: number; minute: number } {
  const kst = new Date(date.getTime() + KST_OFFSET_MS);
  return {
    year: kst.getUTCFullYear(),
    month: kst.getUTCMonth() + 1,
    day: kst.getUTCDate(),
    hour: kst.getUTCHours(),
    minute: kst.getUTCMinutes(),
  };
}

export function todayKST(now: Date = new Date()): string {
  const { year, month, day } = toKstParts(now);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatKstShort(dateKst: string): string {
  const [, m, d] = dateKst.split("-");
  return `${Number(m)}/${Number(d)}`;
}

export function secondsUntilNextMidnightKST(now: Date = new Date()): number {
  const { year, month, day } = toKstParts(now);
  const nextMidnightKstUtc = Date.UTC(year, month - 1, day + 1, 0, 0, 0) - KST_OFFSET_MS;
  return Math.max(0, Math.floor((nextMidnightKstUtc - now.getTime()) / 1000));
}

export function timeUntilNextMidnightKST(now: Date = new Date()): { hours: number; minutes: number } {
  const total = secondsUntilNextMidnightKST(now);
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
  };
}

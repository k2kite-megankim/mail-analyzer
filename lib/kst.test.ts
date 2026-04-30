import { describe, it, expect } from "vitest";
import { todayKST, formatKstShort, secondsUntilNextMidnightKST, timeUntilNextMidnightKST } from "./kst";

describe("todayKST", () => {
  it("2026-04-30 03:00 KST(=2026-04-29 18:00 UTC)는 2026-04-30 반환", () => {
    const utc = new Date(Date.UTC(2026, 3, 29, 18, 0, 0));
    expect(todayKST(utc)).toBe("2026-04-30");
  });

  it("KST 자정 직전(=15:59 UTC)은 같은 일자 유지", () => {
    const utc = new Date(Date.UTC(2026, 3, 29, 14, 59, 59));
    expect(todayKST(utc)).toBe("2026-04-29");
  });

  it("KST 자정(=15:00 UTC)에 새 일자로 넘어감", () => {
    const utc = new Date(Date.UTC(2026, 3, 29, 15, 0, 0));
    expect(todayKST(utc)).toBe("2026-04-30");
  });
});

describe("formatKstShort", () => {
  it("2026-04-30 → 4/30", () => {
    expect(formatKstShort("2026-04-30")).toBe("4/30");
  });

  it("2026-12-01 → 12/1", () => {
    expect(formatKstShort("2026-12-01")).toBe("12/1");
  });
});

describe("secondsUntilNextMidnightKST", () => {
  it("KST 23:00 → 약 3600초", () => {
    const utc = new Date(Date.UTC(2026, 3, 29, 14, 0, 0));
    expect(secondsUntilNextMidnightKST(utc)).toBe(3600);
  });

  it("KST 00:00 정각 → 86400초", () => {
    const utc = new Date(Date.UTC(2026, 3, 29, 15, 0, 0));
    expect(secondsUntilNextMidnightKST(utc)).toBe(86400);
  });
});

describe("timeUntilNextMidnightKST", () => {
  it("13시간 42분 남은 KST 10:18", () => {
    const utc = new Date(Date.UTC(2026, 3, 29, 1, 18, 0));
    expect(timeUntilNextMidnightKST(utc)).toEqual({ hours: 13, minutes: 42 });
  });
});

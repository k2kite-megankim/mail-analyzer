import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { validateSajuInput } from "./validate-saju-input";

function makeForm(values: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2026, 3, 30, 0, 0, 0)));
});

afterAll(() => {
  vi.useRealTimers();
});

describe("validateSajuInput", () => {
  it("빈 생일 → 'birthDate: 생일 알려줘'", () => {
    const r = validateSajuInput(makeForm({ name: "메건" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.birthDate).toBe("생일 알려줘");
  });

  it("미래 날짜 → 'birthDate: 미래에서 왔어? 생일 다시 봐'", () => {
    const r = validateSajuInput(makeForm({ birthDate: "2099-01-01", name: "메건" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.birthDate).toBe("미래에서 왔어? 생일 다시 봐");
  });

  it("1900 이전 → 'birthDate: 생일 다시 확인해봐'", () => {
    const r = validateSajuInput(makeForm({ birthDate: "1899-12-31", name: "메건" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.birthDate).toBe("생일 다시 확인해봐");
  });

  it("빈 이름 → 'name: 이름 알려줘'", () => {
    const r = validateSajuInput(makeForm({ birthDate: "1995-05-15" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.name).toBe("이름 알려줘");
  });

  it("11자 이름 → 'name: 이름은 10글자까지'", () => {
    const r = validateSajuInput(
      makeForm({ birthDate: "1995-05-15", name: "이름이너무길면이런식" + "다" }),
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.name).toBe("이름은 10글자까지");
  });

  it("정상 입력 + 시간 모름 → ok, birthTime null", () => {
    const r = validateSajuInput(
      makeForm({ birthDate: "1995-05-15", birthTimePeriod: "", name: "메건" }),
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.input).toEqual({ birthDate: "1995-05-15", birthTime: null, name: "메건" });
    }
  });

  it("정상 입력 + 오후 3시 → ok, birthTime={PM,3}", () => {
    const r = validateSajuInput(
      makeForm({
        birthDate: "1995-05-15",
        birthTimePeriod: "PM",
        birthTimeHour: "3",
        name: "메건",
      }),
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.input.birthTime).toEqual({ period: "PM", hour: 3 });
    }
  });

  it("생일·이름 둘 다 비면 둘 다 에러 보고", () => {
    const r = validateSajuInput(makeForm({}));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.fieldErrors.birthDate).toBeDefined();
      expect(r.fieldErrors.name).toBeDefined();
    }
  });
});

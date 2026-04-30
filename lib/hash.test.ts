import { describe, it, expect } from "vitest";
import { hashInput, cacheKey } from "./hash";
import type { SajuInput } from "@/types/saju";

const INPUT: SajuInput = { birthDate: "1995-05-15", birthTime: null, name: "메건" };

describe("hashInput", () => {
  it("같은 입력은 항상 같은 해시를 반환한다", async () => {
    const h1 = await hashInput(INPUT);
    const h2 = await hashInput(INPUT);
    expect(h1).toBe(h2);
  });

  it("다른 입력은 다른 해시를 반환한다", async () => {
    const h1 = await hashInput(INPUT);
    const h2 = await hashInput({ ...INPUT, name: "다른사람" });
    expect(h1).not.toBe(h2);
  });

  it("원본 생일·이름 문자열이 해시에 그대로 노출되지 않는다", async () => {
    const h = await hashInput(INPUT);
    expect(h).not.toContain("1995-05-15");
    expect(h).not.toContain("메건");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("cacheKey", () => {
  it("v1 prefix + 날짜 + 해시 형식을 반환한다", () => {
    expect(cacheKey("2026-04-30", "abc123")).toBe("saju:v1:2026-04-30:abc123");
  });
});

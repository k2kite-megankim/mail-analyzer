import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import type { SajuResult, SajuInput } from "@/types/saju";

const mockGet = vi.fn();
const mockSet = vi.fn();

vi.mock("@/lib/upstash", () => ({
  getRedis: () => ({ get: mockGet, set: mockSet }),
}));

vi.mock("@ai-sdk/google", () => ({
  createGoogleGenerativeAI: () => () => "mock-model",
}));

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2026, 3, 30, 0, 0, 0)));
});
afterAll(() => vi.useRealTimers());
beforeEach(() => {
  mockGet.mockReset();
  mockSet.mockReset();
});

const INPUT: SajuInput = { birthDate: "1995-05-15", birthTime: null, name: "메건" };
const RESULT: SajuResult = {
  dateKST: "2026-04-30",
  name: "메건",
  body: ["테스트"],
  luckyColor: "파랑",
  todayFood: "라면",
  todayMusic: "aespa - Supernova",
  avoid: "늦잠",
  summary: "오늘도 화이팅",
};

describe("getCachedSaju", () => {
  it("캐시 hit 시 SajuResult를 반환한다", async () => {
    mockGet.mockResolvedValue(RESULT);
    const { getCachedSaju } = await import("./saju-cache");

    const result = await getCachedSaju(INPUT);
    expect(result).toEqual(RESULT);
    expect(mockGet).toHaveBeenCalledOnce();
  });

  it("캐시 miss 시 null을 반환한다", async () => {
    mockGet.mockResolvedValue(null);
    const { getCachedSaju } = await import("./saju-cache");

    const result = await getCachedSaju(INPUT);
    expect(result).toBeNull();
  });

  it("캐시 키에 원본 입력값이 노출되지 않는다 (해시 키만)", async () => {
    mockGet.mockResolvedValue(null);
    const { getCachedSaju } = await import("./saju-cache");

    await getCachedSaju(INPUT);
    const key: string = mockGet.mock.calls[0][0];
    expect(key).toMatch(/^saju:v1:\d{4}-\d{2}-\d{2}:[0-9a-f]{64}$/);
    expect(key).not.toContain("1995-05-15");
    expect(key).not.toContain("메건");
  });
});

describe("setCachedSaju", () => {
  it("SajuResult 객체 + TTL(ex)과 함께 Redis set을 호출한다", async () => {
    mockSet.mockResolvedValue("OK");
    const { setCachedSaju } = await import("./saju-cache");

    await setCachedSaju(INPUT, RESULT);
    expect(mockSet).toHaveBeenCalledOnce();
    const [, value, opts] = mockSet.mock.calls[0];
    expect(value).toEqual(RESULT);
    expect(opts).toHaveProperty("ex");
    expect(opts.ex).toBeGreaterThan(0);
  });
});

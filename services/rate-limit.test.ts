import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";

const mockLimit = vi.fn();

vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: Object.assign(
    class {
      limit = mockLimit;
    },
    {
      fixedWindow: vi.fn(() => "fixed-window-limiter"),
    },
  ),
}));

vi.mock("@/lib/upstash", () => ({ getRedis: () => ({}) }));

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2026, 3, 30, 0, 0, 0)));
});
afterAll(() => vi.useRealTimers());
beforeEach(() => {
  mockLimit.mockReset();
});

describe("checkRateLimit", () => {
  it("success:true면 allowed:true를 반환한다", async () => {
    mockLimit.mockResolvedValue({ success: true });
    const { checkRateLimit } = await import("./rate-limit");

    const result = await checkRateLimit("1.2.3.4");
    expect(result.allowed).toBe(true);
  });

  it("success:false면 allowed:false + secondsUntilReset을 반환한다", async () => {
    mockLimit.mockResolvedValue({ success: false });
    const { checkRateLimit } = await import("./rate-limit");

    const result = await checkRateLimit("1.2.3.4");
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.secondsUntilReset).toBeGreaterThan(0);
    }
  });

  it("limit 호출에 IP를 식별자로 전달한다", async () => {
    mockLimit.mockResolvedValue({ success: true });
    const { checkRateLimit } = await import("./rate-limit");

    await checkRateLimit("192.168.0.1");
    expect(mockLimit).toHaveBeenCalledWith("192.168.0.1");
  });
});

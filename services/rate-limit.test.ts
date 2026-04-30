import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";

const mockIncr = vi.fn();
const mockExpire = vi.fn();

vi.mock("@/lib/upstash", () => ({
  getRedis: () => ({ incr: mockIncr, expire: mockExpire }),
}));

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2026, 3, 30, 0, 0, 0)));
});
afterAll(() => vi.useRealTimers());
beforeEach(() => {
  mockIncr.mockReset();
  mockExpire.mockReset();
});

describe("checkRateLimit", () => {
  it("카운트가 5 이하면 allowed: true를 반환한다", async () => {
    mockIncr.mockResolvedValue(3);
    const { checkRateLimit } = await import("./rate-limit");

    const result = await checkRateLimit("1.2.3.4");
    expect(result.allowed).toBe(true);
  });

  it("카운트가 6 이상이면 allowed: false + secondsUntilReset을 반환한다", async () => {
    mockIncr.mockResolvedValue(6);
    const { checkRateLimit } = await import("./rate-limit");

    const result = await checkRateLimit("1.2.3.4");
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.secondsUntilReset).toBeGreaterThan(0);
    }
  });

  it("첫 증가(count=1) 시 expire를 호출해 TTL을 설정한다", async () => {
    mockIncr.mockResolvedValue(1);
    mockExpire.mockResolvedValue(1);
    const { checkRateLimit } = await import("./rate-limit");

    await checkRateLimit("1.2.3.4");
    expect(mockExpire).toHaveBeenCalledOnce();
    const [, ttl] = mockExpire.mock.calls[0];
    expect(ttl).toBeGreaterThan(0);
  });

  it("count>1이면 expire를 호출하지 않는다", async () => {
    mockIncr.mockResolvedValue(3);
    const { checkRateLimit } = await import("./rate-limit");

    await checkRateLimit("1.2.3.4");
    expect(mockExpire).not.toHaveBeenCalled();
  });
});

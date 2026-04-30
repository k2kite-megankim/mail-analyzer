import { getRedis } from "@/lib/upstash";
import { todayKST, secondsUntilNextMidnightKST } from "@/lib/kst";

const LIMIT = 5;

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; secondsUntilReset: number };

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  const key = `rl:saju:${todayKST()}:${ip}`;
  const redis = getRedis();

  const count = await redis.incr(key);
  if (count === 1) {
    // 첫 증가 시 TTL을 설정한다 (KST 자정 + 1시간)
    await redis.expire(key, secondsUntilNextMidnightKST() + 3600);
  }

  if (count > LIMIT) {
    return { allowed: false, secondsUntilReset: secondsUntilNextMidnightKST() };
  }
  return { allowed: true };
}

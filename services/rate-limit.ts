import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "@/lib/upstash";
import { secondsUntilNextMidnightKST } from "@/lib/kst";
import { DAILY_SAJU_LIMIT } from "@/config/saju";

let _ratelimit: Ratelimit | null = null;

function getRatelimit(): Ratelimit {
  if (!_ratelimit) {
    _ratelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.fixedWindow(DAILY_SAJU_LIMIT, "1 d"),
      prefix: "saju",
    });
  }
  return _ratelimit;
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; secondsUntilReset: number };

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  const { success } = await getRatelimit().limit(ip);
  if (!success) {
    return { allowed: false, secondsUntilReset: secondsUntilNextMidnightKST() };
  }
  return { allowed: true };
}

import { getRedis } from "@/lib/upstash";
import { hashInput, cacheKey } from "@/lib/hash";
import { secondsUntilNextMidnightKST, todayKST } from "@/lib/kst";
import type { SajuInput, SajuResult } from "@/types/saju";

export async function getCachedSaju(input: SajuInput): Promise<SajuResult | null> {
  const dateKST = todayKST();
  const inputHash = await hashInput(input);
  const key = cacheKey(dateKST, inputHash);

  const raw = await getRedis().get<string>(key);
  if (!raw) return null;

  try {
    return JSON.parse(typeof raw === "string" ? raw : JSON.stringify(raw)) as SajuResult;
  } catch {
    return null;
  }
}

export async function setCachedSaju(input: SajuInput, result: SajuResult): Promise<void> {
  const dateKST = todayKST();
  const inputHash = await hashInput(input);
  const key = cacheKey(dateKST, inputHash);

  // TTL = 다음 KST 자정 + 1시간 (캐시가 자정 직후에 즉시 사라지지 않게)
  const ttl = secondsUntilNextMidnightKST() + 3600;
  await getRedis().set(key, JSON.stringify(result), { ex: ttl });
}

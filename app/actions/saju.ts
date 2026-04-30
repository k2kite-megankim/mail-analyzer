"use server";

import { headers } from "next/headers";
import { validateSajuInput } from "@/services/validate-saju-input";
import { generateSaju } from "@/services/saju-generator";
import { getCachedSaju, setCachedSaju } from "@/services/saju-cache";
import { checkRateLimit } from "@/services/rate-limit";
import type { SajuActionState } from "@/types/saju";

async function getClientIp(): Promise<string> {
  try {
    const hdrs = await headers();
    return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  } catch {
    return "unknown";
  }
}

export async function createSaju(
  _prev: SajuActionState,
  formData: FormData,
): Promise<SajuActionState> {
  const validated = validateSajuInput(formData);
  if (!validated.ok) {
    return { status: "error", fieldErrors: validated.fieldErrors };
  }

  // 캐시 hit → rate limit 카운트 없이 즉시 반환
  const cached = await getCachedSaju(validated.input).catch(() => null);
  if (cached) {
    return { status: "ok", result: cached };
  }

  // 신규 LLM 호출 전에만 rate limit 체크
  const ip = await getClientIp();
  const rateLimit = await checkRateLimit(ip).catch(() => ({ allowed: true as const }));
  if (!rateLimit.allowed) {
    return { status: "rateLimited", secondsUntilReset: rateLimit.secondsUntilReset };
  }

  try {
    const result = await generateSaju(validated.input);
    await setCachedSaju(validated.input, result).catch(() => {});
    return { status: "ok", result };
  } catch {
    return { status: "failure" };
  }
}

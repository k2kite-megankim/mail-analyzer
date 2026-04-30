import type { SajuInput } from "@/types/saju";

export async function hashInput(input: SajuInput): Promise<string> {
  const raw = [
    input.birthDate,
    input.birthTime ? `${input.birthTime.period}${input.birthTime.hour}` : "unknown",
    input.name,
  ].join("|");

  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function cacheKey(dateKST: string, inputHash: string): string {
  return `saju:v1:${dateKST}:${inputHash}`;
}

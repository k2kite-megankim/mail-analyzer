"use server";

import { validateSajuInput } from "@/services/validate-saju-input";
import { generateSaju } from "@/services/saju-generator";
import { getCachedSaju, setCachedSaju } from "@/services/saju-cache";
import type { SajuActionState } from "@/types/saju";

export async function createSaju(
  _prev: SajuActionState,
  formData: FormData,
): Promise<SajuActionState> {
  const validated = validateSajuInput(formData);
  if (!validated.ok) {
    return { status: "error", fieldErrors: validated.fieldErrors };
  }

  const cached = await getCachedSaju(validated.input).catch(() => null);
  if (cached) {
    return { status: "ok", result: cached };
  }

  try {
    const result = await generateSaju(validated.input);
    await setCachedSaju(validated.input, result).catch(() => {});
    return { status: "ok", result };
  } catch {
    return { status: "failure" };
  }
}

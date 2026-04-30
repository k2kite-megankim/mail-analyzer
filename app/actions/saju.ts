"use server";

import { validateSajuInput } from "@/services/validate-saju-input";
import { generateSaju } from "@/services/saju-generator";
import type { SajuActionState } from "@/types/saju";

export async function createSaju(
  _prev: SajuActionState,
  formData: FormData,
): Promise<SajuActionState> {
  const validated = validateSajuInput(formData);
  if (!validated.ok) {
    return { status: "error", fieldErrors: validated.fieldErrors };
  }

  try {
    const result = await generateSaju(validated.input);
    return { status: "ok", result };
  } catch {
    return { status: "failure" };
  }
}

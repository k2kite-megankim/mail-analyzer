import { todayKST } from "@/lib/kst";
import type { BirthTime, SajuInput } from "@/types/saju";

const MIN_DATE = "1900-01-01";

export type ValidationResult =
  | { ok: true; input: SajuInput }
  | { ok: false; fieldErrors: Partial<Record<keyof SajuInput, string>> };

export function validateSajuInput(formData: FormData): ValidationResult {
  const birthDate = String(formData.get("birthDate") ?? "").trim();
  const periodRaw = String(formData.get("birthTimePeriod") ?? "").trim();
  const hourRaw = String(formData.get("birthTimeHour") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();

  const fieldErrors: Partial<Record<keyof SajuInput, string>> = {};

  if (!birthDate) {
    fieldErrors.birthDate = "생일 알려줘";
  } else if (birthDate > todayKST()) {
    fieldErrors.birthDate = "미래에서 왔어? 생일 다시 봐";
  } else if (birthDate < MIN_DATE) {
    fieldErrors.birthDate = "생일 다시 확인해봐";
  }

  if (!name) {
    fieldErrors.name = "이름 알려줘";
  } else if (name.length > 10) {
    fieldErrors.name = "이름은 10글자까지";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  let birthTime: BirthTime = null;
  if (periodRaw === "AM" || periodRaw === "PM") {
    const hour = Number(hourRaw);
    if (Number.isInteger(hour) && hour >= 1 && hour <= 12) {
      birthTime = { period: periodRaw, hour };
    }
  }

  return { ok: true, input: { birthDate, birthTime, name } };
}

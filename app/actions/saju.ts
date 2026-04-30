"use server";

import { todayKST } from "@/lib/kst";
import { validateSajuInput } from "@/services/validate-saju-input";
import type { SajuActionState } from "@/types/saju";

const MOCK_BODY = [
  "오늘 사주 개오졌다고 함 ㅋㅋ",
  "동쪽에 럭키비키한 일 생긴다는데 걍 일단 동쪽 가라.",
  "근데 또 너무 기대하진 마셈, 만수르 되진 않아.",
];

export async function createSaju(
  _prev: SajuActionState,
  formData: FormData,
): Promise<SajuActionState> {
  const validated = validateSajuInput(formData);
  if (!validated.ok) {
    return { status: "error", fieldErrors: validated.fieldErrors };
  }

  return {
    status: "ok",
    result: {
      dateKST: todayKST(),
      name: validated.input.name,
      body: MOCK_BODY,
      luckyColor: "형광 핑크",
      todayFood: "마라탕",
      avoid: "카톡 답장 미루기",
      summary: "동쪽 근처 카페 ㄱㄱ",
    },
  };
}

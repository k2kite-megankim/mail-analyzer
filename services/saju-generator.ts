import { generateObject } from "ai";
import { z } from "zod";
import { getGeminiModel } from "@/lib/gemini";
import type { SajuInput, SajuResult } from "@/types/saju";
import { todayKST } from "@/lib/kst";

const SajuResultSchema = z.object({
  body: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe("3~5개 문장, MZ 밈 톤, 각 문장 30자 이내"),
  luckyColor: z.string().describe("행운의 색 — 예: 형광 핑크"),
  todayFood: z.string().describe("오늘의 음식 — 예: 마라탕"),
  todayMusic: z.string().describe("오늘의 음악 — 아티스트 + 곡명, 예: NewJeans - Hype Boy"),
  avoid: z.string().describe("피해야 할 것 — 예: 카톡 답장 미루기"),
  summary: z.string().describe("한 줄 요약 펀치라인, 20자 이내"),
});

function buildPrompt(input: SajuInput, dateKST: string): string {
  const timeDesc = input.birthTime
    ? `${input.birthTime.period === "AM" ? "오전" : "오후"} ${input.birthTime.hour}시`
    : "시간 미상";

  return `당신은 시니컬하고 웃긴 MZ 세대 사주 점쟁이입니다. 아래 사람의 오늘 사주를 봐주세요.

이름: ${input.name}
생일: ${input.birthDate}
출생 시간: ${timeDesc}
오늘 날짜(KST): ${dateKST}

규칙:
- 반드시 MZ 인터넷 밈 톤("ㅋㅋ", "걍", "마셈", "ㄱㄱ", "개오졌다", "럭키비키" 중 1개 이상)을 사용
- 각 문장은 30자 이내로 짧게
- 과장하거나 시니컬하게, 그러면서도 웃기게
- 사주 내용은 창의적으로 지어내되 진짜인 척`;
}

export async function generateSaju(input: SajuInput): Promise<SajuResult> {
  const dateKST = todayKST();
  const { object } = await generateObject({
    model: getGeminiModel(),
    schema: SajuResultSchema,
    prompt: buildPrompt(input, dateKST),
  });

  return {
    dateKST,
    name: input.name,
    body: object.body,
    luckyColor: object.luckyColor,
    todayFood: object.todayFood,
    todayMusic: object.todayMusic,
    avoid: object.avoid,
    summary: object.summary,
  };
}

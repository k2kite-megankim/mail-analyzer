import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { generateSaju } from "./saju-generator";
import type { SajuInput } from "@/types/saju";

vi.mock("ai", () => ({
  generateObject: vi.fn().mockResolvedValue({
    object: {
      body: [
        "오늘 사주 개오졌다고 함 ㅋㅋ",
        "동쪽에 럭키비키한 일 생긴다는데 걍 동쪽 가라.",
        "너무 기대하진 마셈.",
      ],
      luckyColor: "형광 핑크",
      todayFood: "마라탕",
      todayMusic: "NewJeans - Hype Boy",
      avoid: "카톡 답장 미루기",
      summary: "동쪽 카페 ㄱㄱ",
    },
  }),
}));

vi.mock("@ai-sdk/google", () => ({
  createGoogleGenerativeAI: () => () => "mock-model",
}));

const INPUT: SajuInput = {
  birthDate: "1995-05-15",
  birthTime: null,
  name: "메건",
};

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2026, 3, 30, 0, 0, 0)));
});

afterAll(() => {
  vi.useRealTimers();
});

describe("generateSaju", () => {
  it("generateObject 결과를 SajuResult로 변환해 반환한다", async () => {
    const result = await generateSaju(INPUT);

    expect(result.name).toBe("메건");
    expect(result.dateKST).toBe("2026-04-30");
    expect(result.body).toHaveLength(3);
    expect(result.luckyColor).toBeTruthy();
    expect(result.todayFood).toBeTruthy();
    expect(result.todayMusic).toBeTruthy();
    expect(result.avoid).toBeTruthy();
    expect(result.summary).toBeTruthy();
  });

  it("본문이 MZ 밈 키워드를 1개 이상 포함한다", async () => {
    const result = await generateSaju(INPUT);
    const fullText = result.body.join(" ");
    const MZ_KEYWORDS = ["ㅋㅋ", "걍", "마셈", "ㄱㄱ", "개오졌", "럭키비키"];
    expect(MZ_KEYWORDS.some((kw) => fullText.includes(kw))).toBe(true);
  });

  it("generateObject가 throw하면 에러를 전파한다", async () => {
    const { generateObject } = await import("ai");
    vi.mocked(generateObject).mockRejectedValueOnce(new Error("LLM timeout"));

    await expect(generateSaju(INPUT)).rejects.toThrow("LLM timeout");
  });
});

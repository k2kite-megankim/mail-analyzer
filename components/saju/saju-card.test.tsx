import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SajuCard } from "./saju-card";
import type { SajuResult } from "@/types/saju";

const sampleResult: SajuResult = {
  dateKST: "2026-04-30",
  name: "메건",
  body: [
    "오늘 사주 개오졌다고 함 ㅋㅋ",
    "동쪽에 럭키비키한 일 생긴다는데 걍 일단 동쪽 가라.",
    "근데 또 너무 기대하진 마셈.",
  ],
  luckyColor: "형광 핑크",
  todayFood: "마라탕",
  todayMusic: "NewJeans - Hype Boy",
  avoid: "카톡 답장 미루기",
  summary: "동쪽 근처 카페 ㄱㄱ",
};

describe("SajuCard", () => {
  it("헤더에 KST 날짜(M/D) + 이름이 표시된다", () => {
    render(<SajuCard result={sampleResult} />);
    expect(screen.getByText("4/30 사주")).toBeInTheDocument();
    expect(screen.getByText("메건")).toBeInTheDocument();
  });

  it("본문 문장이 모두 표시된다", () => {
    render(<SajuCard result={sampleResult} />);
    expect(screen.getByText(/사주 개오졌다고/)).toBeInTheDocument();
    expect(screen.getByText(/럭키비키/)).toBeInTheDocument();
    expect(screen.getByText(/너무 기대하진/)).toBeInTheDocument();
  });

  it("키워드 칩 3개의 라벨과 값이 모두 표시된다", () => {
    render(<SajuCard result={sampleResult} />);
    expect(screen.getByText(/행운의 색/)).toBeInTheDocument();
    expect(screen.getByText(/형광 핑크/)).toBeInTheDocument();
    expect(screen.getByText(/오늘의 음식/)).toBeInTheDocument();
    expect(screen.getByText(/마라탕/)).toBeInTheDocument();
    expect(screen.getByText(/오늘의 음악/)).toBeInTheDocument();
    expect(screen.getByText(/Hype Boy/)).toBeInTheDocument();
    expect(screen.getByText(/피해야 할 것/)).toBeInTheDocument();
    expect(screen.getByText(/카톡 답장 미루기/)).toBeInTheDocument();
  });

  it("한 줄 요약이 본문과 별도 영역으로 표시된다", () => {
    render(<SajuCard result={sampleResult} />);
    const summary = screen.getByTestId("saju-summary");
    expect(summary).toHaveTextContent("동쪽 근처 카페 ㄱㄱ");
  });
});

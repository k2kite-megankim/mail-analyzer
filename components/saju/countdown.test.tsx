import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { render, screen } from "@testing-library/react";
import { Countdown } from "./countdown";

beforeAll(() => {
  vi.useFakeTimers();
  // KST 10:18 → 13시간 42분 남음
  vi.setSystemTime(new Date(Date.UTC(2026, 3, 30, 1, 18, 0)));
});
afterAll(() => vi.useRealTimers());

describe("Countdown", () => {
  it("다음 KST 자정까지 HH:MM 형식 카운트다운을 표시한다", () => {
    render(<Countdown />);
    const el = screen.getByTestId("countdown");
    expect(el).toHaveTextContent("13:42");
    expect(el).toHaveTextContent("내일 또 봐");
  });
});

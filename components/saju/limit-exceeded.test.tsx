import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LimitExceeded } from "./limit-exceeded";

describe("LimitExceeded", () => {
  it("한도 초과 메시지와 카운트다운이 표시된다", () => {
    render(<LimitExceeded secondsUntilReset={3600 * 13 + 42 * 60} onBack={vi.fn()} />);
    expect(screen.getByText(/오늘은 5명까지만 봤어/)).toBeInTheDocument();
    expect(screen.getByTestId("limit-countdown")).toHaveTextContent("13:42");
  });

  it("'내 사주로 돌아가기' 버튼이 표시된다", () => {
    render(<LimitExceeded secondsUntilReset={3600} onBack={vi.fn()} />);
    expect(screen.getByRole("button", { name: "내 사주로 돌아가기" })).toBeInTheDocument();
  });

  it("'내 사주로 돌아가기' 클릭 시 onBack이 호출된다", async () => {
    const onBack = vi.fn();
    render(<LimitExceeded secondsUntilReset={3600} onBack={onBack} />);
    await userEvent.click(screen.getByRole("button", { name: "내 사주로 돌아가기" }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});

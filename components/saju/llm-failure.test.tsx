import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LlmFailure } from "./llm-failure";

describe("LlmFailure", () => {
  it("실패 메시지와 '다시 시도' 버튼이 표시된다", () => {
    render(<LlmFailure onRetry={vi.fn()} onReset={vi.fn()} />);
    expect(screen.getByText(/사주가 도망갔어요/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다시 시도" })).toBeInTheDocument();
  });

  it("'입력 화면으로' 링크가 표시된다", () => {
    render(<LlmFailure onRetry={vi.fn()} onReset={vi.fn()} />);
    expect(screen.getByRole("button", { name: "입력 화면으로" })).toBeInTheDocument();
  });

  it("'다시 시도' 클릭 시 onRetry가 호출된다", async () => {
    const onRetry = vi.fn();
    render(<LlmFailure onRetry={onRetry} onReset={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("'입력 화면으로' 클릭 시 onReset이 호출된다", async () => {
    const onReset = vi.fn();
    render(<LlmFailure onRetry={vi.fn()} onReset={onReset} />);
    await userEvent.click(screen.getByRole("button", { name: "입력 화면으로" }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});

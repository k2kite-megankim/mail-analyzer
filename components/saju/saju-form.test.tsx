import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SajuForm } from "./saju-form";

describe("SajuForm", () => {
  it("헤더 카피·세 입력 필드·제출 버튼이 모두 표시된다", () => {
    render(<SajuForm action={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "웃긴 사주 ㅋㅋ" })).toBeInTheDocument();
    expect(screen.getByLabelText("태어난 년도")).toBeInTheDocument();
    expect(screen.getByLabelText(/태어난 시간/)).toBeInTheDocument();
    expect(screen.getByLabelText(/이름/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "사주 보기" })).toBeInTheDocument();
  });

  it("시간 period가 '모름'이면 hour 셀렉트가 비활성", () => {
    render(<SajuForm action={vi.fn()} />);

    const hourSelect = screen.getByLabelText("태어난 시 단위");
    expect(hourSelect).toBeDisabled();
  });

  it("period를 오전/오후로 바꾸면 hour 셀렉트가 활성화된다", async () => {
    const user = userEvent.setup();
    render(<SajuForm action={vi.fn()} />);

    const periodSelect = screen.getByLabelText(/태어난 시간/);
    await user.selectOptions(periodSelect, "AM");

    const hourSelect = screen.getByLabelText("태어난 시 단위");
    expect(hourSelect).toBeEnabled();
  });

  it("폼 제출 시 action이 FormData로 호출된다", async () => {
    const user = userEvent.setup();
    const action = vi.fn();
    render(<SajuForm action={action} />);

    await user.type(screen.getByLabelText("태어난 년도"), "1995");
    await user.type(screen.getByLabelText("태어난 월"), "5");
    await user.type(screen.getByLabelText("태어난 일"), "15");
    await user.type(screen.getByLabelText(/이름/), "메건");
    await user.click(screen.getByRole("button", { name: "사주 보기" }));

    expect(action).toHaveBeenCalledOnce();
    const formData = action.mock.calls[0][0] as FormData;
    expect(formData.get("birthYear")).toBe("1995");
    expect(formData.get("birthMonth")).toBe("5");
    expect(formData.get("birthDay")).toBe("15");
    expect(formData.get("name")).toBe("메건");
    expect(formData.get("birthTimePeriod")).toBe("");
  });

  it("errors prop이 주어지면 각 필드 아래에 메시지가 표시된다", () => {
    render(
      <SajuForm
        action={vi.fn()}
        errors={{ birthDate: "미래에서 왔어? 생일 다시 봐", name: "이름은 10글자까지" }}
      />,
    );

    expect(screen.getByText("미래에서 왔어? 생일 다시 봐")).toBeInTheDocument();
    expect(screen.getByText("이름은 10글자까지")).toBeInTheDocument();
    expect(screen.getAllByRole("alert")).toHaveLength(2);
  });

  it("defaultValues prop으로 입력 필드가 미리 채워진다", () => {
    render(
      <SajuForm
        action={vi.fn()}
        defaultValues={{ birthDate: "1995-05-15", name: "메건" }}
      />,
    );

    expect(screen.getByLabelText("태어난 년도")).toHaveValue(1995);
    expect(screen.getByLabelText("태어난 월")).toHaveValue(5);
    expect(screen.getByLabelText("태어난 일")).toHaveValue(15);
    expect(screen.getByLabelText(/이름/)).toHaveValue("메건");
  });
});

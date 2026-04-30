import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSavedInput } from "./use-saved-input";
import type { SajuInput } from "@/types/saju";

const INPUT: SajuInput = { birthDate: "1995-05-15", birthTime: null, name: "메건" };

function makeFormData(overrides: Record<string, string> = {}): FormData {
  const fd = new FormData();
  fd.set("birthDate", "1995-05-15");
  fd.set("birthTimePeriod", overrides.birthTimePeriod ?? "");
  fd.set("birthTimeHour", overrides.birthTimeHour ?? "");
  fd.set("name", overrides.name ?? "메건");
  return fd;
}

beforeEach(() => {
  localStorage.clear();
});

describe("useSavedInput", () => {
  it("hydrate 후 localStorage에 없으면 savedInput은 null", async () => {
    const { result } = renderHook(() => useSavedInput());
    await act(async () => {});
    expect(result.current.hydrated).toBe(true);
    expect(result.current.savedInput).toBeNull();
  });

  it("saveInput 후 savedInput이 채워진다", async () => {
    const { result } = renderHook(() => useSavedInput());
    await act(async () => {});

    act(() => {
      result.current.saveInput(INPUT, makeFormData());
    });

    expect(result.current.savedInput?.name).toBe("메건");
    expect(result.current.savedInput?.birthDate).toBe("1995-05-15");
  });

  it("saveInput 후 다시 mount하면 localStorage에서 복원한다", async () => {
    const { result: r1 } = renderHook(() => useSavedInput());
    await act(async () => {});
    act(() => {
      r1.current.saveInput(INPUT, makeFormData());
    });

    const { result: r2 } = renderHook(() => useSavedInput());
    await act(async () => {});
    expect(r2.current.savedInput?.name).toBe("메건");
  });

  it("clearInput 후 savedInput이 null로 초기화된다", async () => {
    const { result } = renderHook(() => useSavedInput());
    await act(async () => {});
    act(() => {
      result.current.saveInput(INPUT, makeFormData());
    });
    act(() => {
      result.current.clearInput();
    });
    expect(result.current.savedInput).toBeNull();
  });
});

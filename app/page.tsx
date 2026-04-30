"use client";

import { useActionState, useCallback, useEffect, useRef } from "react";
import { createSaju } from "@/app/actions/saju";
import { SajuForm } from "@/components/saju/saju-form";
import { SajuCard } from "@/components/saju/saju-card";
import { LlmFailure } from "@/components/saju/llm-failure";
import { useSavedInput } from "@/hooks/use-saved-input";
import { LimitExceeded } from "@/components/saju/limit-exceeded";
import type { SajuActionState } from "@/types/saju";

const INITIAL: SajuActionState = { status: "idle" };

export default function Page() {
  const [state, action, pending] = useActionState(createSaju, INITIAL);
  const lastFormDataRef = useRef<FormData | null>(null);
  const { savedInput, hydrated, savedFormData, saveInput } = useSavedInput();

  // 재방문: localStorage에 본인 입력이 있으면 즉시 action 재실행 (캐시 hit → 카드)
  useEffect(() => {
    if (hydrated && savedFormData && state.status === "idle") {
      action(savedFormData);
    }
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrappedAction = useCallback(
    (formData: FormData) => {
      lastFormDataRef.current = formData;
      action(formData);
    },
    [action],
  );

  const handleRetry = useCallback(() => {
    if (lastFormDataRef.current) {
      action(lastFormDataRef.current);
    }
  }, [action]);

  const handleReset = useCallback(() => {
    window.location.reload();
  }, []);

  // 폼 제출 성공 시 localStorage 저장
  const handleFormAction = useCallback(
    (formData: FormData) => {
      lastFormDataRef.current = formData;
      action(formData);
    },
    [action],
  );

  // state.ok로 전환되면 입력을 저장 (savedInput이 아직 없을 때)
  useEffect(() => {
    if (state.status === "ok" && lastFormDataRef.current && !savedInput) {
      const fd = lastFormDataRef.current;
      const birthDate = String(fd.get("birthDate") ?? "");
      const name = String(fd.get("name") ?? "");
      if (birthDate && name) {
        saveInput({ birthDate, birthTime: null, name }, fd);
      }
    }
  }, [state.status]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hydrated) return null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      {state.status === "ok" ? (
        <SajuCard result={state.result} />
      ) : state.status === "failure" ? (
        <LlmFailure onRetry={handleRetry} onReset={handleReset} />
      ) : state.status === "rateLimited" ? (
        <LimitExceeded secondsUntilReset={state.secondsUntilReset} onBack={handleReset} />
      ) : (
        <SajuForm
          action={handleFormAction}
          pending={pending}
          errors={state.status === "error" ? state.fieldErrors : undefined}
          defaultValues={
            savedInput
              ? { birthDate: savedInput.birthDate, name: savedInput.name }
              : undefined
          }
        />
      )}
    </main>
  );
}

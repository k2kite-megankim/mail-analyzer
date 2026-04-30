"use client";

import { useActionState, useCallback, useEffect, useRef, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { createSaju } from "@/app/actions/saju";
import { SajuForm } from "@/components/saju/saju-form";
import { SajuCard } from "@/components/saju/saju-card";
import { LlmFailure } from "@/components/saju/llm-failure";
import { LimitExceeded } from "@/components/saju/limit-exceeded";
import { useSavedInput } from "@/hooks/use-saved-input";
import type { SajuActionState } from "@/types/saju";

const INITIAL: SajuActionState = { status: "idle" };

export default function Page() {
  const [state, action, pending] = useActionState(createSaju, INITIAL);
  const lastFormDataRef = useRef<FormData | null>(null);
  const router = useRouter();
  const { savedInput, hydrated, savedFormData, saveInput } = useSavedInput();

  // 재방문: localStorage에 본인 입력이 있으면 즉시 action 재실행 (캐시 hit → 카드)
  useEffect(() => {
    if (hydrated && savedFormData && state.status === "idle") {
      startTransition(() => action(savedFormData));
    }
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleFormAction = useCallback(
    (formData: FormData) => {
      lastFormDataRef.current = formData;
      startTransition(() => action(formData));
    },
    [action],
  );

  const handleRetry = useCallback(() => {
    if (lastFormDataRef.current) {
      startTransition(() => action(lastFormDataRef.current!));
    }
  }, [action]);

  const handleReset = useCallback(() => {
    router.refresh();
  }, [router]);

  // "다른 사주 보기" 모드: 빈 폼으로 전환. 본인 사주와 구분을 위해 별도 상태.
  const [showOtherForm, setShowOtherForm] = useState(false);

  const handleShowOtherForm = useCallback(() => {
    setShowOtherForm(true);
  }, []);

  const handleBackToSelf = useCallback(() => {
    setShowOtherForm(false);
    if (savedFormData) startTransition(() => action(savedFormData));
  }, [savedFormData, action]);

  if (!hydrated) return null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      {state.status === "ok" && !showOtherForm ? (
        // 본인 사주 카드
        <SajuCard result={state.result} onOther={handleShowOtherForm} />
      ) : showOtherForm && state.status === "ok" ? (
        // 다른 사람 사주 카드
        <SajuCard
          result={state.result}
          onOther={handleShowOtherForm}
          onBack={savedInput ? handleBackToSelf : undefined}
        />
      ) : state.status === "failure" ? (
        <LlmFailure onRetry={handleRetry} onReset={handleReset} />
      ) : state.status === "rateLimited" ? (
        <LimitExceeded secondsUntilReset={state.secondsUntilReset} onBack={handleReset} />
      ) : (
        // 입력 폼 (idle / error / showOtherForm)
        <SajuForm
          action={handleFormAction}
          pending={pending}
          errors={state.status === "error" ? state.fieldErrors : undefined}
          defaultValues={
            !showOtherForm && savedInput
              ? { birthDate: savedInput.birthDate, name: savedInput.name }
              : undefined
          }
        />
      )}
    </main>
  );
}

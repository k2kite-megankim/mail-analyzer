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

  // 다른 사주 모드 상태 — useState는 사용 전에 선언
  const [showOtherForm, setShowOtherForm] = useState(false);
  const [otherSubmitted, setOtherSubmitted] = useState(false);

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
      const birthYear = String(fd.get("birthYear") ?? "");
      const birthMonth = String(fd.get("birthMonth") ?? "").padStart(2, "0");
      const birthDay = String(fd.get("birthDay") ?? "").padStart(2, "0");
      const birthDate = birthYear ? `${birthYear}-${birthMonth}-${birthDay}` : "";
      const name = String(fd.get("name") ?? "");
      if (birthDate && name) {
        saveInput({ birthDate, birthTime: null, name }, fd);
      }
    }
  }, [state.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFormAction = useCallback(
    (formData: FormData) => {
      lastFormDataRef.current = formData;
      if (showOtherForm) setOtherSubmitted(true);
      startTransition(() => action(formData));
    },
    [action, showOtherForm],
  );

  const handleRetry = useCallback(() => {
    if (lastFormDataRef.current) {
      startTransition(() => action(lastFormDataRef.current!));
    }
  }, [action]);

  const handleReset = useCallback(() => {
    router.refresh();
  }, [router]);

  const handleShowOtherForm = useCallback(() => {
    setShowOtherForm(true);
    setOtherSubmitted(false);
  }, []);

  const handleBackToSelf = useCallback(() => {
    setShowOtherForm(false);
    setOtherSubmitted(false);
    if (savedFormData) startTransition(() => action(savedFormData));
  }, [savedFormData, action]);

  if (!hydrated) return null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      {pending ? (
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <div className="size-10 animate-spin rounded-full border-4 border-current border-t-transparent" />
          <p className="text-sm font-bold">사주 굴리는 중… ㅋ</p>
        </div>
      ) : state.status === "ok" && !showOtherForm ? (
        <SajuCard result={state.result} onOther={handleShowOtherForm} />
      ) : showOtherForm && otherSubmitted && state.status === "ok" ? (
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

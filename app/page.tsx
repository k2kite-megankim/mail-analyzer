"use client";

import { useActionState, useCallback, useRef } from "react";
import { createSaju } from "@/app/actions/saju";
import { SajuForm } from "@/components/saju/saju-form";
import { SajuCard } from "@/components/saju/saju-card";
import { LlmFailure } from "@/components/saju/llm-failure";
import type { SajuActionState } from "@/types/saju";

const INITIAL: SajuActionState = { status: "idle" };

export default function Page() {
  const [state, action, pending] = useActionState(createSaju, INITIAL);
  const lastFormDataRef = useRef<FormData | null>(null);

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

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      {state.status === "ok" ? (
        <SajuCard result={state.result} />
      ) : state.status === "failure" ? (
        <LlmFailure onRetry={handleRetry} onReset={handleReset} />
      ) : (
        <SajuForm
          action={wrappedAction}
          pending={pending}
          errors={state.status === "error" ? state.fieldErrors : undefined}
        />
      )}
    </main>
  );
}

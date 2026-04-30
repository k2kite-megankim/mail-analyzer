"use client";

import { useActionState } from "react";
import { createSaju } from "@/app/actions/saju";
import { SajuForm } from "@/components/saju/saju-form";
import { SajuCard } from "@/components/saju/saju-card";
import type { SajuActionState } from "@/types/saju";

const INITIAL: SajuActionState = { status: "idle" };

export default function Page() {
  const [state, action, pending] = useActionState(createSaju, INITIAL);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      {state.status === "ok" ? (
        <SajuCard result={state.result} />
      ) : (
        <SajuForm
          action={action}
          pending={pending}
          errors={state.status === "error" ? state.fieldErrors : undefined}
        />
      )}
    </main>
  );
}

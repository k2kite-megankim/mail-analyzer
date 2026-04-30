"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldErrors = {
  birthDate?: string;
  name?: string;
};

type Props = {
  action: (formData: FormData) => void;
  errors?: FieldErrors;
  pending?: boolean;
  defaultValues?: { birthDate?: string; name?: string };
};

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);

function parseBirthDate(dateStr?: string) {
  if (!dateStr) return { year: "", month: "", day: "" };
  const [y, m, d] = dateStr.split("-");
  return { year: y ?? "", month: m ?? "", day: d ?? "" };
}

export function SajuForm({ action, errors, pending, defaultValues }: Props) {
  const [period, setPeriod] = useState<"" | "AM" | "PM">("");
  const defaults = parseBirthDate(defaultValues?.birthDate);
  const monthRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold">웃긴 사주 ㅋㅋ</h1>
        <p className="mt-1 text-xs text-muted-foreground">생일 알려주면 오늘 사주 봐줌</p>
      </header>

      <form action={action} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">생일</Label>
          <div className="flex items-center gap-1.5">
            <Input
              id="birthYear"
              name="birthYear"
              type="number"
              inputMode="numeric"
              placeholder="1995"
              min={1900}
              max={new Date().getFullYear()}
              defaultValue={defaults.year}
              className="w-20 text-center"
              aria-label="태어난 년도"
              id="birthYear"
              aria-invalid={errors?.birthDate ? true : undefined}
              aria-describedby={errors?.birthDate ? "birthDate-error" : undefined}
              onChange={(e) => {
                if (e.target.value.length === 4) monthRef.current?.focus();
              }}
            />
            <span className="text-sm text-muted-foreground">년</span>
            <Input
              ref={monthRef}
              name="birthMonth"
              type="number"
              inputMode="numeric"
              placeholder="05"
              min={1}
              max={12}
              defaultValue={defaults.month}
              className="w-14 text-center"
              id="birthMonth"
              aria-label="태어난 월"
              onChange={(e) => {
                if (e.target.value.length === 2) dayRef.current?.focus();
              }}
            />
            <span className="text-sm text-muted-foreground">월</span>
            <Input
              ref={dayRef}
              name="birthDay"
              type="number"
              inputMode="numeric"
              placeholder="15"
              min={1}
              max={31}
              defaultValue={defaults.day}
              className="w-14 text-center"
              id="birthDay"
              aria-label="태어난 일"
            />
            <span className="text-sm text-muted-foreground">일</span>
          </div>
          {errors?.birthDate && (
            <p id="birthDate-error" className="text-xs font-bold" role="alert">
              {errors.birthDate}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="birthTimePeriod" className="text-xs text-muted-foreground">
            태어난 시간 (모르면 모름 그대로 둬)
          </Label>
          <div className="flex gap-2">
            <select
              id="birthTimePeriod"
              name="birthTimePeriod"
              value={period}
              onChange={(e) => setPeriod(e.target.value as "" | "AM" | "PM")}
              className="flex-[1.2] rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="">모름</option>
              <option value="AM">오전</option>
              <option value="PM">오후</option>
            </select>
            <select
              id="birthTimeHour"
              name="birthTimeHour"
              aria-label="태어난 시 단위"
              disabled={period === ""}
              className="flex-1 rounded-md border bg-background px-3 py-2 text-sm disabled:opacity-50"
              defaultValue=""
            >
              <option value="" disabled>
                —시
              </option>
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {h}시
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name" className="text-xs text-muted-foreground">
            이름 (10자까지)
          </Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="메건"
            defaultValue={defaultValues?.name}
            aria-invalid={errors?.name ? true : undefined}
            aria-describedby={errors?.name ? "name-error" : undefined}
          />
          {errors?.name && (
            <p id="name-error" className="text-xs font-bold" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
          {pending ? "사주 굴리는 중…" : "사주 보기"}
        </Button>
      </form>
    </div>
  );
}

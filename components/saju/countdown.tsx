"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { timeUntilNextMidnightKST } from "@/lib/kst";

function format(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function Countdown() {
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    function tick() {
      const { hours, minutes } = timeUntilNextMidnightKST();
      setDisplay(format(hours, minutes));
    }
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!display) return null;

  return (
    <div
      className="flex items-center gap-1.5 text-xs text-muted-foreground"
      data-testid="countdown"
    >
      <Clock className="size-3" />
      다음 사주까지 {display} · 내일 또 봐
    </div>
  );
}

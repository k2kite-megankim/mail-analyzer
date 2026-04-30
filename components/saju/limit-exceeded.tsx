import { Hourglass, Clock, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DAILY_SAJU_LIMIT } from "@/config/saju";

type Props = {
  secondsUntilReset: number;
  onBack: () => void;
};

function formatHHMM(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function LimitExceeded({ secondsUntilReset, onBack }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <Hourglass className="size-8 text-muted-foreground" />
          <p className="text-base font-bold leading-snug">
            오늘은 {DAILY_SAJU_LIMIT}명까지만 봤어 ㅋㅋ
            <br />
            내일 자정 지나면 또 와
          </p>
          <div
            className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1"
            data-testid="limit-countdown"
          >
            <Clock className="size-3" />
            다음 사주까지 {formatHHMM(secondsUntilReset)}
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button variant="link" onClick={onBack} className="text-muted-foreground">
          <ArrowLeft className="size-3" />
          내 사주로 돌아가기
        </Button>
      </div>
    </div>
  );
}

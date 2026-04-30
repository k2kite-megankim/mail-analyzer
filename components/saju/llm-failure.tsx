import { CloudOff, RefreshCcw, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Props = {
  onRetry: () => void;
  onReset: () => void;
};

export function LlmFailure({ onRetry, onReset }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <CloudOff className="size-8 text-muted-foreground" />
          <p className="text-base font-bold leading-snug">
            사주가 도망갔어요 ㅠ
            <br />
            다시 시도하셈
          </p>
          <Button onClick={onRetry} size="lg" className="mt-2 w-full max-w-[180px]">
            <RefreshCcw className="size-3" />
            다시 시도
          </Button>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button variant="link" onClick={onReset} className="text-muted-foreground">
          <ArrowLeft className="size-3" />
          입력 화면으로
        </Button>
      </div>
    </div>
  );
}

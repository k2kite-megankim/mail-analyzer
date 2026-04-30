import { Palette, Utensils, Music, XCircle, Sparkles, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { formatKstShort } from "@/lib/kst";
import type { SajuResult } from "@/types/saju";
import { Countdown } from "./countdown";

type Props = {
  result: SajuResult;
  onOther?: () => void;
  onBack?: () => void;
};

export function SajuCard({ result, onOther, onBack }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <Card data-testid="saju-card">
        <CardHeader className="flex flex-row items-baseline justify-between border-b pb-3">
          <span className="text-xs text-muted-foreground">{formatKstShort(result.dateKST)} 사주</span>
          <span className="text-sm font-bold">{result.name}</span>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 text-sm leading-relaxed">
            {result.body.map((sentence, i) => (
              <p key={i}>{sentence}</p>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <Palette className="size-3" />
              <span>행운의 색 · {result.luckyColor}</span>
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Utensils className="size-3" />
              <span>오늘의 음식 · {result.todayFood}</span>
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Music className="size-3" />
              <span>오늘의 음악 · {result.todayMusic}</span>
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <XCircle className="size-3" />
              <span>피해야 할 것 · {result.avoid}</span>
            </Badge>
          </div>
          <Separator />
          <p
            data-testid="saju-summary"
            className="text-center text-sm font-bold flex items-center justify-center gap-1"
          >
            <Sparkles className="size-3" />
            {result.summary}
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-3">
        <Countdown />
        <div className="flex gap-4">
          {onOther && (
            <Button variant="link" size="sm" onClick={onOther} className="text-muted-foreground">
              다른 사주 보기
            </Button>
          )}
          {onBack && (
            <Button variant="link" size="sm" onClick={onBack} className="text-muted-foreground font-bold">
              <ArrowLeft className="size-3" />
              내 사주로 돌아가기
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

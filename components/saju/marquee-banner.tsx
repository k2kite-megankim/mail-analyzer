import { cn } from "@/lib/utils";

const ITEMS = [
  "어차피 또 볼 거잖아~",
  "안 믿는다면서 왜 여기 있음?",
  "봐도 안 바뀜 ㅋ",
  "사주가 뭔데 이러고 있어요",
  "오늘도 별로일 예정",
  "맞으면 사주덕 틀리면 내 탓",
  "그래서 또 클릭했잖아",
  "이미 늦었어 들어와버렸잖아",
  "어쩔티비~",
  "뻔히 알면서 봄 ㅎ",
];

const TEXT = ITEMS.join("  ✦  ") + "  ✦  ";

export function MarqueeBanner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden bg-foreground py-1.5 text-background select-none",
        className,
      )}
      aria-hidden
    >
      <div className="flex w-max animate-marquee whitespace-nowrap text-xs font-bold tracking-widest">
        <span>{TEXT}</span>
        <span aria-hidden>{TEXT}</span>
      </div>
    </div>
  );
}

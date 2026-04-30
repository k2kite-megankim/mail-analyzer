import { cn } from "@/lib/utils";

const ITEMS = [
  "어차피 볼 거잖아",
  "ㅋㅋ 맞지",
  "봐도 안 바뀜",
  "그래도 궁금하잖아",
  "사주는 사주야",
  "믿냐?",
  "근데 또 봄",
  "어쩔 ㅋ",
  "오늘도 별로임",
  "그래도 클릭함",
  "ㅋㅋㅋ",
  "안 볼 수가 없지",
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

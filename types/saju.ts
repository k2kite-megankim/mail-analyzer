export type BirthTime = {
  period: "AM" | "PM";
  hour: number;
} | null;

export type SajuInput = {
  birthDate: string;
  birthTime: BirthTime;
  name: string;
};

export type SajuResult = {
  dateKST: string;
  name: string;
  body: string[];
  luckyColor: string;
  todayFood: string;
  todayMusic: string;
  avoid: string;
  summary: string;
};

export type SajuActionState =
  | { status: "idle" }
  | { status: "ok"; result: SajuResult }
  | { status: "error"; fieldErrors: Partial<Record<keyof SajuInput, string>> }
  | { status: "failure" }
  | { status: "rateLimited"; secondsUntilReset: number };

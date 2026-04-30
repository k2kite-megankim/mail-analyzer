# funny-saju 구현 learnings

---
category: code-review
applied: rule
---
## INCR+EXPIRE 분리 패턴은 TOCTOU로 TTL 누락 가능

**상황**: Step 4, code-reviewer Critical 이슈. rate-limit.ts에서 `incr` 후 count===1일 때만 `expire`를 설정.
**판단**: `@upstash/ratelimit`의 `Ratelimit.fixedWindow`로 교체 — 원자적으로 INCR+EXPIRE를 처리. 관련 코드 단순화도 덤.
**다시 마주칠 가능성**: 높음 — Redis로 rate limit을 직접 구현할 때마다 발생. "Redis rate limit은 @upstash/ratelimit 써라"로 일반화 가능.

---
category: code-review
applied: not-yet
---
## x-forwarded-for는 클라이언트가 조작 가능 — x-real-ip를 1순위로

**상황**: Step 4, Critical. getClientIp에서 x-forwarded-for만 읽어 IP 스푸핑으로 rate limit 우회 가능.
**판단**: x-real-ip를 1순위로, x-forwarded-for를 fallback으로. Vercel 배포 환경에 한정.
**다시 마주칠 가능성**: 중간 — IP 기반 인증/limit 구현 시 재발. Cloudflare라면 cf-connecting-ip.

---
category: code-review
applied: not-yet
---
## Upstash SDK get<T>는 내부적으로 JSON 역직렬화 — stringify/parse 불필요

**상황**: Step 4, Important. `set(key, JSON.stringify(result))` + `get<string>` → `JSON.parse` 이중 처리.
**판단**: `get<SajuResult>` + `set(key, result)` 로 SDK 계약 활용. 중복 제거.
**다시 마주칠 가능성**: 중간 — Upstash SDK 처음 쓸 때 흔히 실수.

---
category: code-review
applied: not-yet
---
## useEffect 의존성 억제보다 hydrated useRef 패턴이 더 안전

**상황**: Step 4, Important. page.tsx에서 hydrated effect에 eslint-disable 사용.
**판단**: 이번엔 action이 stable ref라 실제로 안전하지만, 향후 의존성 추가 시 가려질 수 있음. 기록만.
**다시 마주칠 가능성**: 낮음 — 이 패턴은 특정 초기화 로직에만 해당.

이 파일은 `/execute-plan` 진행 중 내린 판단·예상과 달랐던 것·우회·재발 가능성 있는 신호를 기록한다. 자명한 결정은 적지 않는다.

---

---
category: task-ordering
applied: discarded
---
## Task 순서 — plan.md 그대로

**상황**: Step 2, Task 의존성 분석. plan.md의 1→8 순서를 검토.
**판단**: 그대로 진행. 의존성이 plan에 정확히 표시되어 있고(Task 5 → Task 4, Task 6 → Task 5 등) vertical slice가 매 시점 동작하는 상태를 유지함. 재정렬 필요 없음.
**다시 마주칠 가능성**: 낮음 — 이번엔 plan-reviewer가 정합성을 검증한 뒤라 재정렬 사유 없음.

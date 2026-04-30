# 웃긴 사주 (funny-saju) 구현 계획

## 아키텍처 결정

| 결정 | 선택 | 이유 |
|---|---|---|
| LLM provider | Vercel AI SDK + `@ai-sdk/google` (Gemini 2.5 Flash) | 무료 티어, 한국어 톤 OK, Edge runtime 호환. Vercel AI SDK 표준 인터페이스로 추후 provider 교체 비용 낮음 |
| LLM 응답 형식 | `generateObject` + Zod 스키마 (`body`, `luckyColor`, `todayFood`, `avoid`, `summary`) | 구조화 응답 강제. 카드의 본문·칩 3개·한줄요약을 직접 매핑. 파싱 실패 분기 단순 |
| 캐시·rate limit 저장소 | Upstash Redis (Vercel Marketplace) | 무료 티어 10K commands/day. 캐시 + counter 둘 다 정확. Edge runtime 호환 |
| 캐시 키 | `saju:v1:${YYYYMMDD-KST}:${sha256(birthDate\|birthTime\|name)}` | spec 불변규칙 — "같은 입력 + 같은 KST 일자 = 항상 같은 결과". 키에 KST 일자 포함하면 일자 자동 분기 |
| rate limit 키 | `rl:saju:${YYYYMMDD-KST}:${ip}` (TTL = 다음 KST 자정까지) | spec — "IP당 일일 5건". KST 일자 단위 reset |
| 서버 진입점 | Next.js Server Actions (`app/actions/saju.ts`) | Next.js 16 RSC와 자연스럽게 통합. 폼 제출 → 서버 함수 직접 호출. API route 별도 노출 안 함 |
| 런타임 | Edge runtime (`export const runtime = "edge"`) | cold start 짧음. Vercel AI SDK + Upstash REST 둘 다 호환 |
| 본인 입력 저장 | `localStorage` (key: `funny-saju:self`) | spec — 익명·계정 없음. localStorage 차단 시 매번 입력 폼 (시나리오 8) |
| 페이지 라우팅 | 단일 `app/page.tsx` 안에서 상태 분기 (입력 폼 ↔ 카드 ↔ 한도/실패) | 화면 전환 = 같은 페이지의 컨디셔널 렌더링. URL 변경 없음 (캡처해서 공유 시 의미 있는 URL이 필요 없음) |
| 폼 컴포넌트 | shadcn `input` / `select` / `label` / `button` / `field` 조합 | 이미 설치됨. 추가 디자인 시스템 도입 없음 |
| 키워드 칩 | shadcn `badge` 컴포넌트 위에 lucide 아이콘 | 이미 설치됨. variant로 시각 차별화 |

## 인프라 리소스

| 리소스 | 유형 | 선언 위치 | 생성 Task |
|---|---|---|---|
| Upstash Redis (cache + rate limit) | Vercel Marketplace integration | Vercel Dashboard → Storage → Upstash for Redis | Task 4 |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Env var (Edge) | `.env.local` (개발) + Vercel 프로젝트 환경변수 (배포) | Task 3 |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Env var (Edge) | Vercel integration 자동 주입 + 로컬 `.env.local` 미러링 | Task 4 |

## 데이터 모델

### SajuInput
- `birthDate` — `YYYY-MM-DD` (1900-01-01 ~ 오늘 KST, required)
- `birthTime` — `{ period: "AM" | "PM", hour: 1-12 } | null` (optional, null = "모름")
- `name` — string (1~10자, required)

### SajuResult
- `dateKST` — `YYYY-MM-DD` (이 사주가 적용되는 KST 일자)
- `name` — string (헤더용)
- `body` — string[] (본문, 3~5문장)
- `luckyColor` — string (칩 1)
- `todayFood` — string (칩 2)
- `avoid` — string (칩 3)
- `summary` — string (한 줄 요약)

### CacheEntry (Redis)
- key: `saju:v1:${dateKST}:${sha256Hex(birthDate|birthTime|name)}`
- value: `JSON.stringify(SajuResult)`
- TTL: 다음 KST 자정 + 24h (다음날 자정 지나도 잠시 살아 있게 — 동일 일자 내 재호출 안전)

### RateLimitEntry (Redis)
- key: `rl:saju:${dateKST}:${ip}`
- value: 정수 (오늘 신규 LLM 호출 횟수)
- TTL: 다음 KST 자정까지의 초

## 필요 스킬

| 스킬 | 적용 Task | 용도 |
|---|---|---|
| shadcn | Task 1, 2, 6, 7 | 폼·카드·badge 컴포넌트 추가/사용. 새 컴포넌트 도입 전 `bunx --bun shadcn@latest search`로 기존 확인 |
| next-best-practices | Task 1, 3, 5 | RSC 경계, Server Actions, async APIs (cookies/headers는 Promise), Edge runtime 선언, file conventions |
| vercel-react-best-practices | Task 1, 5, 7 | RSC vs CC 분리, useActionState, dynamic import, hydration 비용 최소화 |
| vercel-composition-patterns | Task 1, 7 | 카드 컨테이너 + 헤더/본문/칩/요약 슬롯의 합성. boolean prop proliferation 회피 |
| web-design-guidelines | Task 1, 2, 6, 7 | 폼 라벨 연결, 에러 메시지 aria-live, 카운트다운 알림, 키보드 포커스 흐름 |

## 영향 받는 파일

| 파일 경로 | 변경 유형 | 관련 Task |
|---|---|---|
| `types/saju.ts` | New | Task 1 |
| `lib/kst.ts` | New | Task 1 (KST 일자/자정까지 초 유틸) |
| `lib/gemini.ts` | New | Task 3 (`@ai-sdk/google` 클라이언트 래퍼) |
| `lib/upstash.ts` | New | Task 4 (Redis REST 클라이언트 래퍼) |
| `lib/hash.ts` | New | Task 4 (입력 → cache key 해시) |
| `services/saju-generator.ts` | New | Task 3 (프롬프트 + `generateObject` + Zod) |
| `services/saju-cache.ts` | New | Task 4 (캐시 read/write) |
| `services/rate-limit.ts` | New | Task 6 (Redis INCR + EXPIRE) |
| `app/actions/saju.ts` | New | Task 1 (mock) → Task 3 (실 LLM) → Task 4 (캐시 우선) → Task 6 (rate limit) |
| `app/page.tsx` | Modify | Task 1, 3, 5, 6, 7 |
| `app/globals.css` | Modify | Task 1 (필요 시 wireframe의 `--w-*` 톤만 차용, 시각 디자인은 별도) |
| `components/saju/saju-form.tsx` | New | Task 1, 2 |
| `components/saju/saju-card.tsx` | New | Task 1, 7 |
| `components/saju/limit-exceeded.tsx` | New | Task 6 |
| `components/saju/llm-failure.tsx` | New | Task 3 |
| `components/saju/countdown.tsx` | New | Task 7 (Client Component, KST 자정까지 분 단위 갱신) |
| `hooks/use-saved-input.ts` | New | Task 5 |
| `e2e/saju.spec.ts` | New | Task 8 |
| `vitest.setup.ts` | Modify (필요 시) | Task 3, 4, 6 (LLM/Redis mock 셋업) |
| `.env.local.example` | New | Task 3, 4 |

## Tasks

### Task 1: 입력 폼 + 정적 사주 카드 (mock 응답)

- **담당 시나리오**: Scenario 1 (시각·흐름만, LLM·캐시·검증 제외)
- **크기**: M (5 파일)
- **의존성**: None
- **참조**:
  - shadcn — `input`, `select`, `label`, `button`, `field`, `card`, `badge` 활용
  - next-best-practices — Server Actions, `app/page.tsx` RSC 기본
  - vercel-composition-patterns — 카드 합성
  - wireframe.html — 화면 0(폼), 화면 2(카드/본인)
- **구현 대상**:
  - `types/saju.ts`
  - `lib/kst.ts`
  - `app/actions/saju.ts` (입력 받아 hardcoded `SajuResult` 반환)
  - `app/page.tsx` (`useActionState`로 폼 제출 → 결과 분기 렌더)
  - `components/saju/saju-form.tsx` + `.test.tsx`
  - `components/saju/saju-card.tsx` + `.test.tsx`
- **수용 기준**:
  - [x] 빈 화면에 헤더("웃긴 사주 ㅋㅋ"), 생일/시간/이름 필드, "사주 보기" 버튼이 표시된다
  - [x] 유효한 입력(생일=1995-05-15, 시간="모름", 이름="메건") + 제출 → 카드가 표시된다 (분기 통합은 Task 8 E2E에서 회귀 검증)
  - [x] 카드 헤더에 "오늘 KST 날짜(M/D) 사주 — 메건" 형식의 텍스트가 보인다
  - [x] 카드에 본문 3~5개 문장이 보인다 (mock 응답 그대로)
  - [x] 카드에 "행운의 색", "오늘의 음식", "피해야 할 것" 라벨이 붙은 칩 3개가 보인다
  - [x] 카드 마지막에 한 줄 요약이 본문과 시각적으로 구분돼 보인다
  - 카운트다운·"다른 사주 보기"·"내 사주로 돌아가기" 등 카드 외부 영역은 Task 7에서 추가 — 현재는 정적 플레이스홀더 또는 미존재 상태로 둔다
- **검증**:
  - `bun run test -- saju-form saju-card`
  - `bun run build`
  - Browser MCP — `localhost:3000` 접속, 폼 제출, 카드 시각 캡처 → `artifacts/funny-saju/evidence/task-1-card.png`

### Task 2: 입력 검증 + 에러 표시

- **담당 시나리오**: Scenario 5
- **크기**: S (1 파일 수정 + 테스트)
- **의존성**: Task 1 (폼 컴포넌트)
- **참조**:
  - web-design-guidelines — 에러 aria-live, 라벨 연결
  - wireframe.html — 화면 1(폼/에러)
- **구현 대상**:
  - `components/saju/saju-form.tsx` (검증 로직 추가, useActionState 에러 분기)
  - `components/saju/saju-form.test.tsx` (확장)
- **수용 기준**:
  - [x] 생일 비워서 제출 → "생일 알려줘" 메시지가 생일 필드 아래 표시된다
  - [x] 미래 날짜(예: 2099-01-01) 제출 → "미래에서 왔어? 생일 다시 봐" 메시지가 표시된다
  - [x] 1900-01-01 이전 생일 제출 → "생일 다시 확인해봐" 메시지가 표시된다
  - [x] 이름 빈 문자열 제출 → "이름 알려줘" 메시지가 이름 필드 아래 표시된다
  - [x] 11자 이름(예: "이름이너무길면이런식") 제출 → "이름은 10글자까지" 메시지가 표시된다
  - [x] 시간 "모름" 선택 후 정상 입력 → 카드가 정상 표시된다 (시간은 선택 항목)
  - [x] 검증 실패 시 폼은 유지되고 카드는 표시되지 않는다
- **검증**:
  - `bun run test -- saju-form validate-saju-input`

---

### Checkpoint: Tasks 1-2 이후
- [ ] `bun run test` 모두 통과
- [ ] `bun run build` 성공
- [ ] 브라우저에서 입력 폼 → 검증 → mock 카드까지 end-to-end 확인 (Browser MCP)

---

### Task 3: Gemini 실호출 + LLM 실패 fallback

- **담당 시나리오**: Scenario 1 (실응답으로 완성), Scenario 7
- **크기**: M (4 파일)
- **의존성**: Task 1 (action 시그니처), Task 2 (검증된 입력만 LLM 호출)
- **참조**:
  - next-best-practices — Edge runtime, env 접근, error boundary
  - Vercel AI SDK 문서 — `generateObject` + Zod schema
  - https://sdk.vercel.ai/providers/ai-sdk-providers/google-generative-ai
- **구현 대상**:
  - `lib/gemini.ts` (`createGoogleGenerativeAI` 클라이언트)
  - `services/saju-generator.ts` (MZ 톤 시스템 프롬프트 + `generateObject` + Zod)
  - `app/actions/saju.ts` (mock 제거 → `saju-generator` 호출, try/catch fallback)
  - `components/saju/llm-failure.tsx` + `.test.tsx`
  - `app/page.tsx` (실패 결과 분기 렌더)
  - `.env.local.example` (`GOOGLE_GENERATIVE_AI_API_KEY=`)
- **수용 기준**:
  - [ ] 정상 입력 제출 → Gemini가 호출되고 카드가 표시된다 (테스트는 LLM mock으로 결정적 출력)
  - [ ] 카드 본문이 3~5문장이며 MZ 밈 톤 키워드("ㅋㅋ" 또는 "걍" 또는 "마셈" 또는 "ㄱㄱ" 중 1개 이상)를 포함한다
  - [ ] 키워드 칩 3개의 라벨이 정확히 "행운의 색", "오늘의 음식", "피해야 할 것"이고 각 값은 비어 있지 않다
  - [ ] LLM 호출이 throw → "사주가 도망갔어요 ㅠ 다시 시도하셈" 메시지와 "다시 시도" 버튼이 표시된다
  - [ ] "다시 시도" 클릭 → 같은 입력으로 LLM이 재호출된다
  - [ ] LLM 실패 화면에 "입력 화면으로" 링크가 표시되고, 클릭 시 입력 폼 화면으로 전환된다 (입력 폼은 빈 상태가 아니라 직전 입력 값이 유지된다)
- **검증**:
  - `bun run test -- saju-generator llm-failure page`
  - `bun run build`

### Task 4: Upstash 캐시 (같은 입력 = 같은 사주)

- **담당 시나리오**: 불변규칙 — "같은 입력 + 같은 KST 일자 = 같은 결과"
- **크기**: M (4 파일)
- **의존성**: Task 3 (LLM 호출 흐름)
- **참조**:
  - next-best-practices — Edge runtime, env, async APIs
  - Upstash Redis REST 문서 — `@upstash/redis`
  - https://upstash.com/docs/redis/sdks/ts/getstarted
- **인프라 셋업 (수동)**: Vercel Dashboard → Storage → Upstash for Redis 연결 → 환경변수 자동 주입. 로컬 `.env.local`에 미러링.
- **구현 대상**:
  - `lib/upstash.ts` (`Redis.fromEnv()` 래퍼)
  - `lib/hash.ts` (sha256 hex)
  - `services/saju-cache.ts` (`get(key)`, `set(key, value, ttlSec)`)
  - `app/actions/saju.ts` (LLM 호출 전 cache hit 체크 → miss면 호출 후 set)
  - `.env.local.example` 업데이트
- **수용 기준**:
  - [ ] 같은 (생일, 시간, 이름) 입력을 같은 KST 일자에 두 번 제출 → 두 번째 제출에서 LLM이 호출되지 않고 카드의 본문·칩·요약이 첫 번째와 글자 단위로 동일하다
  - [ ] 다음 KST 일자로 시간을 mock한 뒤 같은 입력 제출 → LLM이 다시 호출되고 새 카드가 표시된다
  - [ ] LLM 호출 실패 시 캐시에 결과가 저장되지 않는다 (실패 결과를 캐시하면 다음 호출도 같이 실패하므로) — `saju-cache.test.ts`의 "set is not called when generator throws" 케이스로 검증
  - [ ] Redis에 저장된 캐시 키 문자열을 조회하면 원본 생일 문자열·이름이 그대로 노출되지 않는다 (해시된 키만 노출 — 프라이버시 불변 규칙)
- **검증**:
  - `bun run test -- saju-cache saju-generator hash`
  - `bun run build`

---

### Checkpoint: Tasks 3-4 이후
- [ ] 실 Gemini 호출 → 카드 렌더 end-to-end 동작
- [ ] 같은 입력 두 번 제출 시 LLM 호출 1회만 (네트워크 탭 또는 LLM mock 호출 카운트로 확인)
- [ ] LLM 실패 → fallback UI 표시
- [ ] `bun run test`, `bun run build` 모두 통과

---

### Task 5: localStorage 입력 저장 + 재방문 즉시 카드

- **담당 시나리오**: Scenario 2, Scenario 3, Scenario 8
- **크기**: M (3 파일)
- **의존성**: Task 4 (캐시가 있어야 재방문 시 즉시 카드 보임)
- **참조**:
  - vercel-react-best-practices — Client Component 최소화, hydration 안전
  - next-best-practices — async cookies/headers (사용 시)
- **구현 대상**:
  - `hooks/use-saved-input.ts` (`localStorage` read/write, hydration-safe)
  - `app/page.tsx` (저장된 입력 있으면 즉시 server action 호출 → 캐시 hit으로 카드 표시)
  - `components/saju/saju-form.tsx` (제출 성공 시 입력을 localStorage에 저장)
- **수용 기준**:
  - [ ] 시나리오 1 흐름 후 페이지를 닫고 같은 KST 일자에 다시 접속 → 입력 폼이 표시되지 않고 시나리오 1과 동일한 카드가 즉시 표시된다
  - [ ] 시나리오 1 후 KST 자정을 지난 시점으로 시간을 mock하고 다시 접속 → 입력 폼 없이 새 본문의 카드가 표시된다 (헤더 날짜는 새 KST 일자)
  - [ ] 위 항목 — 새 카드의 본문이 시나리오 1 카드 본문과 글자 단위로 다르고, LLM mock 호출 카운트가 1 증가했음 (새 KST 일자 = 신규 호출 발생)
  - [ ] localStorage 쓰기를 차단한 상태에서 입력 제출 → 카드가 정상 표시된다
  - [ ] localStorage 차단 환경에서 재접속 → 입력 폼이 다시 표시된다
  - [ ] localStorage 차단 환경에서 같은 입력 재제출 → 같은 KST 일자에는 시나리오 1과 동일한 카드 (서버 캐시 효과)
- **검증**:
  - `bun run test -- use-saved-input page`
  - `bun run build`

### Task 6: rate limit + 한도 초과 UI

- **담당 시나리오**: Scenario 6
- **크기**: M (4 파일)
- **의존성**: Task 4 (Upstash 클라이언트), Task 5 (본인 사주는 캐시라 영향 없음을 검증하기 위해)
- **참조**:
  - next-best-practices — `headers()` Promise (Next.js 16) → `x-forwarded-for` IP 추출
  - https://upstash.com/docs/redis/sdks/ts/commands/incr
- **구현 대상**:
  - `services/rate-limit.ts` (`incrementAndCheck(ip, limit, ttlSec)` — INCR + EXPIRE 묶음)
  - `app/actions/saju.ts` (cache miss 분기에서 LLM 호출 직전에 rate limit 체크. cache hit은 한도 카운트에 포함 안 함)
  - `components/saju/limit-exceeded.tsx` + `.test.tsx`
  - `app/page.tsx` (한도 초과 결과 분기 렌더)
- **수용 기준**:
  - [ ] 같은 IP에서 본인 입력 외에 5명의 새로운 입력을 차례로 제출 → 5번째까지는 카드가 정상 표시된다
  - [ ] 같은 IP에서 6번째 새 입력 제출 → 카드 대신 "오늘은 5명까지만 봤어 ㅋㅋ 내일 자정 지나면 또 와" 메시지가 표시된다
  - [ ] 한도 초과 메시지에 "다음 사주까지 HH:MM" 형식의 카운트다운 텍스트가 함께 표시된다
  - [ ] 한도 초과 상태에서 본인 사주(이미 캐시됨)에 접근 → 정상 카드가 표시된다
  - [ ] 한도 초과 상태에서 이미 본 다른 사주를 같은 입력으로 재요청 → 캐시에서 정상 카드가 표시된다 (rate limit은 신규 호출만 카운트)
  - [ ] 본인 사주의 최초 신규 호출(cache miss) 1회는 rate limit 카운터에 포함되지 않는다 — 본인 1회 + 다른 사람 5명을 모두 cache miss로 호출해도 한도 초과 발생 X
  - [ ] 한도 초과 화면에 "내 사주로 돌아가기" 링크가 표시되고, 클릭 시 본인 사주 카드(시나리오 2와 동일)가 표시된다
  - [ ] 다음 KST 일자로 시간 mock 후 신규 입력 제출 → 정상 카드가 표시된다 (한도 reset)
- **검증**:
  - `bun run test -- rate-limit limit-exceeded`
  - `bun run build`

### Task 7: 카운트다운 + "다른 사주 보기" + "내 사주로 돌아가기"

- **담당 시나리오**: Scenario 4, Scenario 1/2/3 마무리(카드 외부 영역)
- **크기**: M (3 파일)
- **의존성**: Task 5 (본인 사주 식별이 필요)
- **참조**:
  - vercel-react-best-practices — Client Component는 카운트다운 한정
  - vercel-composition-patterns — 카드 외부 영역 슬롯
  - wireframe.html — 화면 2, 3
- **구현 대상**:
  - `components/saju/countdown.tsx` (Client Component, `setInterval`로 분 단위 갱신, KST 자정까지 HH:MM)
  - `components/saju/saju-card.tsx` (수정 — 카드 외부 슬롯에 카운트다운 + 링크)
  - `app/page.tsx` (수정 — "다른 사주 보기" 클릭 시 빈 폼 모드, 결과 화면에서 "내 사주로 돌아가기" 표시 분기)
- **수용 기준**:
  - [ ] 모든 카드 화면 하단에 "다음 사주까지 HH:MM" 형식의 카운트다운과 "내일 또 봐" 텍스트가 표시된다
  - [ ] 모든 카드 화면 하단에 "다른 사주 보기" 링크가 표시된다
  - [ ] "다른 사주 보기" 클릭 → 입력 폼이 빈 상태로 표시된다 (저장된 본인 입력은 유지됨)
  - [ ] 새 입력 제출 후 카드 화면에 "내 사주로 돌아가기" 링크가 추가로 표시된다
  - [ ] "내 사주로 돌아가기" 클릭 → 본인 사주 카드(시나리오 2와 동일)가 표시된다
  - [ ] 본인 사주 카드에는 "내 사주로 돌아가기" 링크가 표시되지 않는다
- **검증**:
  - `bun run test -- countdown saju-card page`
  - `bun run build`

### Task 8: E2E 통합 검증

- **담당 시나리오**: 전 시나리오 통합 + 불변 규칙(표시·일관성·프라이버시)
- **크기**: M (1 spec 파일)
- **의존성**: Tasks 1-7
- **참조**:
  - 프로젝트 `playwright.config.ts`
  - spec.md 시나리오 1~8
- **구현 대상**:
  - `e2e/saju.spec.ts` (Playwright)
- **수용 기준**:
  - [ ] 시나리오 1 happy path: 빈 컨텍스트 → 폼 입력 → 카드 표시 (헤더·본문·칩 3개·요약·카운트다운 모두 보임)
  - [ ] 시나리오 2: 시나리오 1 후 재접속 → 입력 폼 없이 같은 카드
  - [ ] 시나리오 4: "다른 사주 보기" → 새 입력 → 새 카드 + "내 사주로 돌아가기" → 본인 카드 복귀
  - [ ] 시나리오 5: 미래 날짜 + 11자 이름 동시 → 두 에러 메시지 동시 표시, 카드 미표시
  - [ ] 시나리오 6: 5건 신규 입력 후 6번째 → 한도 초과 메시지 + 카운트다운 표시
  - [ ] 시나리오 7: LLM 호출 실패 mock → fallback 메시지 + "다시 시도" 버튼
  - [ ] 시나리오 8: Playwright `context.addInitScript`로 localStorage 차단 → 입력 → 카드 정상 → 재접속 시 입력 폼 다시 보임 → 같은 입력 재제출 시 같은 카드 (서버 캐시 효과)
  - [ ] 불변 규칙 — 모든 시나리오에서 회원가입/로그인 UI가 노출되지 않는다
  - [ ] 불변 규칙 — 모바일 viewport 360x640에서 카드가 세로 스크롤 없이 한 화면에 들어간다 (Playwright `viewport: { width: 360, height: 640 }` + 카드 bounding box 측정)
- **검증**:
  - `bun run test:e2e`

---

### Checkpoint: 전체 완료
- [ ] `bun run test` 모두 통과
- [ ] `bun run test:e2e` 모두 통과
- [ ] `bun run build` 성공
- [ ] Vercel preview 배포에서 `/`에 접근, 시나리오 1·4·6·7을 손으로 한 번 검증

---

## 미결정 항목

- **카드 시각 디자인 디테일** — 색상 팔레트·폰트·배경 무드. wireframe의 `--w-*` 톤은 와이어 검증용이므로 실제 디자인은 Task 1·7 진행 중 사용자 피드백으로 좁힘.
- **모바일 360px 폭에서 카드가 잘림 없이 들어가는 임계 콘텐츠 길이** — LLM 출력 길이가 가변이라 본문이 길게 나오면 잘릴 가능성. 시스템 프롬프트에 "각 문장은 한국어 기준 30자 이내, 본문 합계 200자 이내" 같은 제약을 둘지 Task 3에서 첫 결과 보고 결정.
- **카드 캡처용 OG 이미지(`next/og`) 추가 여부** — spec에서는 "캡처할 만한 카드"가 핵심이지만 OG 이미지는 공유 버튼 부재로 직접 이득 없음. 현재 plan에서는 제외, 사용자 피드백 후 별도 feature로.

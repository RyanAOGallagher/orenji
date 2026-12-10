# 🍊 Orenji (오렌지)

[English](README.md)

**오렌지 주변에 아무거나 그려 보세요. AI가 그 오렌지가 실제로 얼마나 큰지 알려 줍니다.**

플레이: https://orenji-game.vercel.app

캔버스에는 크기 기준이 되는 오렌지가 하나 놓여 있습니다. 옆에 졸라맨을 그리면 오렌지는 비치볼이 되고, 고층 빌딩을 그리면 행성이 됩니다. AI가 낙서를 보고 무엇이 그려져 있는지 판단한 뒤, 오렌지가 얼마나 커야 하는지 계산하고, 무덤덤한 말투로 이유를 설명해 줍니다. 모든 그림은 "가장 큰 오렌지" 리더보드에 올라갑니다.

한국의 술자리 게임 **오렌지 게임**에서 영감을 받았습니다. 차례가 올 때마다 앞사람보다 더 큰 오렌지를 만들어야 하는 바로 그 게임입니다.

## AI는 이렇게 작동합니다

1. **그림을 Gemini에게 보냅니다.** 캔버스를 512×512 PNG로 내보내 Supabase Edge Function(`estimate`)으로 보내면, 함수가 구조화된 출력 스키마와 함께 **Gemini 4 Hydrogen**(thinking 끔, 약 3~4초)을 호출합니다.
2. **측정은 모델이, 계산은 코드가 합니다.** Gemini가 오렌지 크기를 직접 추측하지 않습니다. 그림 속 물체마다 다음을 돌려줍니다.
   - 무엇이라고 생각하는지 (`name`)
   - 몇 픽셀 크기인지 (`size_px`)
   - 실제로 보통 얼마나 큰지 (`typical_m`)

   오렌지는 정확히 61px이므로, 물체 하나하나가 `오렌지 = typical_m × 61 / size_px`라는 추정치를 줍니다.
3. **한 번의 오판으로 결과가 무너지지 않습니다.** 최종 크기는 추정치들의 로그 공간 중앙값이라, 물체 하나를 잘못 읽어도 결과가 몇 자릿수씩 튀지 않습니다. 아무것도 그리지 않으면 평범한 8cm 오렌지입니다.
4. **항상 하나의 해석을 고릅니다.** 프롬프트는 모양과 오렌지 대비 크기에 맞는 가장 평범한 사물을 고르게 하고(짧은 선은 고층 빌딩이 아니라 연필), 그림 속 글자는 무시하게 하며, 한두 문장의 담백하고 가족 친화적인 설명을 쓰게 합니다.
5. **모델의 출력은 믿지 않고 검증합니다.** 저장하거나 보여 주기 전에 JSON의 형태를 확인하고 길이를 자릅니다.

## Supabase로 만들었습니다

| 구성 요소 | 하는 일 |
|---|---|
| **익명 로그인** | 모든 플레이어에게 보이지 않는 계정을 만들어, 가입 화면 없이도 그림의 주인을 정합니다. |
| **Edge Function** (`estimate`) | 플레이어를 확인하고, Gemini를 호출하고, PNG를 업로드하고, 리더보드에 행을 추가합니다. 모두 서버에서 처리하므로 Gemini 키는 브라우저에 노출되지 않습니다. |
| **Storage** (`drawings` 버킷) | 리더보드용 그림을 모두 저장합니다. |
| **Postgres + RLS** (`drawings` 테이블) | 리더보드는 누구나 읽을 수 있습니다. 추가는 Edge Function만 할 수 있습니다. 플레이어는 자기 기록의 이름만 바꿀 수 있고 다른 값은 바꿀 수 없으며, 이는 컬럼 권한과 소유자 정책으로 강제됩니다. |

모든 그림은 무작위 이름(500가지 조합, 예: "Zesty Kumquat")으로 자동 등록되며, 결과 카드에서 이름을 바꿀 수 있습니다.

## 기술 스택

React 19 + Vite + Tailwind 4, Vercel 배포. 인증, 데이터베이스, 스토리지, Edge Function은 Supabase. 판정은 Gemini 4 Hydrogen.

## 로컬에서 실행하기

```sh
pnpm install
# .env.local
#   VITE_SUPABASE_URL=https://<project>.supabase.co
#   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
pnpm dev
```

백엔드 (Supabase CLI 필요, 프로젝트에 연결된 상태):

```sh
supabase db push                                   # 테이블, 버킷, 정책
supabase secrets set GEMINI_API_KEY=...            # Edge Function이 사용
supabase functions deploy estimate --no-verify-jwt # 플레이어 토큰은 함수가 직접 확인
```

## 폴더 구조

```
src/
  main.tsx         그리기 화면, 결과 카드, 라우터
  Home.tsx         랜딩 페이지
  Leaderboard.tsx  가장 큰 오렌지 목록, 누르면 그림 전체 보기
  verdict.ts       크기 계산 + 출력 검증 (Edge Function과 공유)
supabase/
  functions/estimate/  Gemini 호출, 프롬프트, 저장
  migrations/          테이블, 버킷, 정책
```

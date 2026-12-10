# 🍊 Orenji

[한국어](README.ko.md)

**Draw anything around the orange. The AI tells you how big it really is.**

Play: https://orenji-game.vercel.app

A fixed orange sits on the canvas as a scale reference. Draw a stick figure next to it and the orange becomes a beach ball. Draw a skyscraper and it becomes a planet. The AI looks at your doodle, decides what everything is, works out how big the orange must be, and explains itself in a dry, deadpan voice. Every drawing lands on a shared leaderboard of the biggest oranges.

Inspired by the Korean party game 오렌지 게임 (the orange game), where each player has to make the orange bigger than the last.

## How the AI works

1. **The drawing goes to Gemini.** The canvas is exported as a 512×512 PNG and sent to a Supabase Edge Function (`estimate`), which calls **Gemini 4 Hydrogen** (thinking off, ~3–4 s) with a structured-output schema.
2. **The model measures, the code does the maths.** Gemini doesn't guess the orange's size directly. For each thing it sees in the drawing it returns:
   - what it thinks it is (`name`)
   - how many pixels it spans (`size_px`)
   - its typical real-world size (`typical_m`)

   The orange is exactly 61 px wide, so each object implies `orange = typical_m × 61 / size_px`.
3. **One bad guess can't wreck it.** The final size is the median of those estimates in log space, so a single misread object can't swing the answer by orders of magnitude. A blank canvas is just an ordinary 8 cm orange.
4. **It commits to a reading.** The prompt asks the model to always pick the most ordinary thing that fits a shape *and* its size next to an orange (a short line is a pencil, not a skyscraper), to ignore written words, and to explain itself in one or two wry, family-friendly sentences.
5. **Untrusted output is validated.** The model's JSON is shape-checked and clipped before anything is saved or shown.

## Built with Supabase

| Piece | What it does |
|---|---|
| **Anonymous auth** | Every player gets a silent account, so drawings have an owner without a sign-up screen. |
| **Edge Function** (`estimate`) | Verifies the player, calls Gemini, uploads the PNG and inserts the leaderboard row, all server-side. The Gemini key never reaches the browser. |
| **Storage** (`drawings` bucket) | Holds every drawing for the leaderboard. |
| **Postgres + RLS** (`drawings` table) | Anyone can read the leaderboard. Only the Edge Function can insert. Players can rename their own entry and change nothing else, enforced by a column grant plus an owner policy. |

Every drawing is posted automatically under a random name (500 combos, e.g. "Zesty Kumquat"); players can rename it from the result card.

## Stack

React 19 + Vite + Tailwind 4, deployed on Vercel. Supabase for auth, database, storage and the Edge Function. Gemini 4 Hydrogen for the judging.

## Run it locally

```sh
pnpm install
# .env.local
#   VITE_SUPABASE_URL=https://<project>.supabase.co
#   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
pnpm dev
```

Backend (needs the Supabase CLI, linked to your project):

```sh
supabase db push                                   # table, bucket, policies
supabase secrets set GEMINI_API_KEY=...            # used by the Edge Function
supabase functions deploy estimate --no-verify-jwt # checks the player's token itself
```

## Layout

```
src/
  main.tsx         draw screen, result card, router
  Home.tsx         landing page
  Leaderboard.tsx  biggest oranges, tap for the full drawing
  verdict.ts       size maths + output validation (shared with the Edge Function)
supabase/
  functions/estimate/  Gemini call, prompt, save
  migrations/          table, bucket, policies
```

import { createClient } from 'npm:@supabase/supabase-js@2';
import { parseVerdict, type JudgeResponse } from '../../../src/verdict.ts';
import { PROMPT, SCHEMA } from './prompt.ts';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, apikey, content-type',
};
// A 512 px line drawing is ~10-100 KB of base64; anything far bigger is not from our canvas.
const MAX_IMAGE_CHARS = 1_500_000;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const ADJ = [
  'Juicy', 'Sneaky', 'Zesty', 'Tiny', 'Mighty', 'Sleepy', 'Fancy', 'Bouncy', 'Sour', 'Sunny',
  'Giant', 'Cheeky', 'Peeled', 'Wobbly', 'Shiny', 'Grumpy', 'Jolly', 'Spicy', 'Brave', 'Fuzzy',
];
// 20 x 25 = 500 names, all within the 20-character nick limit.
const FRUIT = [
  'Orange', 'Tangerine', 'Mandarin', 'Satsuma', 'Pomelo', 'Kumquat', 'Yuzu', 'Clementine', 'Lemon', 'Lime',
  'Grapefruit', 'Citron', 'Navel', 'Hallabong', 'Bergamot', 'Blood Orange', 'Mango', 'Peach', 'Apricot', 'Papaya',
  'Melon', 'Pumpkin', 'Persimmon', 'Carrot', 'Sudachi',
];
const any = (a: string[]) => a[Math.floor(Math.random() * a.length)];

const json = (body: JudgeResponse, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json' } });

const KOREAN =
  '\n\nWrite orange_is and reasoning in natural, friendly Korean (해요체), keeping the same dry, deadpan tone. Object names can stay in English.';

const callGemini = (image: string, prompt: string) =>
  fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent', {
    method: 'POST',
    headers: { 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY')!, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/png', data: image } }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: SCHEMA,
        temperature: 0.4,
        thinkingConfig: { thinkingBudget: 0 }, // thinking off: ~3-4 s instead of ~5-7 s, same verdicts in testing
      },
    }),
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  const { data: auth } = await db.auth.getUser(token);
  if (!auth.user) return json({ status: 'error', message: 'Sign-in failed. Reload and try again.' }, 401);

  const body = await req.json().catch(() => null);
  const image = body?.image;
  const prompt = body?.lang === 'ko' ? PROMPT + KOREAN : PROMPT;
  if (typeof image !== 'string' || image.length > MAX_IMAGE_CHARS || !BASE64.test(image))
    return json({ status: 'error', message: 'Invalid drawing' }, 400);

  try {
    let res = await callGemini(image, prompt);
    if (res.status === 429 || res.status >= 500) res = await callGemini(image, prompt); // one retry for Gemini's occasional 503
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
    const verdict = parseVerdict(text);
    if (!verdict) throw new Error(`Unparseable verdict: ${text.slice(0, 300)}`);

    const id = crypto.randomUUID();
    const imagePath = `${auth.user.id}/${id}.png`;
    const png = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
    const up = await db.storage.from('drawings').upload(imagePath, png, { contentType: 'image/png' });
    if (up.error) throw up.error;
    const nick = `${any(ADJ)} ${any(FRUIT)}`;
    const ins = await db.from('drawings').insert({
      id,
      user_id: auth.user.id,
      nick,
      diameter_m: verdict.diameterMeters,
      reasoning: verdict.reasoning,
      image_path: imagePath,
    });
    if (ins.error) throw ins.error;
    return json({ status: 'ok', verdict, id, nick });
  } catch (error) {
    console.error('Judge failed:', error);
    return json({ status: 'error', message: 'The judge is stumped right now. Try again in a moment.' }, 502);
  }
});

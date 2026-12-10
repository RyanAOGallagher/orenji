import { parseVerdict, type JudgeResponse } from '../../../src/verdict.ts';
import { PROMPT, SCHEMA } from './prompt.ts';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, apikey, content-type',
};
// A 512 px line drawing is ~10-100 KB of base64; anything far bigger is not from our canvas.
const MAX_IMAGE_CHARS = 1_500_000;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const json = (body: JudgeResponse, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json' } });

const callGemini = (image: string) =>
  fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', {
    method: 'POST',
    headers: { 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY')!, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: 'image/png', data: image } }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.4 },
    }),
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const body = await req.json().catch(() => null);
  const image = body?.image;
  if (typeof image !== 'string' || image.length > MAX_IMAGE_CHARS || !BASE64.test(image))
    return json({ status: 'error', message: 'Invalid drawing' }, 400);

  try {
    let res = await callGemini(image);
    if (res.status === 429 || res.status >= 500) res = await callGemini(image); // one retry for Gemini's occasional 503
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
    const verdict = parseVerdict(text);
    if (!verdict) throw new Error(`Unparseable verdict: ${text.slice(0, 300)}`);
    return json({ status: 'ok', verdict });
  } catch (error) {
    console.error('Judge failed:', error);
    return json({ status: 'error', message: 'The judge is stumped right now. Try again in a moment.' }, 502);
  }
});

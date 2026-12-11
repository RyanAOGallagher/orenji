import './index.css';
import { inject } from '@vercel/analytics';
import { lang, t } from './i18n';
import { LangButton } from './LangButton';

import {
  StrictMode,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  EXPORT_SIZE,
  formatSize,
  ORANGE,
  type JudgeResponse,
  type Verdict,
} from './verdict';
import { ColorPicker } from './ColorPicker';
import { Orange } from './Orange';
import { InfoButton } from './Info';
import { Loading } from './Loading';
import { Background } from './Background';
import { Leaderboard } from './Leaderboard';
import { ShareCard } from './ShareCard';
import { Home } from './Home';
import { accessToken, supabase } from './supabase';

type Point = { x: number; y: number }; // canvas fractions, 0..1
type Stroke = { color: string; points: Point[] };
type Phase =
  | { kind: 'drawing' }
  | { kind: 'judging' }
  | { kind: 'done'; verdict: Verdict; id: string; nick: string }
  | { kind: 'error'; message: string };

const PEN = 0.008;

const paint = (
  ctx: CanvasRenderingContext2D,
  size: number,
  strokes: Stroke[],
  orange: Point
) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = PEN * size;
  for (const { color, points } of strokes) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    points.forEach((p, i) =>
      i
        ? ctx.lineTo(p.x * size, p.y * size)
        : ctx.moveTo(p.x * size, p.y * size)
    );
    if (points.length === 1 && points[0])
      ctx.lineTo(points[0].x * size, points[0].y * size); // a tap is a dot
    ctx.stroke();
  }

  // The orange goes on top so it can never be scribbled out.
  const cx = orange.x * size;
  const cy = orange.y * size;
  const r = ORANGE.r * size;
  const fill = ctx.createRadialGradient(
    cx - r * 0.35,
    cy - r * 0.35,
    r * 0.1,
    cx,
    cy,
    r
  );
  fill.addColorStop(0, '#ffc266');
  fill.addColorStop(0.6, '#f28c28');
  fill.addColorStop(1, '#d9650b');
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.ellipse(
    cx + r * 0.3,
    cy - r * 1.02,
    r * 0.32,
    r * 0.14,
    -0.5,
    0,
    Math.PI * 2
  );
  ctx.fill();
};

const exportPng = (strokes: Stroke[], orange: Point): string => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = EXPORT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2D canvas');
  paint(ctx, EXPORT_SIZE, strokes, orange);
  return canvas.toDataURL('image/png').split(',')[1] ?? '';
};

export const App = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const confirmClear = useRef<HTMLDialogElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const orange = useRef<Point>({ x: ORANGE.x, y: ORANGE.y });
  const draggingOrange = useRef(false);
  const [size, setSize] = useState(0);
  const [pen, setPen] = useState('#000000');
  const [phase, setPhase] = useState<Phase>({ kind: 'drawing' });

  const redraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    paint(ctx, canvas.width, strokes.current, orange.current);
  };

  // Largest square that fits the space left after the header and toolbar.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        setSize(
          Math.floor(
            Math.min(entry.contentRect.width, entry.contentRect.height)
          )
        );
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !size) return;
    canvas.width = canvas.height = Math.round(size * window.devicePixelRatio);
    redraw();
  }, [size]);

  const toPoint = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const canDraw = phase.kind === 'drawing' || phase.kind === 'error';

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!canDraw) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toPoint(e);
    // Grab the orange if the press lands on it (a little slack for fingers); otherwise draw.
    draggingOrange.current =
      Math.hypot(p.x - orange.current.x, p.y - orange.current.y) <
      ORANGE.r * 1.3;
    if (draggingOrange.current) return;
    strokes.current.push({ color: pen, points: [p] });
    redraw();
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!canDraw || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const p = toPoint(e);
    if (draggingOrange.current) {
      const clamp = (v: number) =>
        Math.max(ORANGE.r, Math.min(1 - ORANGE.r, v)); // keep it fully on the canvas
      orange.current = { x: clamp(p.x), y: clamp(p.y) };
    } else {
      strokes.current.at(-1)?.points.push(p);
    }
    redraw();
  };

  const undo = () => {
    strokes.current.pop();
    redraw();
  };

  const clear = () => {
    strokes.current = [];
    setPhase({ kind: 'drawing' });
    redraw();
  };

  const judge = async () => {
    setPhase({ kind: 'judging' });
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/estimate`,
        {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          authorization: `Bearer ${await accessToken()}`,
        },
        body: JSON.stringify({
          image: exportPng(strokes.current, orange.current),
          lang,
        }),
      });
      const data: JudgeResponse = await res.json();
      setPhase(
        data.status === 'ok'
          ? { kind: 'done', verdict: data.verdict, id: data.id, nick: data.nick }
          : { kind: 'error', message: res.status === 401 ? t.signInFailed : t.stumped }
      );
    } catch {
      setPhase({
        kind: 'error',
        message: t.noConnection,
      });
    }
  };

  const busy = phase.kind === 'judging';
  const iconBtn =
    'grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-white text-ink shadow-[3px_3px_0_#1a1a1a] transition hover:bg-stone-50 disabled:opacity-60';

  return (
    <div className="relative isolate min-h-full text-ink">
      <Background />
      {/* The game fills exactly one screen. */}
      <div className="flex h-dvh flex-col items-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <header className="w-full max-w-lg">
        <div className="mb-2 flex items-center justify-between">
          <a href="#" className="flex items-center gap-1.5" aria-label={t.home}>
            <Orange className="h-8 w-8" />
            <span className="font-display text-xl font-bold text-white">Orenji</span>
          </a>
          <div className="flex items-center gap-2">
            <a
              href="#leaderboard"
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/15 bg-white text-stone-600 transition hover:bg-stone-50"
              aria-label={t.leaderboard}
              title={t.leaderboard}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
                <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
              </svg>
            </a>
            <LangButton />
            <InfoButton />
          </div>
        </div>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-tight text-white drop-shadow-[2px_2px_0_#1a1a1a]">
          {t.titleA}<span className="text-yellow-200">{t.titleYour}</span>{t.titleB}
        </h1>
      </header>

      <div
        ref={wrapRef}
        className="my-3 flex max-h-[min(32rem,calc(100vw-1.5rem))] min-h-0 w-full max-w-lg flex-1 items-center justify-center"
      >
        <div className="relative">
          <canvas
            ref={canvasRef}
            style={{
              width: size,
              height: size,
              boxShadow: '6px 6px 0 #1a1a1a',
            }}
            className="block touch-none rounded-3xl border-[3px] border-ink bg-white"
            onPointerDown={onDown}
            onPointerMove={onMove}
            aria-label={t.canvas}
          />
          {busy && <Loading />}
        </div>
      </div>

      <div className="w-full max-w-lg">
        {phase.kind === 'done' ? (
          <Result verdict={phase.verdict} id={phase.id} nick={phase.nick} onAgain={clear} />
        ) : (
          <>
            {phase.kind === 'error' && (
              <p
                className="mb-2 rounded-xl bg-white px-3 py-1 text-center text-sm font-semibold text-red-700"
                role="alert"
              >
                {phase.message}
              </p>
            )}
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 px-2">
                <ColorPicker onChange={setPen} />
              </div>
              <button
                className={iconBtn}
                onClick={undo}
                disabled={busy}
                aria-label={t.undo}
                title={t.undo}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 14 4 9l5-5" />
                  <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
                </svg>
              </button>
              <button
                className={iconBtn}
                onClick={() => strokes.current.length && confirmClear.current?.showModal()}
                disabled={busy}
                aria-label={t.clear}
                title={t.clear}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                </svg>
              </button>
            </div>
            <button
              className="btn-press mt-3 w-full rounded-2xl bg-green-400 py-3.5 font-display text-lg font-extrabold text-ink disabled:opacity-60"
              onClick={() => void judge()}
              disabled={busy}
            >
              {busy ? t.measuring : t.measure}
            </button>
          </>
        )}
      </div>
      </div>

      <dialog
        ref={confirmClear}
        className="m-auto w-[min(88vw,22rem)] rounded-3xl border-[3px] border-ink bg-white p-5 text-center text-ink backdrop:bg-ink/40"
        onClick={(e) => e.target === e.currentTarget && confirmClear.current?.close()}
      >
        <p className="font-display text-2xl font-bold">{t.clearQ}</p>
        <p className="mt-1 text-sm font-semibold text-stone-500">{t.clearWarn}</p>
        <div className="mt-4 flex gap-2">
          <button
            className="btn-press flex-1 rounded-xl bg-white py-2.5 font-display font-extrabold"
            onClick={() => confirmClear.current?.close()}
          >
            {t.keepIt}
          </button>
          <button
            className="btn-press flex-1 rounded-xl bg-red-500 py-2.5 font-display font-extrabold text-white"
            onClick={() => {
              clear();
              confirmClear.current?.close();
            }}
          >
            {t.clear}
          </button>
        </div>
      </dialog>

      <ShareCard />
    </div>
  );
};

// Counts up to the final size so the reveal lands with a little drama.
const useCountUp = (target: number, ms = 700) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(target * (1 - (1 - k) ** 3)); // ease-out
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
};

const Result = ({
  verdict,
  id,
  nick,
  onAgain,
}: {
  verdict: Verdict;
  id: string;
  nick: string;
  onAgain: () => void;
}) => {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(nick);
  const [saving, setSaving] = useState(false);
  const rename = async (e: FormEvent) => {
    e.preventDefault();
    const next = name.trim();
    if (!next || next === saved) return;
    setSaving(true);
    const { error } = await supabase.from('drawings').update({ nick: next }).eq('id', id);
    setSaving(false);
    if (!error) setSaved(next);
  };
  // Rank = 1 + drawings with a bigger orange; two head-only counts, no row data.
  const [rank, setRank] = useState<[number, number] | null>(null);
  useEffect(() => {
    const count = (q: string) =>
      fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/drawings?select=id${q}`, {
        method: 'HEAD',
        headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, prefer: 'count=exact' },
      }).then((r) => Number(r.headers.get('content-range')?.split('/')[1]));
    Promise.all([count(`&diameter_m=gt.${encodeURIComponent(verdict.diameterMeters)}`), count('')]).then(
      ([above, total]) => Number.isFinite(above) && Number.isFinite(total) && setRank([above + 1, total]),
      () => {}
    );
  }, [verdict.diameterMeters]);
  const final = formatSize(verdict.diameterMeters);
  const unit = final.split(' ')[1] ?? '';
  const perUnit =
    verdict.diameterMeters /
    Number(final.split(' ')[0]?.replaceAll(',', '') || 1);
  const shown = useCountUp(verdict.diameterMeters);
  const number = new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 3,
  }).format(shown / perUnit);

  return (
    <section
      className="animate-pop rounded-2xl border-2 border-ink bg-white p-4 text-center"
      style={{ boxShadow: '4px 4px 0 rgba(26,26,26,0.10)' }}
      aria-live="polite"
    >
      <p className="text-sm font-extrabold text-stone-500">{t.yourOrangeIs}</p>
      <p className="font-display leading-none" aria-label={final}>
        <span className="text-6xl font-bold">{number}</span>{' '}
        <span className="text-3xl font-bold text-zest">{unit}</span>
      </p>
      <p className="mx-auto mt-2 inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-bold text-orange-700">
        {verdict.orangeIs}
      </p>
      {rank && (
        <a href="#leaderboard" className="mt-2 block font-display text-lg font-bold text-ink">
          {t.rank(rank[0], rank[1])}
        </a>
      )}
      <p className="mt-2 text-sm leading-relaxed text-stone-600">
        {verdict.reasoning}
      </p>
      <form className="mt-3 flex gap-2" onSubmit={(e) => void rename(e)}>
        <input
          className="min-w-0 flex-1 rounded-xl border-2 border-ink/20 px-3 py-2 text-sm font-semibold focus:border-ink focus:outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder={saved}
          aria-label={t.nameLabel}
        />
        <button
          className="rounded-xl border-2 border-ink bg-white px-3 text-sm font-extrabold disabled:opacity-50"
          disabled={saving || !name.trim() || name.trim() === saved}
        >
          {saving ? t.saving : t.saveName}
        </button>
      </form>
      <button
        className="btn-press mt-3 w-full rounded-xl bg-green-400 py-2.5 font-display font-extrabold text-ink"
        onClick={onAgain}
      >
        {t.drawAgain}
      </button>
      <a
        href="#leaderboard"
        className="mt-2 block text-sm font-bold text-stone-500 underline underline-offset-4 hover:text-ink"
      >
        {t.seeLeaderboard}
      </a>
    </section>
  );
};

// Three screens, so the hash is the router.
const Root = () => {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return hash === '#leaderboard' ? <Leaderboard /> : hash === '#draw' ? <App /> : <Home />;
};

inject(); // Vercel Web Analytics: referrers, countries, UTMs; no cookies
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);

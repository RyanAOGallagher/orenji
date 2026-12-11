import { useEffect, useRef, useState } from 'react';
import { t } from './i18n';
import { LangButton } from './LangButton';
import { Orange } from './Orange';
import { Background } from './Background';
import { formatSize } from './verdict';

type Row = { id: string; nick: string; diameter_m: number; image_path: string; reasoning: string };

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const PAGE = 50;
const img = (r: Row) => `${URL}/storage/v1/object/public/drawings/${r.image_path}`;

export const Leaderboard = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<Row | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const show = (r: Row) => {
    setOpen(r);
    dialog.current?.showModal();
  };

  const [more, setMore] = useState(false);
  const load = (offset: number) =>
    fetch(`${URL}/rest/v1/drawings?select=id,nick,diameter_m,image_path,reasoning&order=diameter_m.desc&limit=${PAGE}&offset=${offset}`, {
      headers: { apikey: KEY },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(
        (page: Row[]) => {
          setRows((prev) => (offset ? [...(prev ?? []), ...page] : page));
          setMore(page.length === PAGE);
        },
        () => setFailed(true)
      );

  useEffect(() => {
    void load(0);
  }, []);

  return (
    <div className="isolate min-h-full px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-ink">
      <Background />
      <div className="mx-auto max-w-md">
        <header className="mb-4 flex items-center justify-between">
          <a href="#" className="flex items-center gap-1.5">
            <Orange className="h-8 w-8" />
            <span className="font-display text-xl font-bold text-white">Orenji</span>
          </a>
          <div className="flex items-center gap-2">
          <LangButton />
          <a href="#draw" className="btn-press rounded-xl bg-green-400 px-4 py-2 font-display font-extrabold text-ink">
            {t.drawAgain}
          </a>
          </div>
        </header>
        <h1 className="font-display text-[28px] font-bold leading-tight text-white drop-shadow-[2px_2px_0_#1a1a1a]">{t.biggest}</h1>

        {failed ? (
          <p className="mt-6 rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold text-red-700" role="alert">
            {t.loadFailed}
          </p>
        ) : !rows ? (
          <Orange className="mx-auto mt-12 h-16 w-16 animate-wobble" />
        ) : !rows.length ? (
          <p className="mt-6 text-center text-sm font-bold text-white">{t.empty}</p>
        ) : (
          <ol className="mt-4 space-y-2">
            {rows.map((r, i) => (
              <li key={r.id}>
                <button
                  onClick={() => show(r)}
                  aria-label={t.viewDrawing(r.nick)}
                  className="flex w-full items-center gap-3 rounded-2xl border-2 border-ink bg-white p-2 pr-4 text-left transition hover:-translate-y-0.5"
                  style={{ boxShadow: '4px 4px 0 #1a1a1a' }}
                >
                  <span className="w-7 text-center font-display text-lg font-bold text-stone-400">{i + 1}</span>
                  <img
                    src={img(r)}
                    alt={t.drawingOf(r.nick)}
                    className="h-14 w-14 shrink-0 rounded-xl border border-ink/10"
                    loading="lazy"
                  />
                  <span className="min-w-0 flex-1 truncate font-bold">{r.nick}</span>
                  <span className="font-display text-lg font-bold text-zest">{formatSize(r.diameter_m)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        {rows && more && !failed && (
          <button
            className="btn-press mt-4 w-full rounded-xl bg-white py-2.5 font-display font-extrabold text-ink"
            onClick={() => void load(rows.length)}
          >
            {t.loadMore}
          </button>
        )}
      </div>

      {/* Native <dialog>: Esc, focus trap and backdrop for free. Tap outside to close. */}
      <dialog
        ref={dialog}
        className="m-auto w-[min(94vw,32rem)] rounded-3xl border-[3px] border-ink bg-white p-4 text-ink backdrop:bg-ink/60"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        {open && (
          <>
            <img src={img(open)} alt={t.drawingOf(open.nick)} className="w-full rounded-2xl border-2 border-ink/10" />
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <span className="truncate font-bold">{open.nick}</span>
              <span className="font-display text-2xl font-bold text-zest">{formatSize(open.diameter_m)}</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">{open.reasoning}</p>
            <button
              className="btn-press mt-3 w-full rounded-xl bg-white py-2.5 font-display font-extrabold"
              onClick={() => dialog.current?.close()}
            >
              {t.close}
            </button>
          </>
        )}
      </dialog>
    </div>
  );
};

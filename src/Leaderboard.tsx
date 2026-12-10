import { useEffect, useState } from 'react';
import { Orange } from './Orange';
import { Background } from './Background';
import { formatSize } from './verdict';

type Row = { id: string; nick: string; diameter_m: number; image_path: string };

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const Leaderboard = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`${URL}/rest/v1/drawings?select=id,nick,diameter_m,image_path&order=diameter_m.desc&limit=50`, {
      headers: { apikey: KEY },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setRows, () => setFailed(true));
  }, []);

  return (
    <div className="isolate min-h-full px-4 py-3 text-ink">
      <Background />
      <div className="mx-auto max-w-md">
        <header className="mb-4 flex items-center justify-between">
          <a href="#" className="flex items-center gap-1.5">
            <Orange className="h-8 w-8" />
            <span className="font-display text-xl font-bold text-white">Orenji</span>
          </a>
          <a href="#" className="btn-press rounded-xl bg-yellow-300 px-4 py-2 font-display font-extrabold text-ink">
            Draw again!
          </a>
        </header>
        <h1 className="font-display text-[28px] font-bold leading-tight text-white drop-shadow-[2px_2px_0_#1a1a1a]">Biggest oranges</h1>

        {failed ? (
          <p className="mt-6 rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold text-red-700" role="alert">
            Couldn't load the leaderboard. Try again in a moment.
          </p>
        ) : !rows ? (
          <Orange className="mx-auto mt-12 h-16 w-16 animate-wobble" />
        ) : !rows.length ? (
          <p className="mt-6 text-center text-sm font-bold text-white">No oranges yet. Be the first.</p>
        ) : (
          <ol className="mt-4 space-y-2">
            {rows.map((r, i) => (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-white p-2 pr-4"
                style={{ boxShadow: '4px 4px 0 #1a1a1a' }}
              >
                <span className="w-7 text-center font-display text-lg font-bold text-stone-400">{i + 1}</span>
                <img
                  src={`${URL}/storage/v1/object/public/drawings/${r.image_path}`}
                  alt={`${r.nick}'s drawing`}
                  className="h-14 w-14 rounded-xl border border-ink/10"
                  loading="lazy"
                />
                <span className="min-w-0 flex-1 truncate font-bold">{r.nick}</span>
                <span className="font-display text-lg font-bold text-zest">{formatSize(r.diameter_m)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
};

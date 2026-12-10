import { Background } from './Background';
import { t } from './i18n';
import { LangButton } from './LangButton';
import { InfoButton } from './Info';
import { Orange } from './Orange';
import { ShareCard } from './ShareCard';

// Spread across the width, each with its own size, speed and start offset.
const FLOATERS = [
  { left: '4%', size: 44, secs: 14, delay: -2 },
  { left: '14%', size: 26, secs: 10, delay: -7 },
  { left: '26%', size: 56, secs: 18, delay: -12 },
  { left: '40%', size: 22, secs: 11, delay: -4 },
  { left: '58%', size: 36, secs: 13, delay: -9 },
  { left: '70%', size: 60, secs: 17, delay: -1 },
  { left: '82%', size: 28, secs: 9, delay: -5 },
  { left: '92%', size: 46, secs: 15, delay: -11 },
];

export const Home = () => (
  <div className="relative isolate flex min-h-full flex-col items-center justify-center overflow-hidden px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-ink">
    <Background />
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {FLOATERS.map((f) => (
        <div
          key={f.left}
          className="absolute top-0 opacity-60 motion-safe:animate-rise"
          style={{ left: f.left, width: f.size, height: f.size, animationDuration: `${f.secs}s`, animationDelay: `${f.delay}s` }}
        >
          <Orange className="h-full w-full" />
        </div>
      ))}
    </div>

    <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex gap-2">
      <LangButton />
      <InfoButton />
    </div>

    <Orange className="h-40 w-40 drop-shadow-[6px_6px_0_#1a1a1a] motion-safe:animate-wobble sm:h-52 sm:w-52" />

    <h1 className="mt-4 font-display text-7xl font-bold text-white drop-shadow-[4px_4px_0_#1a1a1a] sm:text-8xl" aria-label="Orenji">
      {'Orenji'.split('').map((c, i) => (
        <span key={i} className="inline-block motion-safe:animate-hop" style={{ animationDelay: `${i * 0.1}s` }} aria-hidden="true">
          {c}
        </span>
      ))}
    </h1>

    <p className="mt-5 max-w-md font-display text-xl font-bold text-white drop-shadow-[2px_2px_0_#1a1a1a] sm:text-2xl">
      {t.tagline}
    </p>

    <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
      <a href="#draw" className="btn-press rounded-2xl bg-green-400 py-4 font-display text-2xl font-extrabold">
        {t.play}
      </a>
      <a href="#leaderboard" className="btn-press rounded-2xl bg-white py-3 font-display text-lg font-extrabold">
        {t.biggest}
      </a>
    </div>

    <ShareCard />
  </div>
);

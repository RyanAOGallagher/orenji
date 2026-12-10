import { useEffect, useState } from 'react';
import { t } from './i18n';
import { Orange } from './Orange';
import { Background } from './Background';

const FACTS = t.facts;

const pick = (not?: number) => {
  let i;
  do i = Math.floor(Math.random() * FACTS.length);
  while (i === not);
  return i;
};

// Full-screen while the judge thinks, so the drawing stays hidden until the reveal.
export const Loading = () => {
  const [i, setI] = useState(pick);
  useEffect(() => {
    const t = setInterval(() => setI((p) => pick(p)), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fixed inset-0 z-40 isolate flex flex-col items-center justify-center px-8 text-center text-ink">
      <Background />
      <Orange className="h-28 w-28 animate-wobble" />
      <p className="mt-8 font-display text-2xl font-bold text-white drop-shadow-[2px_2px_0_#1a1a1a]">{t.measuringYours}</p>
      <div
        className="mt-6 max-w-xs rounded-2xl border-2 border-ink bg-white p-4"
        style={{ boxShadow: '4px 4px 0 #1a1a1a' }}
        aria-live="polite"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-zest">{t.orangeFact}</p>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-stone-700">{FACTS[i]}</p>
      </div>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { Orange } from './Orange';
import { Background } from './Background';

const FACTS = [
  'Oranges are technically berries, botanically speaking.',
  'There are over 600 varieties of orange in the world.',
  'An orange tree can keep producing fruit for over 100 years.',
  'Brazil grows more oranges than any other country.',
  'Gram for gram, orange peel has more vitamin C than the fruit.',
  'The orange is a cross between a pomelo and a mandarin.',
  'The colour orange was named after the fruit, not the other way round.',
  'In the tropics, ripe oranges can stay green on the outside.',
  'Navel oranges are seedless, so every tree is grown from a cutting.',
  'Columbus brought orange seeds to the Americas in 1493.',
];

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
      <p className="mt-8 font-display text-2xl font-bold text-white drop-shadow-[2px_2px_0_#1a1a1a]">Measuring your orange…</p>
      <div
        className="mt-6 max-w-xs rounded-2xl border-2 border-ink bg-white p-4"
        style={{ boxShadow: '4px 4px 0 #1a1a1a' }}
        aria-live="polite"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-zest">Orange fact</p>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-stone-700">{FACTS[i]}</p>
      </div>
    </div>
  );
};

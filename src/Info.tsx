import { useRef } from 'react';
import { t } from './i18n';
import { Orange } from './Orange';

// Native <dialog>: focus trap, Esc to close and the backdrop come free.
export const InfoButton = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/15 bg-white text-stone-600 transition hover:bg-stone-50"
        onClick={() => dialog.current?.showModal()}
        aria-label={t.infoLabel}
        title={t.howToPlay}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 11v6M12 7.5v.01" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,26rem)] rounded-3xl border-[3px] border-ink bg-white p-5 text-ink backdrop:bg-ink/40"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="flex items-center gap-2">
          <Orange className="h-9 w-9" />
          <h2 className="font-display text-2xl font-bold">Orenji</h2>
        </div>

        <h3 className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
          {t.howToPlay}
        </h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
          {t.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>

        <h3 className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
          {t.about}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">
          {t.aboutText}
        </p>

        <button
          className="btn-press mt-5 w-full rounded-xl bg-white py-2.5 font-display font-extrabold text-ink"
          onClick={() => dialog.current?.close()}
        >
          {t.letsDraw}
        </button>
      </dialog>
    </>
  );
};

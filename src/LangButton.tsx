import { lang, setLang, t } from './i18n';

export const LangButton = () => (
  <button
    className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/15 bg-white font-display text-sm font-extrabold text-stone-600 transition hover:bg-stone-50"
    onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')}
    aria-label={t.switchLabel}
    title={t.switchLabel}
  >
    {t.switchTo}
  </button>
);

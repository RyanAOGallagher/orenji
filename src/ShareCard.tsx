import { useEffect, useState } from 'react';
import { t } from './i18n';
import QRCode from 'qrcode';

const SITE = 'https://orenji-game.vercel.app';

// QR to the live site, for the demo screen; desktop only.
export const ShareCard = () => {
  const [qr, setQr] = useState('');
  useEffect(() => {
    void QRCode.toDataURL(SITE, { margin: 0, width: 192 }).then(setQr);
  }, []);

  return (
    <div
      className="fixed right-6 bottom-6 hidden w-80 items-center gap-4 rounded-2xl border-2 border-ink bg-white p-3 text-ink lg:flex"
      style={{ boxShadow: '4px 4px 0 #1a1a1a' }}
    >
      {qr && <img src={qr} alt={t.qrAlt} className="h-24 w-24 shrink-0" />}
      <div>
        <p className="font-display text-lg font-bold">{t.playOnPhone}</p>
        <p className="text-sm font-semibold text-stone-500">{t.scan}</p>
        <p className="mt-1 text-xs font-bold text-zest">orenji-game.vercel.app</p>
      </div>
    </div>
  );
};

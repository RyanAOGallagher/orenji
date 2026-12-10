// Small oranges tiled over a soft gradient. The parent needs `isolate`.
const TILE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <g transform="rotate(-12 18 20)"><circle cx="18" cy="21" r="9" fill="#FF9800"/><path d="M18 12q5-5 8 0q-4 4-8 0z" fill="#4CAF50"/></g>
    <g transform="rotate(14 50 52)"><circle cx="50" cy="53" r="6" fill="#FF9800"/><path d="M50 47q3.5-3.5 5.5 0q-2.5 2.5-5.5 0z" fill="#4CAF50"/></g>
  </svg>`
)}")`;

export const Background = () => (
  <div
    className="pointer-events-none fixed inset-0 -z-10 bg-linear-to-b from-orange-50 via-rose-50 to-amber-50"
    aria-hidden="true"
  >
    <div className="absolute inset-0 opacity-25" style={{ backgroundImage: TILE, backgroundSize: '64px 64px' }} />
  </div>
);

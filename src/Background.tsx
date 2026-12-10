// The old site's bright orange background with drifting blobs. The parent needs `isolate`.
export const Background = () => (
  <div
    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-br from-orange-400 via-orange-500 to-orange-600"
    aria-hidden="true"
  >
    <div className="absolute -left-16 top-10 h-64 w-64 animate-pulse rounded-full bg-orange-400 opacity-70 mix-blend-multiply blur-2xl" />
    <div className="absolute -right-20 top-1/3 h-72 w-72 animate-pulse rounded-full bg-yellow-400 opacity-70 mix-blend-multiply blur-2xl [animation-delay:2s]" />
    <div className="absolute -bottom-16 left-1/4 h-80 w-80 animate-pulse rounded-full bg-orange-600 opacity-70 mix-blend-multiply blur-2xl [animation-delay:4s]" />
  </div>
);

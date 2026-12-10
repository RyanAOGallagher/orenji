import { useState, type CSSProperties, type PointerEvent } from 'react';

// Ported from the original Orenji slider: black, white, then the hue wheel; a teardrop preview pops up while dragging.
const colorAt = (p: number) =>
  p < 0.05
    ? '#000000'
    : p < 0.1
      ? '#ffffff'
      : `hsl(${Math.round(((p - 0.1) / 0.9) * 360)}, 100%, 50%)`;

const TRACK =
  'linear-gradient(to right, #000 0 5%, #fff 5% 10%, #f00 10%, #ff0 25%, #0f0 40%, #0ff 55%, #00f 70%, #f0f 85%, #f00 100%)';

export const ColorPicker = ({
  onChange,
}: {
  onChange: (color: string) => void;
}) => {
  const [percent, setPercent] = useState(0);
  const [dragging, setDragging] = useState(false);
  const color = colorAt(percent);

  const update = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setPercent(p);
    onChange(colorAt(p));
  };

  const handle: CSSProperties = {
    position: 'absolute',
    left: `${percent * 100}%`,
    top: '50%',
    pointerEvents: 'none',
  };

  return (
    <div
      aria-label="Pen colour"
      className="relative h-7 w-full max-w-xs cursor-pointer touch-none select-none rounded-full border-[3px] border-white shadow-md"
      style={{ background: TRACK }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        update(e);
      }}
      onPointerMove={(e) => dragging && update(e)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <div style={handle}>
        <div
          className="absolute z-10 flex h-[60px] w-[60px] items-center justify-center border-2 border-black bg-white shadow-lg"
          style={{
            top: -25,
            borderRadius: '50% 50% 50% 0',
            opacity: dragging ? 1 : 0,
            transform: dragging
              ? 'translate(-50%, -112%) rotate(-45deg) scale(1)'
              : 'translate(-50%, -100%) rotate(-45deg) scale(0)',
            transition:
              'opacity .2s ease, transform .2s cubic-bezier(.175,.885,.32,1.275)',
          }}
        >
          <div
            className="h-12 w-12 rotate-45 rounded-full border border-black/10"
            style={{ background: color }}
          />
        </div>
        <div
          className="absolute h-[38px] w-[38px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow"
          style={{
            background: color,
            opacity: dragging ? 0 : 1,
            transition: 'opacity .2s ease',
          }}
        />
      </div>
    </div>
  );
};

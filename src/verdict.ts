export type Verdict = {
  saw: string[];
  diameterMeters: number;
  orangeIs: string;
  reasoning: string;
};

export type JudgeResponse =
  | { status: 'ok'; verdict: Verdict; id: string; nick: string }
  | { status: 'error'; message: string };

// Canvas geometry, shared so the prompt and the size maths match what the client exports.
export const EXPORT_SIZE = 512;
export const ORANGE = { x: 0.5, y: 0.55, r: 0.06 }; // starting spot; the player can drag it
export const ORANGE_PX = Math.round(2 * ORANGE.r * EXPORT_SIZE); // 61
const DEFAULT_M = 0.08; // a normal orange, when nothing usable was drawn

type Obj = { name: string; size_px: number; typical_m: number };

// Each object implies orange = typical_m * ORANGE_PX / size_px. Median in log space,
// so one misread object can't drag the answer by orders of magnitude.
export const diameterFrom = (objects: Obj[]): number => {
  const est = objects.map((o) => Math.log((o.typical_m * ORANGE_PX) / o.size_px)).sort((a, b) => a - b);
  if (!est.length) return DEFAULT_M;
  const mid = est.length >> 1;
  return Math.exp(est.length % 2 ? est[mid]! : (est[mid - 1]! + est[mid]!) / 2);
};

const isObj = (o: unknown): o is Obj =>
  typeof o === 'object' &&
  o !== null &&
  typeof Reflect.get(o, 'name') === 'string' &&
  [Reflect.get(o, 'size_px'), Reflect.get(o, 'typical_m')].every((n) => typeof n === 'number' && Number.isFinite(n) && n > 0);

// The model's reply is untrusted text: accept it only if the fields have the right shape.
export const parseVerdict = (text: string): Verdict | null => {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null) return null;
  const objects: unknown = Reflect.get(raw, 'objects');
  const orangeIs: unknown = Reflect.get(raw, 'orange_is');
  const reasoning: unknown = Reflect.get(raw, 'reasoning');
  if (!Array.isArray(objects) || typeof orangeIs !== 'string' || typeof reasoning !== 'string') return null;
  const good = objects.filter(isObj).slice(0, 12);
  return {
    saw: good.map((o) => o.name.slice(0, 60)),
    diameterMeters: diameterFrom(good),
    orangeIs: orangeIs.slice(0, 80),
    reasoning: reasoning.slice(0, 400),
  };
};

const UNITS: [limit: number, unit: string, perMeter: number][] = [
  [1e-3, 'µm', 1e6],
  [1e-2, 'mm', 1e3],
  [1, 'cm', 1e2],
  [1e3, 'm', 1],
];

// 0.4 -> "40 cm", 1.2e7 -> "12,000 km"
export const formatSize = (meters: number): string => {
  const fmt = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 });
  for (const [limit, unit, perMeter] of UNITS) {
    if (meters < limit) return `${fmt.format(meters * perMeter)} ${unit}`;
  }
  return `${fmt.format(meters / 1e3)} km`;
};

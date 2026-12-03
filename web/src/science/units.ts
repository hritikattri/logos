// Each factor maps to the base unit of its dimension. A Julian year is exactly 365.25 days.
const units = {
  m: ['length', 1],
  km: ['length', 1000],
  au: ['length', 149597870700],
  s: ['time', 1],
  min: ['time', 60],
  hour: ['time', 3600],
  day: ['time', 86400],
  julianYear: ['time', 31557600],
  rad: ['angle', 1],
  deg: ['angle', Math.PI / 180],
} as const;
export type Unit = keyof typeof units;
export function convert(value: number, from: Unit, to: Unit): number {
  if (units[from][0] !== units[to][0]) throw new RangeError(`Cannot convert ${from} to ${to}`);
  return value * (units[from][1] / units[to][1]);
}

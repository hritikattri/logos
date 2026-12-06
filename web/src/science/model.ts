export type Values = Record<string, number>;
export type Control = {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  choices?: string[];
};
export type Result = {
  label: string;
  value: number;
  unit: string;
  law: string;
  calculation: string;
  tex: string;
};
export type Model = {
  title: string;
  context: string;
  controls: Control[];
  calculate: (v: Values) => Result[];
  observation: (v: Values) => string;
};
export function restore(model: Model, raw: unknown): Values {
  const source = raw && typeof raw === 'object' ? (raw as Values) : {};
  return Object.fromEntries(
    model.controls.map((c) => {
      const n = source[c.key];
      return [
        c.key,
        typeof n === 'number' && Number.isFinite(n)
          ? Math.max(c.min, Math.min(c.max, c.step === 1 ? Math.round(n) : n))
          : c.initial,
      ];
    }),
  );
}

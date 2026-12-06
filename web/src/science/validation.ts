import { restore, type Model } from './model';
// Exercise the same restore path used for imported checkpoints and live experiments.
export function validateModel(model: Model) {
  const keys = new Set<string>();
  const initial = restore(model, null);
  const scenarios = [initial];
  for (const control of model.controls) {
    const { key, min, max, initial: value, step } = control;
    if (
      keys.has(key) ||
      !key ||
      ![min, max, value, step].every(Number.isFinite) ||
      min >= max ||
      step <= 0 ||
      value < min ||
      value > max
    )
      throw new Error(`Invalid control ${key} in ${model.title}`);
    keys.add(key);
    for (const edge of [min, max, Infinity])
      scenarios.push(restore(model, { ...initial, [key]: edge }));
  }
  const laws = new Map<string, string>();
  for (const v of scenarios) {
    const results = model.calculate(v);
    for (const row of results) {
      const previous = laws.get(row.label);
      if (!row.law?.includes('=') || row.law === row.tex || (previous && row.law !== previous))
        throw new Error(
          `Missing or input-dependent general rule for ${row.label} in ${model.title}`,
        );
      laws.set(row.label, row.law);
    }
    if (
      !results.length ||
      results.some(
        (row) => !Number.isFinite(row.value) || !row.label || !row.calculation || !row.tex.trim(),
      ) ||
      !model.observation(v)
    )
      throw new Error(`Invalid result in ${model.title}: ${JSON.stringify(v)}`);
  }
}

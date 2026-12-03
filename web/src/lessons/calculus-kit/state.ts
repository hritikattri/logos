import type { Checkpoint, Definition, LabState, Values } from './types';
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
export function initialState(def: Definition): Checkpoint {
  return {
    version: 1,
    teaching_version: 2,
    active: def.labs[0].id,
    labs: Object.fromEntries(
      def.labs.map((lab) => [
        lab.id,
        {
          values: Object.fromEntries(lab.controls.map((c) => [c.key, c.initial])),
          stage: 0,
          visited: false,
          answer: null,
          solved: false,
        },
      ]),
    ),
    practiceOpen: false,
    answers: def.questions.map(() => null),
    numeric: '',
    numericSubmitted: false,
  };
}
export function valuesFor(def: Definition, id: string, raw: Values): Values {
  const lab = def.labs.find((l) => l.id === id)!;
  return Object.fromEntries(
    lab.controls.map((c) => {
      const input = raw[c.key],
        value =
          typeof input === 'number' && Number.isFinite(input)
            ? clamp(input, c.min, c.max)
            : c.initial;
      return [
        c.key,
        c.options
          ? c.options.some((option) => option.value === value)
            ? value
            : c.initial
          : c.step === 1
            ? Math.round(value)
            : value,
      ];
    }),
  );
}
export function restoreState(def: Definition, raw: unknown): Checkpoint {
  const state = initialState(def);
  if (!record(raw) || raw.version !== 1 || !record(raw.labs)) return state;
  if (def.labs.some((l) => l.id === raw.active)) state.active = raw.active as string;
  for (const lab of def.labs) {
    const saved = raw.labs[lab.id];
    if (!record(saved)) continue;
    const answer =
      typeof saved.answer === 'number' &&
      Number.isInteger(saved.answer) &&
      saved.answer >= 0 &&
      saved.answer < lab.prediction.choices.length
        ? saved.answer
        : null;
    state.labs[lab.id] = {
      values: valuesFor(def, lab.id, record(saved.values) ? (saved.values as Values) : {}),
      stage:
        typeof saved.stage === 'number' && Number.isFinite(saved.stage)
          ? raw.teaching_version === 2
            ? Math.floor(clamp(saved.stage, 0, lab.stories.length - 1))
            : [0, 2, lab.stories.length - 1][Math.floor(clamp(saved.stage, 0, 2))]
          : 0,
      visited: saved.visited === true,
      solved: saved.solved === true,
      answer,
    };
  }
  state.practiceOpen = raw.practiceOpen === true;
  const answers = raw.answers;
  if (Array.isArray(answers))
    state.answers = def.questions.map((q, i) =>
      typeof answers[i] === 'number' &&
      Number.isInteger(answers[i]) &&
      answers[i] >= 0 &&
      answers[i] < q.choices.length
        ? answers[i]
        : null,
    );
  state.numeric = typeof raw.numeric === 'string' ? raw.numeric.slice(0, 80) : '';
  state.numericSubmitted = raw.numericSubmitted === true;
  return state;
}
export function patchLab(def: Definition, state: Checkpoint, patch: Partial<LabState>): Checkpoint {
  const lab = state.labs[state.active];
  return {
    ...state,
    labs: {
      ...state.labs,
      [state.active]: {
        ...lab,
        ...patch,
        values: patch.values
          ? valuesFor(def, state.active, { ...lab.values, ...patch.values })
          : lab.values,
      },
    },
  };
}
/** Decimal/scientific notation or a fraction, with no expression evaluation. */
export function parseNumber(input: string): number | null {
  const pattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const parts = input
    .trim()
    .split('/')
    .map((s) => s.trim());
  if (parts.length < 1 || parts.length > 2 || parts.some((p) => !pattern.test(p))) return null;
  const value = parts.length === 1 ? Number(parts[0]) : Number(parts[0]) / Number(parts[1]);
  return Number.isFinite(value) ? value : null;
}
export function numericCorrect(def: Definition, state: Checkpoint) {
  const value = parseNumber(state.numeric);
  return (
    state.numericSubmitted &&
    value !== null &&
    Math.abs(value - def.numeric.answer) <= def.numeric.tolerance
  );
}
export function explored(def: Definition, state: Checkpoint) {
  return def.labs.filter((l) => state.labs[l.id].visited && state.labs[l.id].solved).length;
}
export function complete(def: Definition, state: Checkpoint) {
  return (
    explored(def, state) === def.labs.length &&
    def.questions.every((q, i) => state.answers[i] === q.correct) &&
    numericCorrect(def, state)
  );
}
export function fmt(value: number, digits = 6) {
  return Number.isFinite(value)
    ? Math.abs(value) < 1e-12
      ? '0'
      : Number(value.toFixed(digits)).toString()
    : 'undefined';
}
export function nudge(slider: number) {
  return 0.5 * 10 ** ((-3 * slider) / 1000);
}

import type { StudyDefinition, Values } from './types';
export interface StudyState {
  version: 1;
  active: string;
  chapters: Record<
    string,
    { values: Values; step: number; answer: number | null; visited: boolean }
  >;
}
const object = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === 'object' && !Array.isArray(x);
export function initialStudy(def: StudyDefinition): StudyState {
  return {
    version: 1,
    active: def.chapters[0].id,
    chapters: Object.fromEntries(
      def.chapters.map((c) => [
        c.id,
        {
          values: Object.fromEntries(c.controls.map((v) => [v.key, v.initial])),
          step: 0,
          answer: null,
          visited: false,
        },
      ]),
    ),
  };
}
export function restoreStudy(def: StudyDefinition, raw: unknown): StudyState {
  const state = initialStudy(def);
  if (!object(raw) || raw.version !== 1 || !object(raw.chapters)) return state;
  if (def.chapters.some((c) => c.id === raw.active)) state.active = raw.active as string;
  for (const chapter of def.chapters) {
    const saved = raw.chapters[chapter.id];
    if (!object(saved)) continue;
    const item = state.chapters[chapter.id];
    if (object(saved.values))
      for (const c of chapter.controls) {
        const v = saved.values[c.key];
        if (typeof v === 'number' && Number.isFinite(v)) {
          const clamped = Math.max(c.min, Math.min(c.max, v));
          item.values[c.key] = c.options
            ? c.options.some((o) => o.value === v)
              ? v
              : c.initial
            : c.step === 1
              ? Math.round(clamped)
              : clamped;
        }
      }
    item.step =
      typeof saved.step === 'number' && Number.isFinite(saved.step)
        ? Math.round(Math.max(0, Math.min(chapter.steps.length - 1, saved.step)))
        : 0;
    item.answer =
      typeof saved.answer === 'number' &&
      Number.isInteger(saved.answer) &&
      saved.answer >= 0 &&
      saved.answer < chapter.challenge.choices.length
        ? saved.answer
        : null;
    item.visited = saved.visited === true;
  }
  return state;
}
export const studyComplete = (def: StudyDefinition, state: StudyState) =>
  def.chapters.every(
    (c) => state.chapters[c.id].visited && state.chapters[c.id].answer === c.challenge.correct,
  );

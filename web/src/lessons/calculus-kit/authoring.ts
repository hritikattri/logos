import type { Control, Measurement, Question, Story } from './types';
import { fmt } from './state';
export const story = (
  title: string,
  paragraphs: string[],
  equations: [string, string][],
  note?: string,
): Story => ({
  title,
  paragraphs,
  equations: equations.map(([label, tex]) => ({ label, tex })),
  note,
});
export const question = (
  prompt: string,
  choices: (string | [string, string])[],
  correct: number,
  explanation: string,
  formula?: string,
): Question => ({
  prompt,
  choices: choices.map((c) => (typeof c === 'string' ? { label: c } : { label: c[0], tex: c[1] })),
  correct,
  explanation,
  formula,
});
export const control = (
  key: string,
  label: string,
  min: number,
  max: number,
  initial: number,
  step?: number,
): Control => ({ key, label, min, max, initial, step });
export const menu = (key: string, label: string, labels: string[], initial = 0): Control => ({
  key,
  label,
  min: 0,
  max: labels.length - 1,
  initial,
  options: labels.map((label, value) => ({ label, value })),
});
export const readings = (values: Record<string, number | string | null>): Measurement[] =>
  Object.entries(values).map(([label, value]) => ({
    label,
    value:
      value === null
        ? 'undefined'
        : typeof value === 'number'
          ? Math.abs(value) >= 1e-12 && Math.abs(value) < 1e-5
            ? value.toExponential(4)
            : fmt(value)
          : value,
  }));

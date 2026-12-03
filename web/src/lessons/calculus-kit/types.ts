import type { ComponentType } from 'react';
export type Values = Record<string, number>;
export interface Control {
  when?: (values: Values) => boolean;
  key: string;
  label: string;
  min: number;
  max: number;
  initial: number;
  step?: number;
  options?: { value: number; label: string }[];
}
export interface Preset {
  label: string;
  values: Values | ((current: Values) => Values);
}
export interface Choice {
  label: string;
  tex?: string;
}
export interface Question {
  prompt: string;
  formula?: string;
  choices: Choice[];
  correct: number;
  explanation: string;
}
export interface Story {
  title: string;
  paragraphs: string[];
  equations: { label?: string; tex: string }[];
  note?: string;
}
export interface Measurement {
  label: string;
  value: string;
}
export interface Lab {
  id: string;
  title: string;
  description: string;
  formula: string;
  controls: Control[];
  presets?: Preset[];
  Diagram: ComponentType<{ values: Values }>;
  measurements: (values: Values) => Measurement[];
  domain: string;
  stories: Story[];
  prediction: Question;
}
export interface NumericChallenge {
  prompt: string;
  formula?: string;
  answer: number;
  tolerance: number;
  explanation: string;
  unit?: string;
}
export interface Definition {
  id: string;
  labs: Lab[];
  questions: Question[];
  numeric: NumericChallenge;
  result: string;
  takeaway: string;
}
export interface LabState {
  values: Values;
  stage: number;
  visited: boolean;
  answer: number | null;
  solved: boolean;
}
export interface Checkpoint {
  version: 1;
  teaching_version: 2;
  active: string;
  labs: Record<string, LabState>;
  practiceOpen: boolean;
  answers: (number | null)[];
  numeric: string;
  numericSubmitted: boolean;
}

import type { ComponentType } from 'react';
export type Values = Record<string, number>;
export interface StudyControl {
  key: string;
  label: string;
  min: number;
  max: number;
  initial: number;
  step?: number;
  options?: { label: string; value: number }[];
}
export interface StudyChapter {
  id: string;
  act: string;
  title: string;
  question: string;
  seconds: number;
  introduction: string;
  scene: ComponentType<{ values: Values }>;
  controls: StudyControl[];
  presets?: { label: string; values: Values }[];
  measurements: (v: Values) => { label: string; value: string }[];
  legend: string;
  steps: { title: string; body: string; tex: string; note?: string }[];
  insight: string;
  limits: string;
  challenge: { prompt: string; choices: string[]; correct: number; explanation: string };
}
export interface StudyDefinition {
  id: string;
  title: string;
  video: string;
  sourceTitle: string;
  sourceCreator: string;
  completionPrompt: string;
  milestones?: { year: string; label: string }[];
  chapters: StudyChapter[];
  glossary: { term: string; meaning: string }[];
}

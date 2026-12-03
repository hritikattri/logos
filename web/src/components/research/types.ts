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
  context?: string;
  id: string;
  act: string;
  title: string;
  question: string;
  seconds: number;
  Reading: ComponentType;
  scene: ComponentType<{ values: Values }>;
  Experiment?: ComponentType<{ values: Values; onChange: (patch: Values) => void }>;
  controls: StudyControl[];
  presets?: { label: string; values: Values }[];
  measurements: (v: Values) => { label: string; value: string }[];
  setup: string[];
  action: string;
  observe: string;
  legend: string;
  limits: string;
  challenge: {
    prompt: string;
    choices: string[];
    correct: number;
    explanation: string;
    feedback: string[];
  };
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

export interface Lesson {
  series?: { id: string; title: string; position: number; total: number } | null;
  content_file?: string | null;
  concepts?: string[];
  claims?: Claim[];
  migrations?: { from: number; to: number; operations: unknown[] }[];
  schema_version: number;
  id: string;
  version: number;
  checkpoint_version: number;
  renderer: string;
  title: string;
  subtitle: string;
  description: string;
  subject: string;
  topic: string;
  collection?: 'learn' | 'research' | 'workshop';
  format?: 'lesson' | 'video' | 'paper';
  tags: string[];
  objectives: string[];
  prerequisites: string[];
  preparation: string[];
  outline: { id: string; title: string }[];
  activities?: { id: string; title: string }[];
  suggested_minutes: number;
  sources: { id?: string; title: string; url: string; note: string }[];
}
export interface Progress {
  lesson_id: string;
  revision: number;
  lesson_version: number;
  checkpoint_version: number;
  state: Record<string, unknown>;
  status: 'in_progress' | 'explored';
  location: string;
  notes: string;
  updated_at: number;
}
export type Draft = Omit<Progress, 'lesson_id' | 'revision' | 'updated_at'>;
export interface Catalog {
  lessons: Lesson[];
  concepts?: Concept[];
  preview?: boolean;
}
export interface Concept {
  id: string;
  title: string;
  description: string;
  aliases: string[];
  prerequisites: string[];
  related: string[];
}
export interface Claim {
  id: string;
  text: string;
  kind: 'established' | 'model' | 'interpretation' | 'open';
  part: string;
  references: { source_id: string; locator: string; note: string }[];
  assumptions: string[];
  corrections: string[];
}
export interface ContentDocument {
  shared_activity?: string;
  schema_version: number;
  sections: {
    id: string;
    title: string;
    paragraphs: string[];
    equations: string[];
    equation_explanations?: string[];
    sequence?: { title: string; paragraphs: number[]; equations?: number[] }[];
    model?: string;
    comparison?: {
      title: string;
      choices: { label: string; steps: string[]; explanation: string }[];
    };
    experiment?: import('../lessons/document/VectorExperiment').VectorSpec | null;
    lab?: import('../components/explorations/types').LabSpec | null;
    question?: {
      prompt: string;
      choices: string[];
      correct: number;
      explanation: string;
      feedback?: string[];
    } | null;
  }[];
}
export interface Revision {
  id: number;
  record: Progress;
  reason: string;
}
export interface Backup {
  schema_version: number;
  created_at: number;
  records: Progress[];
  history: Revision[];
}
export interface SearchHit {
  lesson_id: string;
  part: string;
  title: string;
  text: string;
  kind: string;
  excerpt: string;
  score: number;
}

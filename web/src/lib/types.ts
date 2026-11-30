export interface Lesson {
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
  collection?: 'learn' | 'research';
  format?: 'lesson' | 'video' | 'paper';
  tags: string[];
  objectives: string[];
  prerequisites: string[];
  preparation: string[];
  outline: { id: string; title: string }[];
  suggested_minutes: number;
  sources: { title: string; url: string; note: string }[];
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
}

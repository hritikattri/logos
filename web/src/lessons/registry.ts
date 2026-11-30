import { lazy } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import type { ProgressSession } from '../lib/progress';
import type { Progress } from '../lib/types';
export interface LessonProps {
  session: ProgressSession;
  initial: Progress | null;
  requestedPart: string | null;
}
// A manifest describes a lesson. Its renderer owns the subject-specific experience.
// Keep these lazy imports explicit: Vite can split and audit every lesson bundle.
export const renderers: Record<string, LazyExoticComponent<ComponentType<LessonProps>>> = {
  'eulers-number': lazy(() => import('./eulers-number/Lesson')),
  'combining-functions': lazy(() => import('./combining-functions/Lesson')),
  'geometric-derivatives': lazy(() => import('./geometric-derivatives/Lesson')),
};

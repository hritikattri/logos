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
  'dirac-antimatter': lazy(() => import('./dirac-antimatter/Lesson')),
  'implicit-differentiation': lazy(() => import('./implicit-differentiation/Lesson')),
  limits: lazy(() => import('./limits/Lesson')),
  'epsilon-delta': lazy(() => import('./epsilon-delta/Lesson')),
  'l-hopitals-rule': lazy(() => import('./l-hopitals-rule/Lesson')),
  integration: lazy(() => import('./integration/Lesson')),
  'area-and-slope': lazy(() => import('./area-and-slope/Lesson')),
  'higher-order-derivatives': lazy(() => import('./higher-order-derivatives/Lesson')),
  'taylor-series': lazy(() => import('./taylor-series/Lesson')),
  'taylor-series-geometric-view': lazy(() => import('./taylor-series-geometric-view/Lesson')),
  'derivatives-and-transforms': lazy(() => import('./derivatives-and-transforms/Lesson')),
  'eulers-number': lazy(() => import('./eulers-number/Lesson')),
  'combining-functions': lazy(() => import('./combining-functions/Lesson')),
  'geometric-derivatives': lazy(() => import('./geometric-derivatives/Lesson')),
};

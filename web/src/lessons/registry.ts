import type { ProgressSession } from '../lib/progress';
import type { Progress } from '../lib/types';
export interface LessonProps {
  session: ProgressSession;
  initial: Progress | null;
  requestedPart: string | null;
}
export { renderers } from './generated';

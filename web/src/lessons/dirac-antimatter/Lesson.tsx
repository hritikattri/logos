import { ResearchWorkbench } from '../../components/research/Workbench';
import type { LessonProps } from '../registry';
import { chapters, glossary } from './content';
export const definition = {
  id: 'dirac-antimatter',
  title: 'Dirac and the discovery of antimatter',
  video: 'https://www.youtube.com/watch?v=Y-W-w8yNiKU',
  sourceTitle: 'The Man Who Accidentally Discovered Antimatter',
  sourceCreator: 'Veritasium',
  completionPrompt:
    'Try explaining why matrices entered the story, how a track became evidence, and which question remains open.',
  milestones: [
    { year: '1926', label: 'Schrödinger and relativistic wave equations' },
    { year: '1928', label: 'Dirac’s relativistic electron equation' },
    { year: '1931', label: 'The anti-electron hypothesis' },
    { year: '1932', label: 'Anderson identifies the positron' },
  ],
  chapters,
  glossary,
};
export default function DiracLesson(props: LessonProps) {
  return <ResearchWorkbench {...props} definition={definition} />;
}

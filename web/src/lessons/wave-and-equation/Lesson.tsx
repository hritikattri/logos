import { ResearchWorkbench } from '../../components/research/Workbench';
import type { LessonProps } from '../registry';
import { chapters, glossary } from './content';

export const definition = {
  id: 'wave-and-equation',
  title: 'Where the Wave Comes From',
  video: 'https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2013/',
  sourceTitle: 'MIT 8.04 · Quantum Physics I',
  sourceCreator: 'MIT OpenCourseWare',
  completionPrompt:
    'Try explaining why the converter from metres to radians has to be a multiplication, why k must equal 2π/λ, and what the minus sign in the bracket is doing.',
  milestones: [
    { year: '1905', label: 'Einstein: light arrives in packets, E = hf' },
    { year: '1924', label: 'de Broglie: particles have a wavelength, λ = h/p' },
    { year: '1926', label: 'Schrödinger writes the wave equation' },
  ],
  chapters,
  glossary,
};

export default function WaveAndEquationLesson(props: LessonProps) {
  return <ResearchWorkbench {...props} definition={definition} />;
}

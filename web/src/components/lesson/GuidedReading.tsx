import { FramePicker, useSavedFrame, useLessonNavigation } from './Navigation';
import { MathText } from '../Math';
export interface ReadingStep {
  title: string;
  paragraph: string;
  tex: string;
}
/** An authored argument; models retain their existing controls and checkpointed inputs. */
export function GuidedReading({ steps, frameKey }: { steps: ReadingStep[]; frameKey: string }) {
  const [index, choose] = useSavedFrame(frameKey, steps.length);
  const step = steps[index];
  useLessonNavigation(
    {
      index,
      total: steps.length,
      title: step.title,
      back: index > 0 ? () => choose(index - 1) : undefined,
      next:
        index < steps.length - 1
          ? () => choose(index + 1)
          : () => {
              const practice = document.getElementById('activity-practice');
              if (practice instanceof HTMLDetailsElement) {
                practice.open = true;
                practice.scrollIntoView({ block: 'start' });
              }
            },
      nextLabel: index === steps.length - 1 ? 'Try it' : undefined,
    },
    2,
  );
  return (
    <section className="lesson-guided-reading" aria-label="Step-by-step explanation">
      <FramePicker titles={steps.map((s) => s.title)} index={index} onChange={choose} />
      <h2>{step.title}</h2>
      <p>{step.paragraph}</p>
      <MathText tex={step.tex} display />
    </section>
  );
}

import type { ComponentType } from 'react';
import type { Lesson } from '../lib/types';
import { DiracPreview } from './DiracPreview';
import { Preview } from './Preview';
import { CombiningPreview } from './CombiningPreview';
import { EulerPreview } from './EulerPreview';
import { CalculusPreview } from './CalculusPreview';
import { LearningPreview } from './LearningPreview';

const artwork: Record<string, { View: ComponentType; caption: string }> = {
  'dirac-antimatter': { View: DiracPreview, caption: 'Positive and negative energy solutions.' },
  'geometric-derivatives': { View: Preview, caption: 'What does a little change look like?' },
  'combining-functions': { View: CombiningPreview, caption: 'Follow the nudge. Find the rule.' },
  'eulers-number': { View: EulerPreview, caption: 'When the rate is the amount itself.' },
};
for (const id of [
  'implicit-differentiation',
  'limits',
  'epsilon-delta',
  'l-hopitals-rule',
  'integration',
  'area-and-slope',
  'higher-order-derivatives',
  'taylor-series',
  'taylor-series-geometric-view',
  'derivatives-and-transforms',
]) {
  artwork[id] = {
    View: () => <CalculusPreview kind={id} />,
    caption: 'Make a prediction. Change the model.',
  };
}
export function LessonArtwork({ lesson }: { lesson: Lesson }) {
  const upgraded: Record<
    string,
    { kind: 'surface' | 'microscope' | 'pendulum' | 'harmonics' | 'cross'; caption: string }
  > = {
    'partial-derivatives': { kind: 'surface', caption: 'Move a cut through the surface.' },
    'local-linearity': { kind: 'microscope', caption: 'A local line—or a persistent corner.' },
    'pendulum-models': { kind: 'pendulum', caption: 'Measure where an approximation fails.' },
    'harmonic-waves': { kind: 'harmonics', caption: 'One signal, three connected views.' },
    'la-cross-products': { kind: 'cross', caption: 'Turn the plane. Trace the normal.' },
    'la-cross-products-extended': { kind: 'cross', caption: 'Construct a vector from its result.' },
  };
  const current = upgraded[lesson.id],
    entry = artwork[lesson.renderer];
  return (
    <>
      {current ? (
        <LearningPreview kind={current.kind} />
      ) : entry ? (
        <entry.View />
      ) : (
        <div className="generic-preview">
          <span>{lesson.subject}</span>
          <strong>{lesson.topic}</strong>
        </div>
      )}
      <span className="art-caption">
        {current?.caption ?? entry?.caption ?? 'An idea to make your own.'}
      </span>
    </>
  );
}

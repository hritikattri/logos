import type { ComponentType } from 'react';
import type { Lesson } from '../lib/types';
import { DiracPreview } from './DiracPreview';
import { Preview } from './Preview';
import { CombiningPreview } from './CombiningPreview';
import { EulerPreview } from './EulerPreview';
import { CalculusPreview } from './CalculusPreview';

const artwork: Record<string, { View: ComponentType; caption: string }> = {
  'dirac-antimatter': { View: DiracPreview, caption: 'From an equation to a new kind of matter.' },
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
  const entry = artwork[lesson.renderer];
  return (
    <>
      {entry ? (
        <entry.View />
      ) : (
        <div className="generic-preview">
          <span>{lesson.subject}</span>
          <strong>{lesson.topic}</strong>
        </div>
      )}
      <span className="art-caption">{entry?.caption ?? 'An idea to make your own.'}</span>
    </>
  );
}

import type { ComponentType } from 'react';
import type { Lesson } from '../lib/types';
import { Preview } from './Preview';
import { CombiningPreview } from './CombiningPreview';
import { EulerPreview } from './EulerPreview';

const artwork: Record<string, { View: ComponentType; caption: string }> = {
  'geometric-derivatives': { View: Preview, caption: 'What does a little change look like?' },
  'combining-functions': { View: CombiningPreview, caption: 'Follow the nudge. Find the rule.' },
  'eulers-number': { View: EulerPreview, caption: 'When the rate is the amount itself.' },
};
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

import { memo } from 'react';
import { math } from '../lib/math';
export const MathText = memo(function MathText({
  tex,
  display = false,
}: {
  tex: string;
  display?: boolean;
}) {
  return (
    <span
      className={display ? 'math-display' : 'math-inline'}
      dangerouslySetInnerHTML={{ __html: math(tex, display) }}
    />
  );
});

import type { ContentDocument } from '../lib/types';
import './comparison.css';
export function Comparison({
  spec,
  saved,
  change,
}: {
  spec: NonNullable<ContentDocument['sections'][number]['comparison']>;
  saved: unknown;
  change: (i: number) => void;
}) {
  const index =
    typeof saved === 'number' &&
    Number.isInteger(saved) &&
    saved >= 0 &&
    saved < spec.choices.length
      ? saved
      : 0;
  const choice = spec.choices[index];
  return (
    <section className="concept-comparison" aria-label="Interactive concept comparison">
      <h3>{spec.title}</h3>
      <div className="ws-options" role="group" aria-label="Concept to inspect">
        {spec.choices.map((c, i) => (
          <button key={c.label} aria-pressed={i === index} onClick={() => change(i)}>
            {c.label}
          </button>
        ))}
      </div>
      <ol aria-label={choice.label}>
        {choice.steps.map((step, i) => (
          <li key={i}>
            {step}
            {i < choice.steps.length - 1 && <span aria-hidden="true"> →</span>}
          </li>
        ))}
      </ol>
      <p aria-live="polite">{choice.explanation}</p>
    </section>
  );
}

import { Link } from 'react-router-dom';
import type { Lesson } from '../../lib/types';
export function Evidence({ lesson }: { lesson: Lesson }) {
  if (!lesson.claims?.length) return null;
  const labels = {
    established: 'Established result',
    model: 'Model or illustration',
    interpretation: 'Interpretation',
    open: 'Open question',
  };
  return (
    <details className="research-evidence">
      <summary>Claims, assumptions, and sources</summary>
      <p>
        {lesson.collection === 'workshop'
          ? 'These references identify the evidence, assumptions and limitations of each result.'
          : 'The video remains the teaching source. These links show what supports each claim and where an illustration has limits.'}
      </p>
      {lesson.claims.map((claim) => (
        <article id={`claim-${claim.id}`} key={claim.id}>
          <span className="evidence-kind" data-kind={claim.kind}>
            {labels[claim.kind]}
          </span>
          <h3>{claim.text}</h3>
          <Link to={`/lesson/${lesson.id}?part=${claim.part}`}>Open the explanation →</Link>
          {claim.assumptions.length > 0 && (
            <>
              <h4>Assumptions and limits</h4>
              <ul>
                {claim.assumptions.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </>
          )}
          <ul>
            {claim.references.map((reference, i) => {
              const source = lesson.sources.find((s) => s.id === reference.source_id);
              return source ? (
                <li key={i}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.title}
                  </a>{' '}
                  · {reference.locator}
                  {reference.note && <p>{reference.note}</p>}
                </li>
              ) : null;
            })}
          </ul>
          {claim.corrections.length > 0 && (
            <>
              <h4>Clarifications and corrections</h4>
              <ul>
                {claim.corrections.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </>
          )}
        </article>
      ))}
    </details>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './dyson-review.css';
import type { Catalog } from '../lib/types';
import { request } from '../lib/api';

type Result = {
  lesson: string;
  status: string;
  current: boolean;
  updated: string;
  reconstructions?: {
    section: string;
    part: number;
    question: string;
    answer: string;
    citations: string[];
    status: string;
  }[];
  findings: { section: string; quote: string; reason: string }[];
};

function useResults() {
  const [rows, setRows] = useState<Result[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const value = await request<Result[]>('/api/editorial');
        if (live) {
          setRows(value);
          setError(false);
        }
      } catch {
        if (live) setError(true);
      }
    }
    void load();
    const timer = setInterval(() => {
      if (!document.hidden) void load();
    }, 5000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, []);
  return { rows, error };
}
function status(row?: Result) {
  return row ? (row.current ? row.status : 'Changed since review') : 'Awaiting first review';
}
export function ReviewBadge({ id }: { id: string }) {
  const { rows, error } = useResults();
  return (
    <Link className="text-button" to="/author/review">
      Editorial review ·{' '}
      {error ? 'Unavailable' : rows ? status(rows.find((row) => row.lesson === id)) : 'Loading…'}
    </Link>
  );
}
export function LocalReview({ catalog }: { catalog: Catalog }) {
  const { rows, error } = useResults();
  return (
    <article className="dr-review">
      <h1>Local editorial review</h1>
      {error && <p role="alert">Could not read the local review results.</p>}
      {!rows && !error && <p>Loading results…</p>}
      {rows?.length === 0 && (
        <p>
          Run <code>./logos review</code> to screen the lessons you changed.
        </p>
      )}
      {rows
        ?.slice()
        .sort((a, b) => b.updated.localeCompare(a.updated) || a.lesson.localeCompare(b.lesson))
        .map((row) => {
          const route =
            row.lesson === '@dyson-review'
              ? '/workshop/dyson-spheres/review'
              : '/lesson/' + row.lesson;
          return (
            <section key={row.lesson}>
              <h2>
                <Link to={route + '?preview=1'}>
                  {row.lesson === '@dyson-review'
                    ? 'Dyson investigations'
                    : (catalog.lessons.find((l) => l.id === row.lesson)?.title ?? row.lesson)}
                </Link>
              </h2>
              <p>
                <strong>{status(row)}</strong> · {new Date(row.updated).toLocaleString()}
              </p>
              {!!row.reconstructions?.length && (
                <details>
                  <summary>Inspect {row.reconstructions.length} reader reconstructions</summary>
                  {row.reconstructions.map((r, i) => (
                    <details key={i}>
                      <summary>
                        {r.section} · {r.status}
                      </summary>
                      <p>
                        <strong>{r.question}</strong>
                      </p>
                      <p>{r.answer}</p>
                      <ul>
                        {r.citations.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </details>
              )}
              {row.findings.map((item, i) => (
                <div key={i}>
                  <strong>{item.section}</strong>
                  <blockquote>{item.quote}</blockquote>
                  <p>{item.reason}</p>
                </div>
              ))}
            </section>
          );
        })}
    </article>
  );
}

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { request } from '../lib/api';
import type { Catalog, SearchHit } from '../lib/types';
import { Field, Notice } from '../components/ui';
export function KnowledgeSearch({ catalog }: { catalog: Catalog }) {
  const [params, setParams] = useSearchParams(),
    q = params.get('q') ?? '';
  const [hits, setHits] = useState<SearchHit[]>([]),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false);
  useEffect(() => {
    let live = true;
    setLoading(true);
    const timer = setTimeout(() => {
      request<SearchHit[]>(`/api/search?q=${encodeURIComponent(q)}`)
        .then((next) => {
          if (live) {
            setHits(next);
            setError('');
          }
        })
        .catch((e) => {
          if (live) setError(String(e));
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    }, 200);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [q]);
  return (
    <div className="platform-page">
      <h1>Find an idea.</h1>
      <p>
        Search explanations, equations, concepts, sources, and your lesson reflections. Your notes
        stay in this local workspace.
      </p>
      <Field
        id="knowledge-search"
        label="Search all knowledge"
        type="search"
        value={q}
        onChange={(e) => setParams({ q: e.target.value }, { replace: true })}
        autoFocus
      />
      {error && <Notice error>{error}</Notice>}
      <p role="status">
        {loading
          ? 'Searching…'
          : q.trim()
            ? `${hits.length} result${hits.length === 1 ? '' : 's'}`
            : 'Enter a word, phrase, or formula.'}
      </p>
      <ol className="platform-list">
        {hits.map((hit, i) => (
          <li key={`${hit.lesson_id}:${hit.part}:${i}`}>
            <span className="result-kind">
              {hit.kind === 'your-note' ? 'Your reflection' : hit.kind} ·{' '}
              {catalog.lessons.find((l) => l.id === hit.lesson_id)?.title}
            </span>
            <h2>
              <Link
                to={
                  hit.kind === 'reference'
                    ? `/lesson/${hit.lesson_id}/${hit.part}`
                    : `/lesson/${hit.lesson_id}${hit.part ? `?part=${encodeURIComponent(hit.part)}` : ''}${hit.kind === 'your-note' ? '#reflection' : ''}`
                }
              >
                {hit.title}
              </Link>
            </h2>
            <p>{hit.excerpt}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

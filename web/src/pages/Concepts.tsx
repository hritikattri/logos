import { Link, useSearchParams } from 'react-router-dom';
import type { Catalog } from '../lib/types';
import { Field, Panel } from '../components/ui';
import { useState } from 'react';
export function Concepts({ catalog }: { catalog: Catalog }) {
  const [params] = useSearchParams(),
    [query, setQuery] = useState('');
  const all = catalog.concepts ?? [],
    selected = all.find((c) => c.id === params.get('id'));
  const link = (id: string) => (
    <Link key={id} to={`/concepts?id=${id}`}>
      {all.find((c) => c.id === id)?.title ?? id} →
    </Link>
  );
  return (
    <div className="platform-page">
      <h1>How the ideas connect.</h1>
      <p>
        A concept can belong to many subjects. Follow its foundations, then see where it is used.
      </p>
      {selected ? (
        <>
          <Link to="/concepts">← All concepts</Link>
          <div className="concept-map" aria-label="Concept relationships">
            <section>
              <h2>Builds on</h2>
              {selected.prerequisites.length ? (
                selected.prerequisites.map(link)
              ) : (
                <p>No foundations listed yet.</p>
              )}
            </section>
            <section className="concept-selected">
              <h2>{selected.title}</h2>
              <p>{selected.description}</p>
              {selected.aliases.length > 0 && <p>Also called: {selected.aliases.join(', ')}</p>}
            </section>
            <section>
              <h2>Leads to</h2>
              {all.filter((c) => c.prerequisites.includes(selected.id)).map((c) => link(c.id))}
              {!all.some((c) => c.prerequisites.includes(selected.id)) && (
                <p>No later concepts listed yet.</p>
              )}
            </section>
          </div>
          {selected.related.length > 0 && (
            <Panel>
              <h2>Related ideas</h2>
              <div className="concept-links">{selected.related.map(link)}</div>
            </Panel>
          )}
          <h2>Explore this concept</h2>
          <ul className="platform-list">
            {catalog.lessons
              .filter((l) => l.concepts?.includes(selected.id))
              .map((l) => (
                <li key={l.id}>
                  <h3>
                    <Link to={`/lesson/${l.id}`}>{l.title}</Link>
                  </h3>
                  <p>
                    {l.subject} · {l.description}
                  </p>
                </li>
              ))}
          </ul>
        </>
      ) : (
        <>
          <Field
            id="concept-filter"
            label="Find a concept"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="platform-list">
            {all
              .filter((c) =>
                `${c.title} ${c.aliases.join(' ')} ${c.description}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((c) => (
                <li key={c.id}>
                  <h2>
                    <Link to={`/concepts?id=${c.id}`}>{c.title}</Link>
                  </h2>
                  <p>{c.description}</p>
                  <div className="concept-links">{c.prerequisites.map(link)}</div>
                </li>
              ))}
          </ul>
        </>
      )}
    </div>
  );
}

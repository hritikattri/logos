import { useId } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Orbit, CheckCircle2 } from 'lucide-react';
import { useRecords } from '../lib/useRecords';
import type { Catalog } from '../lib/types';
import '../lessons/workshop-chapter/workshop.css';
export function WorkshopPage({ catalog }: { catalog: Catalog }) {
  const gradient = useId();
  const { projectId } = useParams();
  const space = projectId === 'space-exploration';
  const projects = Array.from(
    new Set(
      catalog.lessons
        .filter((l) => l.collection === 'workshop')
        .map((l) => l.series?.id)
        .filter(Boolean),
    ),
  );
  const chapters = catalog.lessons
    .filter((l) => l.collection === 'workshop' && l.series?.id === projectId)
    .sort((a, b) => a.series!.position - b.series!.position);
  const { records } = useRecords();
  if (!projectId)
    return (
      <div className="workshop-index">
        <h1>Workshop</h1>
        <p>Investigations, experiments and scientific tools.</p>
        {projects.map((id) => {
          const group = catalog.lessons.filter((l) => l.series?.id === id);
          return (
            <Link className="ws-project" key={id} to={'/workshop/' + id}>
              <Orbit size={48} />
              <div>
                <h2>{group[0].series!.title}</h2>
                <p>{group.length} chapters</p>
              </div>
              <ArrowRight />
            </Link>
          );
        })}
      </div>
    );
  if (!chapters.length)
    return (
      <div className="workshop-index">
        <h1>Project not found</h1>
        <Link to="/workshop">Workshop</Link>
      </div>
    );
  const ids = new Set(chapters.map((l) => l.id));
  const visited = records.filter((r) => ids.has(r.lesson_id));
  const done = visited.filter((r) => r.status === 'explored').length;
  const recent = [...visited].sort((a, b) => b.updated_at - a.updated_at)[0];
  const resume = recent?.lesson_id ?? chapters[0].id;
  return (
    <div className="workshop-index">
      <Link to="/workshop">← Workshop</Link>
      <header className="ws-hero">
        <div>
          <h1>{chapters[0].series!.title}</h1>
          <p>
            {space
              ? 'Investigate spacecraft, propulsion and the distances between stars.'
              : projectId === 'dyson-spheres'
                ? 'Could we recognize a civilization by its waste heat? Follow Dyson’s estimate from a science-fiction story to the telescope measurements of a real star.'
                : chapters[0].description}
          </p>
          <Link className="button" to={'/lesson/' + resume}>
            {recent ? 'Resume project' : 'Begin exploring'} <ArrowRight size={17} />
          </Link>
        </div>
        {space && (
          <svg
            viewBox="0 0 360 220"
            role="img"
            aria-label="Illustration of nested planetary orbits around the Sun"
          >
            <defs>
              <radialGradient id={gradient}>
                <stop stopColor="#ffe8a7" />
                <stop offset="1" stopColor="#dda14d" />
              </radialGradient>
            </defs>
            {[42, 67, 96, 136].map((r) => (
              <ellipse
                key={r}
                cx="180"
                cy="110"
                rx={r}
                ry={r * 0.58}
                transform="rotate(-23 180 110)"
                stroke="#a8b8c0"
                opacity={0.55}
                fill="none"
              />
            ))}
            <circle cx="180" cy="110" r="20" fill={`url(#${gradient})`} />
            <circle cx="229" cy="79" r="7" fill="#91b6cc" />
            <circle cx="80" cy="145" r="10" fill="#d2a579" />
            <circle cx="310" cy="75" r="4" fill="#e1e9ef" />
          </svg>
        )}
      </header>
      <div className="ws-summary">
        {projectId === 'dyson-spheres' && (
          <Link to="/workshop/dyson-spheres/review">Try the shadow and sky investigations →</Link>
        )}
        <span>
          {done} / {chapters.length} explored
        </span>
        <progress value={done} max={chapters.length} />
        {space && <Link to="/lesson/space-mission-studio">Mission Design Studio →</Link>}
      </div>
      {space && (
        <p>
          <Link to="/workshop/dyson-spheres">Related investigation · Dyson spheres →</Link>
        </p>
      )}
      {space && (
        <details className="ws-tool-links">
          <summary>Scientific tools</summary>
          <div>
            {[
              ['scale', 'Distance and travel time'],
              ['orbits', 'Orbital mechanics'],
              ['rocket', 'Rocket mass budget'],
              ['power', 'Power and heat'],
              ['humans', 'Habitat resources'],
              ['communication', 'Communication and science'],
              ['mission-studio', 'Mission comparison'],
            ].map(([id, label]) => (
              <Link key={id} to={'/lesson/space-' + id + '?part=experiment'}>
                {label} <ArrowRight size={14} />
              </Link>
            ))}
          </div>
        </details>
      )}
      {[...new Set(chapters.map((l) => l.topic))].map((topic) => (
        <section key={topic} className="ws-part">
          <h2>{topic}</h2>
          {chapters
            .filter((l) => l.topic === topic)
            .map((l) => (
              <Link to={'/lesson/' + l.id} key={l.id} className="ws-chapter">
                <span className="ws-number">{String(l.series!.position).padStart(2, '0')}</span>
                <div>
                  <h3>{l.title}</h3>
                  <p>{l.subtitle}</p>
                </div>
                {visited.find((r) => r.lesson_id === l.id)?.status === 'explored' ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <ArrowRight size={19} />
                )}
              </Link>
            ))}
        </section>
      ))}
    </div>
  );
}

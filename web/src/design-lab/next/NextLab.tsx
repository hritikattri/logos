import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, FlaskConical } from 'lucide-react';
import { Mark } from '../../components/Mark';
import { C } from './shared';
import './next.css';
const studies = [
  {
    id: 'derivation',
    name: 'A derivation you can follow',
    short: 'Geometric derivation',
    category: 'GEOMETRY → ALGEBRA',
    description: 'Follow the same areas through subtraction, division, and a limit.',
    action: 'Scrub from the growing square to the derivative.',
    component: lazy(() => import('./Derivation')),
  },
  {
    id: 'director',
    name: 'An explanation you can direct',
    short: 'Directed explanation',
    category: 'NARRATION + CAMERA',
    description: 'Pause a motion lesson, change its parameters, and continue with your values.',
    action: 'Play the explanation, pause, and change a.',
    component: lazy(() => import('./Director')),
  },
  {
    id: 'sketch',
    name: 'Draw what the slope should be',
    short: 'Sketch and compare',
    category: 'DRAWING + FEEDBACK',
    description: 'Sketch a derivative and compare its sign and steepness with the exact curve.',
    action: 'Draw below the original, then compare.',
    component: lazy(() => import('./Sketch')),
  },
  {
    id: 'inverse',
    name: 'Build a vector from its result',
    short: 'Inverse construction',
    category: '3D + CONSTRUCTION',
    description: 'Manipulate a vector until its cross product matches a target normal.',
    action: 'Move v until the distance to target reaches zero.',
    component: lazy(() => import('./Inverse')),
  },
  {
    id: 'assumptions',
    name: 'Find where the claim fails',
    short: 'Counterexample lab',
    category: 'ASSUMPTIONS + LIMITS',
    description: 'Keep continuity and test whether a finite derivative still exists.',
    action: 'Compare a smooth curve, a corner, and a vertical tangent.',
    component: lazy(() => import('./Assumptions')),
  },
  {
    id: 'microscope',
    name: 'Look closer, mathematically',
    short: 'Mathematical microscope',
    category: 'SCALE + LOCAL STRUCTURE',
    description: 'Rescale a shrinking patch and measure how it approaches a line.',
    action: 'Zoom to 10,000×, then inspect the corner.',
    component: lazy(() => import('./Microscope')),
  },
  {
    id: 'pendulum',
    name: 'Measure the limits of a model',
    short: 'Pendulum experiment',
    category: 'SIMULATION + OBSERVATIONS',
    description: 'Compare pendulum dynamics with a small-angle model and analyze CSV data.',
    action: 'Increase the angle, then import the example observations.',
    component: lazy(() => import('./Pendulum')),
  },
  {
    id: 'lenses',
    name: 'One signal, three views',
    short: 'Harmonic views',
    category: 'WAVES + COMPLEX VECTORS',
    description: 'Connect a waveform, rotating vectors, and its harmonic amplitudes.',
    action: 'Play the phase and mute the third harmonic.',
    component: lazy(() => import('./Lenses')),
  },
  {
    id: 'notebook',
    name: 'Keep an experiment you can replay',
    short: 'Replayable notebook',
    category: 'RECORD + BRANCH + EXPORT',
    description:
      'Record parameters and camera states, revisit frames, and branch an investigation.',
    action: 'Replay an example, branch it, then save and export.',
    component: lazy(() => import('./Notebook')),
  },
  {
    id: 'studio',
    name: 'Author a complete working lesson',
    short: 'Lesson studio',
    category: 'AUTHORING + PORTABLE OUTPUT',
    description:
      'Edit a lesson, test parameter extremes, and export an offline interactive edition.',
    action: 'Edit the explanation, then open the exported HTML.',
    component: lazy(() => import('./Studio')),
  },
] as const;
function Thumbnail({ index }: { index: number }) {
  const color = [
    C.green,
    C.blue,
    C.rose,
    C.green,
    C.rose,
    C.amber,
    C.blue,
    C.green,
    C.amber,
    C.rose,
  ][index];
  return (
    <svg className="nx-thumbnail" viewBox="0 0 400 190" aria-hidden="true">
      <defs>
        <pattern id={`thumb-${index}`} width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M25 0H0V25" stroke="#dce4d8" fill="none" />
        </pattern>
      </defs>
      <rect width="400" height="190" fill="url(#thumb-${index})" />
      {index === 0 ? (
        <g>
          <rect x="130" y="55" width="100" height="100" fill="#c7d6c9" />
          <rect x="230" y="55" width="28" height="100" fill={C.green} />
          <rect x="130" y="27" width="100" height="28" fill={C.amber} />
          <rect x="230" y="27" width="28" height="28" fill={C.rose} />
        </g>
      ) : index === 3 ? (
        <g transform="translate(190 135)">
          <path d="M-110 18L100 -28M0 40V-110M-85 -50L90 50" fill="none" stroke="#a8baae" />
          <path d="M0 0L80 25L123 -15L43 -40Z" fill="#81b4a8" fillOpacity=".4" />
          <path d="M0 0L80 25M0 0L43 -40" stroke={C.amber} strokeWidth="5" />
          <path d="M0 0L-25 -95" stroke={C.rose} strokeWidth="5" />
        </g>
      ) : index === 6 ? (
        <g>
          <path d="M110 30H290M200 30V160" stroke="#aab9ac" strokeDasharray="4 5" />
          <path d="M200 30L275 130" stroke={C.ink} strokeWidth="3" />
          <circle cx="275" cy="130" r="18" fill={color} />
          <path d="M200 150A120 120 0 0 0 300 95" fill="none" stroke={C.amber} />
        </g>
      ) : index === 7 ? (
        <g>
          <circle cx="170" cy="95" r="57" fill="none" stroke="#99b6a7" />
          <path d="M170 95L214 59L240 78L251 65" stroke={C.green} strokeWidth="4" fill="none" />
          <circle cx="251" cy="65" r="5" fill={C.rose} />
          <path d="M290 145V45M315 145V100M340 145V119" stroke={C.amber} strokeWidth="15" />
        </g>
      ) : index === 8 ? (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${45 + i * 105} ${30 + i * 13})`}>
              <rect width="90" height="100" rx="7" fill="#fffdf6" stroke="#a6bba9" />
              <path d="M12 85Q35 10 78 48" fill="none" stroke={color} strokeWidth="2" />
            </g>
          ))}
        </g>
      ) : index === 9 ? (
        <g>
          <rect x="50" y="25" width="300" height="145" rx="7" fill="#fffdf6" stroke="#a6bba9" />
          <path d="M68 48H146M68 67H132M68 97H142M68 120H128" stroke="#aab9ac" strokeWidth="6" />
          <path d="M180 140Q235 22 320 125" fill="none" stroke={color} strokeWidth="3" />
        </g>
      ) : (
        <g>
          <path d="M50 150H350M200 30V165" stroke="#afc1b3" />
          <path
            d={
              index === 4
                ? 'M70 50L200 145L330 50'
                : index === 5
                  ? 'M75 150Q200 5 330 150'
                  : 'M70 150C145 140 165 30 245 65S310 135 340 40'
            }
            stroke={color}
            strokeWidth="4"
            fill="none"
          />
          {index === 2 ? (
            <path
              d="M75 60Q200 150 330 60"
              fill="none"
              stroke={C.green}
              strokeWidth="2"
              strokeDasharray="6 5"
            />
          ) : (
            <path
              d="M130 155L290 45"
              stroke={C.rose}
              strokeWidth="2"
              strokeDasharray={index === 5 ? '5 4' : undefined}
            />
          )}
          <circle cx="230" cy="85" r="6" fill={C.amber} />
        </g>
      )}
    </svg>
  );
}
export default function NextLab() {
  const read = () => new URLSearchParams(location.search).get('study') ?? '',
    [id, setId] = useState(read);
  useEffect(() => {
    const update = () => setId(read());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  const choose = (next: string) => {
    const u = new URL(location.href);
    u.searchParams.set('collection', 'next');
    if (next) u.searchParams.set('study', next);
    else u.searchParams.delete('study');
    history.pushState(null, '', u);
    setId(next);
    window.scrollTo(0, 0);
  };
  const current = studies.find((s) => s.id === id),
    index = studies.findIndex((s) => s.id === id),
    Component = current?.component;
  return (
    <div className="poc nx">
      <header className="nx-header">
        <a className="nx-brand" href="/design-lab">
          <Mark small />
          logos<span>.</span>
        </a>
        <span className="nx-header-label">DESIGN LAB / COLLECTION 02</span>
        <a href="/design-lab">
          <ArrowLeft size={16} /> Approved studies
        </a>
      </header>
      {!current ? (
        <main className="nx-gallery">
          <div className="nx-gallery-intro">
            <span className="nx-kicker">TEN WORKING PROTOTYPES</span>
            <h1>Try the next ten.</h1>
            <p>
              Each study demonstrates one proposed feature through an actual mathematical example.
              Open a study, change its inputs, and inspect the result.
            </p>
            <a className="nx-approved" href="/design-lab">
              <Check size={18} /> The original three studies remain available.
            </a>
          </div>
          <div className="nx-gallery-grid">
            {studies.map((s, i) => (
              <a
                key={s.id}
                href={`?collection=next&study=${s.id}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
                    e.preventDefault();
                    choose(s.id);
                  }
                }}
              >
                <Thumbnail index={i} />
                <div className="nx-gallery-card">
                  <span className="nx-kicker">
                    {String(i + 1).padStart(2, '0')} / {s.category}
                  </span>
                  <h2>{s.name}</h2>
                  <p>{s.description}</p>
                  <span className="nx-open">
                    Open working study <ArrowUpRight size={18} />
                  </span>
                </div>
              </a>
            ))}
          </div>
          <footer className="nx-footer">
            Local prototypes for product review. Existing courses and learning records are separate.
          </footer>
        </main>
      ) : (
        <div className="nx-shell">
          <aside className="nx-sidebar">
            <button className="nx-back" onClick={() => choose('')}>
              <ArrowLeft size={16} /> All ten studies
            </button>
            <nav aria-label="Working studies">
              {studies.map((s, i) => (
                <button
                  key={s.id}
                  aria-current={s.id === id ? 'page' : undefined}
                  onClick={() => choose(s.id)}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {s.short}
                </button>
              ))}
            </nav>
            <div className="nx-sidebar-note">
              <FlaskConical size={20} />
              <p>
                Working prototypes.
                <br />
                No changes to existing lessons.
              </p>
            </div>
          </aside>
          <main className="nx-content">
            <header className="nx-study-header">
              <span className="nx-kicker">
                {String(index + 1).padStart(2, '0')} / {current.category}
              </span>
              <h1>{current.name}</h1>
              <p>{current.description}</p>
              <div className="nx-try">
                <span>TRY THIS</span>
                {current.action}
              </div>
            </header>
            <div className="nx-study" data-study={current.id} key={current.id}>
              <Suspense fallback={<div className="nx-loading">Opening the working example…</div>}>
                {Component && <Component />}
              </Suspense>
            </div>
            <footer className="nx-study-footer">
              <button disabled={index === 0} onClick={() => choose(studies[index - 1].id)}>
                ← Previous study
              </button>
              <button onClick={() => choose('')}>All studies</button>
              <button
                disabled={index === studies.length - 1}
                onClick={() => choose(studies[index + 1].id)}
              >
                Next study →
              </button>
            </footer>
          </main>
        </div>
      )}
    </div>
  );
}

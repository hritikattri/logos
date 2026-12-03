import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight } from 'lucide-react';
import '../components/learning/original.css';
import '../components/learning/learning.css';
import './explanation.css';
const studies = [
  {
    id: 'context',
    title: 'Build the missing context',
    question: 'What is a cross product actually trying to measure?',
    description:
      'Twelve frames, from one arrow to an oriented area. Each frame introduces one idea.',
    tag: '12 interactive frames',
    Component: lazy(() => import('./ContextStory')),
  },
  {
    id: 'situation',
    title: 'Experience it before naming it',
    question: 'Which way is this hill steeper?',
    description:
      'Walk east and north across a 3D landscape. Meet partial derivatives after measuring the climb.',
    tag: 'A situation before symbols',
    Component: lazy(() => import('./Hillside')),
  },
  {
    id: 'worked',
    title: 'Stay with one example',
    question: 'Why does differentiating a product need two terms?',
    description: 'Follow the same growing rectangle from its original area to its limiting rate.',
    tag: 'One continuous derivation',
    Component: lazy(() => import('./WorkedExample')),
  },
  {
    id: 'trace',
    title: 'Follow any number home',
    question: 'Where did that 0.6 square centimetres come from?',
    description: 'Select an area, inspect its ingredients, then trace each ingredient to an input.',
    tag: 'Inspectable calculations',
    Component: lazy(() => import('./TraceNumbers')),
  },
  {
    id: 'language',
    title: 'Let the equation earn its place',
    question: 'How does a sentence turn into a derivative?',
    description: 'Connect plain language to pieces, measurements, ratios, and finally a limit.',
    tag: 'Words → measurements → symbols',
    Component: lazy(() => import('./Language')),
  },
  {
    id: 'contrast',
    title: 'Change one assumption',
    question: 'What if only one side of the rectangle grew?',
    description: 'Two worlds share the same nudge. Change only the second side’s growth rule.',
    tag: 'A controlled comparison',
    Component: lazy(() => import('./TwoWorlds')),
  },
  {
    id: 'construct',
    title: 'Build the picture yourself',
    question: 'Can I construct a slope instead of being shown one?',
    description:
      'Place two points, connect them, measure the triangle, and shrink its horizontal gap.',
    tag: 'A guided construction',
    Component: lazy(() => import('./Construct')),
  },
  {
    id: 'detours',
    title: 'Take the detour you need',
    question: 'Perpendicular to one arrow—isn’t that enough?',
    description:
      'Open a small visual explanation for the exact point that is stopping you. Return to your model.',
    tag: 'Three focused visual detours',
    Component: lazy(() => import('./Detours')),
  },
  {
    id: 'state',
    title: 'Explain this exact picture',
    question: 'What am I looking at after I move the controls?',
    description:
      'The explanation follows actual values, input order, and even the collapsed, zero-area case.',
    tag: 'State-aware explanation',
    Component: lazy(() => import('./ExplainState')),
  },
  {
    id: 'handover',
    title: 'Hand the work over gradually',
    question: 'Can I use the idea without copying the example?',
    description:
      'Watch one solution, finish one piece, then calculate a nearby example with optional help.',
    tag: 'Worked → partial → independent',
    Component: lazy(() => import('./Handover')),
  },
] as const;
export const studyIds = studies.map((s) => s.id);
function readId() {
  return new URLSearchParams(location.search).get('study');
}
export default function ExplanationLab() {
  const [id, setId] = useState(readId),
    [visited, setVisited] = useState<string[]>([]),
    index = studies.findIndex((s) => s.id === id),
    study = studies[index];
  useEffect(() => {
    const back = () => setId(readId());
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);
  useEffect(() => {
    document.title = study ? `${study.title} · Logos studies` : 'Explanation studies · Logos';
    if (study) setVisited((v) => (v.includes(study.id) ? v : [...v, study.id]));
  }, [study]);
  function navigate(next: string | null) {
    history.pushState(null, '', next ? `/explanation-lab?study=${next}` : '/explanation-lab');
    setId(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  const Component = study?.Component;
  return (
    <div className="ex learning">
      <header className="ex-topbar">
        <a className="ex-brand" href="/" aria-label="Logos home">
          <BookOpen size={23} />
          <strong>logos</strong>
        </a>
        <span className="ex-top-label">EXPLANATION STUDIES</span>
        <a className="ex-return" href="/">
          Open your library
          <ArrowRight size={16} />
        </a>
      </header>
      <main id="main-content" className="ex-main">
        {study && Component ? (
          <>
            <div className="ex-study-nav">
              <button onClick={() => navigate(null)}>
                <ArrowLeft size={17} />
                All ten studies
              </button>
              <span>{String(index + 1).padStart(2, '0')} / 10</span>
              <button onClick={() => navigate(studies[(index + 1) % studies.length].id)}>
                Next study
                <ArrowRight size={17} />
              </button>
            </div>
            <header className="ex-study-heading">
              <span className="ex-eyebrow">{study.tag}</span>
              <h1>{study.title}</h1>
              <p>{study.question}</p>
            </header>
            <Suspense
              fallback={
                <p className="ex-loading" role="status">
                  Preparing this explanation…
                </p>
              }
            >
              <div key={study.id} className="ex-study" data-study={study.id}>
                <Component />
              </div>
            </Suspense>
            <footer className="ex-study-bottom">
              <p>Review the teaching approach: did the interaction make the idea clearer?</p>
              <button onClick={() => navigate(studies[(index + 1) % studies.length].id)}>
                Explore study {String(((index + 1) % 10) + 1).padStart(2, '0')}
                <ArrowRight size={17} />
              </button>
            </footer>
          </>
        ) : (
          <>
            <header className="ex-gallery-heading">
              <div>
                <span className="ex-eyebrow">A REVIEW COLLECTION · TEN WORKING EXAMPLES</span>
                <h1>
                  Make the idea
                  <br />
                  <em>make sense.</em>
                </h1>
                <p>
                  A diagram is useful when you know what to look for. These studies try ten ways to
                  build that understanding.
                </p>
                <button className="ex-primary" onClick={() => navigate('context')}>
                  Start with the twelve-frame story
                  <ArrowRight size={18} />
                </button>
              </div>
              <aside className="ex-gallery-note">
                <span className="ex-note-index">01—10</span>
                <h2>
                  Try the explanation.
                  <br />
                  Judge the understanding.
                </h2>
                <p>
                  Each study is a complete interaction. Several use the same rectangle, so you can
                  compare approaches without learning a new example every time.
                </p>
                <span className="ex-visited">{visited.length} of 10 opened this visit</span>
              </aside>
            </header>
            <div className="ex-gallery-grid">
              {studies.map((s, i) => (
                <a
                  key={s.id}
                  className="ex-card"
                  href={`?study=${s.id}`}
                  onClick={(e) => {
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      navigate(s.id);
                    }
                  }}
                >
                  <div className="ex-card-image">
                    <img loading="eager" src={`/explanation-previews/${s.id}.jpg`} alt="" />
                    <span className="ex-card-number">{String(i + 1).padStart(2, '0')}</span>
                    {visited.includes(s.id) && (
                      <span className="ex-card-seen">
                        <Check size={13} />
                        Opened
                      </span>
                    )}
                  </div>
                  <div className="ex-card-copy">
                    <span className="ex-eyebrow">{s.tag}</span>
                    <h2>{s.title}</h2>
                    <p className="ex-card-question">{s.question}</p>
                    <p>{s.description}</p>
                    <span className="ex-card-link">
                      Try this explanation
                      <ChevronRight size={18} />
                    </span>
                  </div>
                </a>
              ))}
            </div>
            <footer className="ex-gallery-footer">
              These studies are separate from the courses in your library. Review them in any order.
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

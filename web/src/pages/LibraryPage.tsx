import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, BookOpen, Clock3, Search, Sprout } from 'lucide-react';
import { Preview } from '../components/Preview';
import { CombiningPreview } from '../components/CombiningPreview';
import { useRecords } from '../lib/useRecords';
import type { Catalog, Lesson, Progress } from '../lib/types';
export function LibraryPage({ catalog }: { catalog: Catalog }) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('all');
  const [status, setStatus] = useState('all');
  const { records, error } = useRecords();
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.key === '/' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !target.matches('input,textarea,[contenteditable]')
      ) {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = catalog.lessons.filter((lesson) => {
    const haystack = [
      lesson.title,
      lesson.description,
      lesson.topic,
      lesson.subject,
      ...lesson.tags,
      ...lesson.objectives,
    ]
      .join(' ')
      .toLowerCase();
    const record = records.find((p) => p.lesson_id === lesson.id);
    return (
      terms.every((term) => haystack.includes(term)) &&
      (subject === 'all' || lesson.subject === subject) &&
      (status === 'all' || (status === 'new' ? !record : record?.status === status))
    );
  });
  const latest = records.find((record) =>
    catalog.lessons.some((lesson) => lesson.id === record.lesson_id),
  );
  return (
    <div className="library-page page-enter">
      <section className="library-intro">
        <div>
          <p className="eyebrow">
            <span className="tiny-line" />
            LESS CONSUMING. MORE UNDERSTANDING.
          </p>
          <h1>
            Make an idea <em>yours.</em>
          </h1>
          <p className="intro-copy">
            A place to pull things apart, see what changes,
            <br className="desktop-break" /> and put your understanding back together.
          </p>
        </div>
        <div className="intro-sketch" aria-hidden="true">
          <svg viewBox="0 0 160 130">
            <ellipse cx="80" cy="65" rx="63" ry="25" transform="rotate(-35 80 65)" />
            <ellipse cx="80" cy="65" rx="63" ry="25" transform="rotate(35 80 65)" />
            <circle cx="80" cy="65" r="41" />
            <circle cx="80" cy="65" r="4" className="sketch-center" />
            <circle cx="42" cy="90" r="5" className="sketch-point" />
          </svg>
          <span>A little curiosity goes a long way.</span>
        </div>
      </section>
      {latest && (
        <Link className="continue-strip" to={`/lesson/${latest.lesson_id}`}>
          <span className="continue-icon">
            <ArrowDownRight size={21} />
          </span>
          <div>
            <span className="eyebrow">PICK UP THE THREAD</span>
            <strong>{latest.location}</strong>
          </div>
          <span className="continue-action">
            Continue
            <ArrowRight size={17} />
          </span>
        </Link>
      )}
      <div className="library-tools">
        <div className="section-title">
          <span className="section-index">01 /</span>
          <h2>The library</h2>
          <span className="count-badge">{catalog.lessons.length}</span>
        </div>
        <label className="search-box">
          <Search size={17} />
          <input
            ref={search}
            type="search"
            aria-label="Search the library"
            placeholder="Find an idea…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd>/</kbd>
        </label>
      </div>
      <div className="filter-row">
        <div className="subject-filters" aria-label="Filter by subject">
          <button
            className={subject === 'all' ? 'selected' : ''}
            aria-pressed={subject === 'all'}
            onClick={() => setSubject('all')}
          >
            All explorations
          </button>
          {[...new Set(catalog.lessons.map((l) => l.subject))].sort().map((name) => (
            <button
              key={name}
              className={subject === name ? 'selected' : ''}
              aria-pressed={subject === name}
              onClick={() => setSubject(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="status-filter">
          <span className="sr-only">Filter by progress</span>
          <select
            aria-label="Filter by progress"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">Any progress</option>
            <option value="new">Not started</option>
            <option value="in_progress">In progress</option>
            <option value="explored">Explored</option>
          </select>
        </label>
      </div>
      {error && (
        <p className="inline-warning" role="alert">
          Your saved practice couldn’t be read. {error}
        </p>
      )}
      <div className="lesson-grid" aria-live="polite">
        {filtered.length ? (
          filtered.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              record={records.find((p) => p.lesson_id === lesson.id)}
            />
          ))
        ) : (
          <div className="empty">
            <Search size={26} />
            <h3>No ideas found here yet.</h3>
            <p>Try a different search or clear your filters.</p>
            <button
              className="text-button"
              onClick={() => {
                setQuery('');
                setSubject('all');
                setStatus('all');
              }}
            >
              Clear search & filters
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
      <div className="library-bottom">
        <Sprout size={22} />
        <div>
          <strong>A small library, built with intention.</strong>
          <p>
            Each exploration starts with something you can see and change. Follow a question
            further.
          </p>
        </div>
        <span>ROOM TO GROW ↗</span>
      </div>
    </div>
  );
}
function LessonCard({ lesson, record }: { lesson: Lesson; record?: Progress }) {
  return (
    <article className="lesson-card">
      <Link className="card-art" to={`/lesson/${lesson.id}`} aria-label={`Explore ${lesson.title}`}>
        <span className="art-label">AN INTERACTIVE EXPLORATION</span>
        {lesson.renderer === 'geometric-derivatives' ? (
          <Preview />
        ) : lesson.renderer === 'combining-functions' ? (
          <CombiningPreview />
        ) : (
          <div className="generic-preview">
            <span>{lesson.subject}</span>
            <strong>{lesson.topic}</strong>
          </div>
        )}
        <span className="art-caption">
          {lesson.renderer === 'geometric-derivatives'
            ? 'What does a little change look like?'
            : lesson.renderer === 'combining-functions'
              ? 'Follow the nudge. Find the rule.'
              : 'An idea to make your own.'}
        </span>
        <span className="art-arrow">
          <ArrowRight size={22} />
        </span>
      </Link>
      <div className="card-copy">
        <div className="card-meta">
          <span>{lesson.subject}</span>
          <span className="meta-dot">/</span>
          <span>{lesson.topic}</span>
          <span className={`lesson-status ${record ? 'started' : ''}`}>
            {record?.status === 'explored' ? 'Explored' : record ? 'In progress' : 'Start here'}
          </span>
        </div>
        <h2>
          <Link to={`/lesson/${lesson.id}`}>{lesson.title}</Link>
        </h2>
        <p className="card-description">{lesson.description}</p>
        <div className="card-details">
          <span>
            <Clock3 size={14} />
            About {lesson.suggested_minutes} min
          </span>
          <span>
            <BookOpen size={14} />
            {lesson.outline.length} parts to explore
          </span>
        </div>
        <div className="card-divider" />
        <p className="takeaway-label">YOU’LL LEAVE WITH</p>
        <p className="takeaway">{lesson.objectives[0]}</p>
        <Link className="button" to={`/lesson/${lesson.id}`}>
          {record ? 'Continue exploring' : 'Open the exploration'}
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
}

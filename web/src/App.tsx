import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  CircleHelp,
  Expand,
  Feather,
  Focus,
  Library,
  Telescope,
  Orbit,
  X,
  Search as SearchIcon,
  Network,
  Archive,
} from 'lucide-react';
import { LocalReview, ReviewBadge } from './pages/LocalReview';
import { Mark } from './components/Mark';
import { Loading, ErrorState } from './components/Feedback';
import { WorkshopPage } from './pages/WorkshopPage';
import { LibraryPage } from './pages/LibraryPage';
import { LessonPage } from './pages/LessonPage';
import { Practice } from './pages/Practice';
import { KnowledgeSearch } from './pages/KnowledgeSearch';
import { Concepts } from './pages/Concepts';
import { WorkspaceData } from './pages/WorkspaceData';
import { request } from './lib/api';
import { collectionOf } from './lib/catalog';
import type { Catalog } from './lib/types';
const DysonReview = lazy(() => import('./pages/DysonReview'));
const ExperimentPreview = lazy(() => import('./pages/ExperimentPreview'));
const ChainRuleRecall = lazy(() => import('./lessons/combining-functions/ChainRuleRecall'));
const ProductRuleRecall = lazy(() => import('./lessons/combining-functions/ProductRuleRecall'));
const DesignGallery = lazy(() =>
  import('./pages/DesignGallery').then((module) => ({ default: module.DesignGallery })),
);
export default function App() {
  const where = useLocation();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [focus, setFocus] = useState(() => where.pathname.startsWith('/lesson/'));
  const [help, setHelp] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const catalogReady = useRef(false);
  const pageNames: Record<string, string> = {
    '/lesson/combining-functions/chain-rule': 'The chain rule',
    '/lesson/combining-functions/product-rule': 'The product rule',
    '/search': 'Search',
    '/concepts': 'Concepts',
    '/workspace': 'Workspace data',
    '/author/experiments': 'Experiment preview',
    '/design': 'Interface components',
  };
  const pageName = pageNames[where.pathname];
  const lessonPage = where.pathname.startsWith('/lesson/');
  const currentLesson = catalog?.lessons.find(
    (lesson) => where.pathname === `/lesson/${lesson.id}`,
  );
  useEffect(() => {
    document.title = currentLesson
      ? `${currentLesson.title} · Logos`
      : pageName
        ? `${pageName} · Logos`
        : where.pathname === '/practice'
          ? 'Your practice · Logos'
          : 'Logos · Make an idea yours';
  }, [currentLesson, where.pathname, pageName]);
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = new URLSearchParams(where.search).get('preview') === '1';
  useEffect(() => {
    let live = true;
    const load = () =>
      request<Catalog>('/api/catalog')
        .then((next) => {
          if (live) {
            catalogReady.current = true;
            setCatalog(next);
            setError('');
            setPreviewError('');
          }
        })
        .catch((e) => {
          if (live) {
            if (catalogReady.current) setPreviewError(String(e));
            else setError(String(e));
          }
        });
    void load();
    const timer = preview ? setInterval(() => void load(), 1500) : undefined;
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [preview]);
  useEffect(() => {
    window.scrollTo(0, 0);
    setFocus(lessonPage);
  }, [where.pathname, lessonPage]);
  useEffect(() => {
    if (help) dialog.current?.showModal();
    else dialog.current?.close();
  }, [help]);
  return (
    <div className={`app-shell ${focus ? 'focused' : ''}`}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="Logos home">
          <Mark />
          <span>
            logos<span className="brand-period">.</span>
          </span>
        </Link>
        <div className="sidebar-caption">A WORKBENCH FOR UNDERSTANDING</div>
        <nav aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive || (currentLesson && collectionOf(currentLesson) === 'learn')
                ? 'active'
                : undefined
            }
          >
            <Library size={19} />
            Learn
            <ChevronRight className="nav-chevron" size={14} />
          </NavLink>
          <NavLink
            to="/research"
            className={({ isActive }) =>
              isActive || (currentLesson && collectionOf(currentLesson) === 'research')
                ? 'active'
                : undefined
            }
          >
            <Telescope size={19} />
            Research
            <ChevronRight className="nav-chevron" size={14} />
          </NavLink>
          <NavLink
            to="/workshop"
            className={({ isActive }) =>
              isActive || currentLesson?.collection === 'workshop' ? 'active' : undefined
            }
          >
            <Orbit size={19} />
            Workshop
            <ChevronRight className="nav-chevron" size={14} />
          </NavLink>
          <NavLink to="/practice">
            <Feather size={19} />
            Your practice
            <ChevronRight className="nav-chevron" size={14} />
          </NavLink>
          <NavLink to="/search">
            <SearchIcon size={19} />
            Search
          </NavLink>
          <NavLink to="/concepts">
            <Network size={19} />
            Concepts
          </NavLink>
          <NavLink to="/workspace">
            <Archive size={19} />
            Workspace data
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-quote">
            <span>“</span>What I cannot create,
            <br />I do not understand.<small>RICHARD FEYNMAN</small>
          </div>
          <button className="sidebar-help" onClick={() => setHelp(true)}>
            <CircleHelp size={16} />A note on this space
          </button>
          <div className="local-label">
            <span className="live-dot" />
            Yours. Local. Unhurried.
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <Link to="/" className="mobile-brand" aria-label="Logos home">
              <Mark small />
            </Link>
            <span>
              {lessonPage
                ? currentLesson && collectionOf(currentLesson) === 'research'
                  ? 'Research exploration'
                  : currentLesson?.collection === 'workshop'
                    ? `Workshop / ${currentLesson.series?.title ?? 'Project'}`
                    : 'The learning lab'
                : where.pathname.startsWith('/workshop')
                  ? 'Workshop'
                  : where.pathname === '/practice'
                    ? 'Your practice'
                    : where.pathname === '/research'
                      ? 'The research library'
                      : 'The learning library'}
            </span>
            <span className="breadcrumb-slash">/</span>
            <span>{lessonPage ? (currentLesson?.subject ?? 'Lesson') : 'Logos'}</span>
          </div>
          <div className="topbar-right">
            <span className="offline-label">
              <span className="live-dot" />
              Local workspace
            </span>
            {lessonPage && (
              <button
                className="text-button focus-button"
                aria-pressed={focus}
                onClick={() => setFocus(!focus)}
              >
                {focus ? <Expand size={15} /> : <Focus size={15} />}
                {focus ? 'Show library' : 'Focus'}
              </button>
            )}
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {preview && (currentLesson || where.pathname === '/workshop/dyson-spheres/review') && (
            <ReviewBadge id={currentLesson?.id ?? '@dyson-review'} />
          )}
          {previewError && (
            <p className="ui-notice ui-notice-error" role="alert">
              Preview update failed: {previewError}. The last valid lesson is still shown.
            </p>
          )}
          {error ? (
            <ErrorState message={error} retry={() => location.reload()} />
          ) : !catalog ? (
            <Loading />
          ) : (
            <Routes>
              <Route
                path="/lesson/combining-functions/chain-rule"
                element={
                  <Suspense fallback={<Loading />}>
                    <ChainRuleRecall />
                  </Suspense>
                }
              />
              <Route
                path="/lesson/combining-functions/product-rule"
                element={
                  <Suspense fallback={<Loading />}>
                    <ProductRuleRecall />
                  </Suspense>
                }
              />
              <Route
                path="/"
                element={<LibraryPage key="learn" catalog={catalog} collection="learn" />}
              />
              <Route
                path="/research"
                element={<LibraryPage key="research" catalog={catalog} collection="research" />}
              />
              <Route path="/author/review" element={<LocalReview catalog={catalog} />} />
              <Route path="/workshop" element={<WorkshopPage catalog={catalog} />} />
              <Route
                path="/workshop/dyson-spheres/review"
                element={
                  <Suspense fallback={<Loading />}>
                    <DysonReview />
                  </Suspense>
                }
              />
              <Route path="/workshop/:projectId" element={<WorkshopPage catalog={catalog} />} />
              <Route path="/practice" element={<Practice catalog={catalog} />} />
              <Route path="/search" element={<KnowledgeSearch catalog={catalog} />} />
              <Route path="/concepts" element={<Concepts catalog={catalog} />} />
              <Route
                path="/author/experiments"
                element={
                  <Suspense fallback={<Loading />}>
                    <ExperimentPreview />
                  </Suspense>
                }
              />
              <Route path="/workspace" element={<WorkspaceData />} />
              <Route
                path="/design"
                element={
                  <Suspense fallback={<Loading />}>
                    <DesignGallery />
                  </Suspense>
                }
              />
              <Route
                path="/lesson/:id"
                element={<LessonPage key={where.pathname} catalog={catalog} />}
              />
              <Route
                path="*"
                element={
                  <div className="empty">
                    <h1>This page has wandered off.</h1>
                    <Link className="button" to="/">
                      Back to the library
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                }
              />
            </Routes>
          )}
        </main>
        <footer className="app-footer">
          <span>
            LOGOS <span className="footer-dot">·</span> A lifelong work in progress.
          </span>
          <span>Build an intuition. Test it. Keep asking.</span>
        </footer>
      </div>
      <dialog
        ref={dialog}
        onCancel={() => setHelp(false)}
        onClick={(event) => {
          if (event.target === dialog.current) setHelp(false);
        }}
      >
        <button
          className="dialog-close icon-button"
          aria-label="Close note"
          onClick={() => setHelp(false)}
        >
          <X size={20} />
        </button>
        <Mark />
        <p className="eyebrow">A note on this space</p>
        <h2>Understanding takes making.</h2>
        <p>
          Move a slider. Make a prediction. Follow the pieces into an equation. The aim is to leave
          with a way of thinking you can use again.
        </p>
        <p>
          Your experiments and reflections are saved in this workspace. There are no streaks or
          deadlines. Revisit anything; take the time it needs.
        </p>
        <button className="button" onClick={() => setHelp(false)}>
          Let’s explore
          <ArrowRight size={16} />
        </button>
      </dialog>
    </div>
  );
}

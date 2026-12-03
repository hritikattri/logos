import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './styles.css';
import './lesson.css';
import './theme.css';
import './product.css';
import './components/lesson/lesson.css';
import { studyDestination } from './lib/studyDestinations';
const DesignLab = import.meta.env.DEV ? lazy(() => import('./design-lab/DesignLab')) : null;
const ExplanationLab = lazy(() => import('./explanation-lab/ExplanationLab'));
if (!import.meta.env.DEV && location.pathname === '/design-lab')
  history.replaceState(null, '', studyDestination(location.search));
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      {location.pathname === '/explanation-lab' ? (
        <Suspense fallback={<p style={{ padding: 40 }}>Opening explanation studies…</p>}>
          <ExplanationLab />
        </Suspense>
      ) : location.pathname === '/design-lab' && DesignLab ? (
        <Suspense fallback={<p style={{ padding: 40 }}>Opening the design lab…</p>}>
          <DesignLab />
        </Suspense>
      ) : (
        <BrowserRouter>
          <App />
        </BrowserRouter>
      )}
    </ErrorBoundary>
  </React.StrictMode>,
);

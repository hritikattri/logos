import { ChevronDown } from 'lucide-react';
import { lazy, Suspense } from 'react';
import type { ComponentType } from 'react';
import catalog from './catalog.json';
export interface ExperimentProps {
  name: string;
  saved: unknown;
  change: (v: unknown) => void;
}
const families: Record<string, ComponentType<ExperimentProps>> = {
  dyson: lazy(() => import('../lessons/dyson-workshop/Experiment')),
  space: lazy(() => import('./Space')),
  algebra: lazy(() => import('./Area')),
};
export function RegisteredExperiment({
  id,
  saved,
  change,
}: {
  id: string;
  saved: unknown;
  change: (v: unknown) => void;
}) {
  if (!Object.hasOwn(catalog, id))
    return <p role="alert">This version of Logos cannot open this experiment.</p>;
  const entry = catalog[id as keyof typeof catalog];
  const View = families[entry.family];
  if (!View) return <p role="alert">This experiment family is unavailable.</p>;
  return (
    <Suspense fallback={<p>Loading experiment…</p>}>
      <View name={entry.name} saved={saved} change={change} />
      <details className="experiment-sources">
        <summary>
          Model references <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <ul>
          {entry.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url}>{s.title}</a> · {s.note}
            </li>
          ))}
        </ul>
      </details>
    </Suspense>
  );
}

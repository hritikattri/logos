import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import catalog from '../experiments/catalog.json';
import { RegisteredExperiment } from '../experiments/RegisteredExperiment';
function IsolatedExperiment({ id }: { id: string }) {
  const [saved, change] = useState<unknown>(null);
  return <RegisteredExperiment id={id} saved={saved} change={change} />;
}
export default function ExperimentPreview() {
  const [params, setParams] = useSearchParams();
  const id = params.get('model') ?? 'algebra.signed-area.v1';
  return (
    <article className="experiment-preview">
      <h1>Experiment preview</h1>
      <label>
        Experiment{' '}
        <select value={id} onChange={(e) => setParams({ model: e.target.value })}>
          {Object.entries(catalog).map(([key, e]) => (
            <option key={key} value={key}>
              {e.title}
            </option>
          ))}
        </select>
      </label>
      <IsolatedExperiment key={id} id={id} />
    </article>
  );
}

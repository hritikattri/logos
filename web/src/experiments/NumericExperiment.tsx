import type { ReactNode } from 'react';
import type { Model, Values, Result } from '../science/model';
import { restore } from '../science/model';
import { Range } from '../components/ui/Range';
import { MathText } from '../components/Math';
import './numeric.css';
export const fmt = (n: number) =>
  Math.abs(n) > 1e6 || (Math.abs(n) > 0 && Math.abs(n) < 0.001)
    ? n.toExponential(3)
    : n.toLocaleString('en-US', { maximumFractionDigits: 5 });
function ResultRow({ result }: { result: Result }) {
  return (
    <section className="result-row">
      <div className="result-heading">
        <span>{result.label}</span>
        <strong>
          {fmt(result.value)} {result.unit && <span>{result.unit}</span>}
        </strong>
      </div>
      <div className="result-working">
        <div className="result-law" role="group" aria-label={result.label + ' rule'} tabIndex={0}>
          <MathText tex={result.law} display />
        </div>
        {result.calculation.split('\n\n').map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {result.tex && (
          <div
            className="result-equation"
            role="group"
            aria-label={result.label + ' calculation'}
            tabIndex={0}
          >
            <MathText tex={result.tex} display />
          </div>
        )}
      </div>
    </section>
  );
}
export function NumericExperiment({
  model,
  saved,
  change,
  children,
  formatControl,
}: {
  model: Model;
  saved: unknown;
  change: (values: Values) => void;
  children?: (values: Values) => ReactNode;
  formatControl?: (key: string, value: number) => string | undefined;
}) {
  const v = restore(model, saved);
  return (
    <section className="numeric-experiment ws-model" aria-label="Interactive model">
      <header>
        <h3>{model.title}</h3>
        <button onClick={() => change(restore(model, null))}>Reset model</button>
      </header>
      <p>{model.context}</p>
      {children?.(v)}
      <div className="numeric-controls">
        {model.controls.map((c) =>
          c.choices ? (
            <label key={c.key} className="experiment-select">
              {c.label}
              <select
                value={v[c.key]}
                onChange={(event) => change({ ...v, [c.key]: Number(event.target.value) })}
              >
                {c.choices.map((choice, i) => (
                  <option value={i} key={choice}>
                    {choice}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <Range
              key={c.key}
              label={c.label}
              value={v[c.key]}
              min={c.min}
              max={c.max}
              step={c.step}
              onChange={(n) => change({ ...v, [c.key]: n })}
              format={(n) => formatControl?.(c.key, n) ?? fmt(n)}
            />
          ),
        )}
      </div>
      <div className="experiment-results">
        <h4>Results</h4>
        {model.calculate(v).map((result) => (
          <ResultRow key={result.label} result={result} />
        ))}
      </div>
      <p className="experiment-observation">{model.observation(v)}</p>
    </section>
  );
}

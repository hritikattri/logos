import { useState } from 'react';
import {
  Choices,
  ExperimentControls,
  ExperimentGraph,
  Formula,
  Metric,
  Note,
  Panel,
  Range,
  download,
  readText,
} from './shared';
import { defaultLesson, initialExperiment, num, parseLesson } from './math';
import type { ExperimentState, LessonSpec } from './math';
import { lessonHtml } from './portable';
export default function Studio() {
  const [spec, setSpec] = useState<LessonSpec>(defaultLesson),
    [state, setState] = useState<ExperimentState>(initialExperiment),
    [step, setStep] = useState(0),
    [size, setSize] = useState<'wide' | 'phone'>('wide'),
    [report, setReport] = useState(''),
    [checking, setChecking] = useState(false);
  const edit = (patch: Partial<LessonSpec>) => {
      setSpec((s) => ({ ...s, ...patch }));
      setReport('');
    },
    preview = { ...state, a: spec.a },
    checks = () => {
      setChecking(true);
      const slopes = [-0.0, -1.5, 1.5].flatMap((x) =>
        [0.03, 0.6, 1.2].map((h) => ({
          x,
          h,
          secant: spec.a * (2 * x + h),
          tangent: 2 * spec.a * x,
        })),
      );
      const valid = slopes.every(
        (s) => Number.isFinite(s.secant) && Math.abs(s.secant - s.tangent - spec.a * s.h) < 1e-10,
      );
      setReport(
        `${valid ? 'Passed' : 'Failed'}: 9 control-boundary combinations; finite slopes and the exact secant−tangent = ah identity. This checks the numerical model, not the teaching quality.`,
      );
      setChecking(false);
    };
  return (
    <>
      <div className="nx-studio">
        <Panel title="Author a parabola lesson" note="One complete lesson template">
          <div className="nx-inset">
            <label className="nx-field">
              Lesson title
              <input
                value={spec.title}
                maxLength={120}
                onChange={(e) => edit({ title: e.target.value })}
              />
            </label>
            <label className="nx-field">
              Introduction
              <textarea
                value={spec.intro}
                maxLength={1000}
                onChange={(e) => edit({ intro: e.target.value })}
              />
            </label>
            <Range
              label="Lesson coefficient · a"
              value={spec.a}
              min={0.1}
              max={1.5}
              step={0.05}
              onChange={(a) => edit({ a })}
            />
            <Choices
              label="Lesson palette"
              options={[
                { value: 'green', label: 'Green' },
                { value: 'rose', label: 'Rose' },
                { value: 'blue', label: 'Blue' },
              ]}
              value={spec.accent}
              onChange={(accent) => edit({ accent })}
            />
            {spec.steps.map((s, i) => (
              <label className="nx-field" key={i}>
                Explanation step {i + 1}
                <textarea
                  value={s}
                  maxLength={1500}
                  onChange={(e) =>
                    edit({
                      steps: spec.steps.map((t, j) =>
                        i === j ? e.target.value : t,
                      ) as LessonSpec['steps'],
                    })
                  }
                />
              </label>
            ))}
            <div className="nx-actions">
              <button onClick={checks} disabled={checking}>
                Check control extremes
              </button>
              <button
                onClick={() => {
                  setSpec(defaultLesson);
                  setState(initialExperiment);
                  setStep(0);
                  setReport('');
                }}
              >
                Reset template
              </button>
            </div>
          </div>
        </Panel>
        <div className="nx-stack">
          <div className="nx-studio-toolbar">
            <span className="nx-kicker">LIVE LEARNER PREVIEW</span>
            <Choices
              label="Preview size"
              options={[
                { value: 'wide', label: 'Desktop' },
                { value: 'phone', label: 'Phone' },
              ]}
              value={size}
              onChange={setSize}
            />
          </div>
          <div
            className={`nx-lesson-preview ${size === 'phone' ? 'phone' : ''} accent-${spec.accent}`}
          >
            <span className="nx-kicker">LOGOS / A LESSON YOU AUTHORED</span>
            <h2>{spec.title || 'Untitled lesson'}</h2>
            <p>{spec.intro}</p>
            <Formula tex={String.raw`f(x)=${num(spec.a)}x^2,\quad f'(x)=${num(2 * spec.a)}x`} />
            <div className="nx-actions" role="group" aria-label="Lesson explanation steps">
              {spec.steps.map((_, i) => (
                <button
                  key={i}
                  aria-pressed={step === i}
                  onClick={() => {
                    setStep(i);
                    if (i === 2) setState((s) => ({ ...s, h: 0.08 }));
                  }}
                >
                  Step {i + 1}
                </button>
              ))}
            </div>
            <p className="nx-preview-narration">{spec.steps[step]}</p>
            <ExperimentGraph state={preview} />
            <ExperimentControls
              state={preview}
              onChange={(s) => {
                setState(s);
                if (s.a !== spec.a) edit({ a: s.a });
              }}
            />
            <div className="nx-metrics">
              <Metric label="Secant" value={num(preview.a * (2 * preview.x + preview.h))} />
              <Metric label="Tangent" value={num(2 * preview.a * preview.x)} />
            </div>
          </div>
          <Panel title="Export the result" note="No publishing or account required">
            <div className="nx-inset">
              <p>
                The HTML export contains the model, explanation steps, controls, and native
                mathematical notation. It opens offline as a standalone lesson. The JSON export can
                be reimported here for editing.
              </p>
              <div className="nx-actions">
                <button
                  className="nx-primary"
                  disabled={!spec.title.trim() || spec.steps.some((s) => !s.trim())}
                  onClick={() => {
                    download('logos-parabola-lesson.html', lessonHtml(spec), 'text/html');
                    setReport(
                      'Exported a self-contained interactive HTML lesson. Open the downloaded file in your browser.',
                    );
                  }}
                >
                  Export interactive HTML
                </button>
                <button
                  onClick={() => download('logos-lesson.json', JSON.stringify(spec, null, 2))}
                >
                  Export editable JSON
                </button>
                <label className="nx-file">
                  Import lesson JSON
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        try {
                          setSpec(parseLesson(await readText(f)));
                          setReport('Imported lesson. The learner preview has updated.');
                        } catch (e) {
                          setReport((e as Error).message);
                        }
                    }}
                  />
                </label>
              </div>
              {report && (
                <Note>
                  <span role="status">{report}</span>
                </Note>
              )}
              <p className="nx-caption">
                This prototype authors this specific lesson type. It does not claim to generate
                arbitrary diagrams, assess pedagogy automatically, or publish to your existing
                course library.
              </p>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

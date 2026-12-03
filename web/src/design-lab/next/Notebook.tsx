import { useEffect, useRef, useState } from 'react';
import {
  ExperimentControls,
  ExperimentGraph,
  Formula,
  Metric,
  Note,
  Panel,
  Range,
  download,
  readText,
  usePlayback,
} from './shared';
import { initialExperiment, num, parseNotebook } from './math';
import type { ExperimentState, RecordEntry, Snapshot } from './math';
const KEY = 'logos.design-lab.notebook.v1';
const examples: RecordEntry[] = [
  {
    id: 'example-approach',
    title: 'Example · closing the interval',
    question: 'Does the secant slope approach the tangent slope as h shrinks?',
    frames: [1.2, 0.8, 0.4, 0.15, 0.03].map((h, i) => ({
      at: i * 2,
      state: { ...initialExperiment, h },
    })),
  },
  {
    id: 'example-curvature',
    title: 'Example · changing the curvature',
    question: 'Does doubling a double both slopes at the same x and h?',
    frames: [0.3, 0.45, 0.6, 0.9, 1.2].map((a, i) => ({
      at: i * 2,
      state: { ...initialExperiment, a },
    })),
  },
];
function load() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? parseNotebook(saved) : examples;
  } catch {
    return examples;
  }
}
export default function Notebook() {
  const [records, setRecords] = useState<RecordEntry[]>(load),
    [state, setState] = useState<ExperimentState>(initialExperiment),
    [selected, setSelected] = useState<string | null>('example-approach'),
    [recording, setRecording] = useState(false),
    [frames, setFrames] = useState<Snapshot[]>([]),
    [title, setTitle] = useState('My slope experiment'),
    [question, setQuestion] = useState('What changes when I make h smaller?'),
    [parent, setParent] = useState<string | undefined>(),
    [message, setMessage] = useState(''),
    [compare, setCompare] = useState<ExperimentState | undefined>(),
    start = useRef(0),
    play = usePlayback(10),
    entry = records.find((r) => r.id === selected),
    index = entry ? Math.round(play.value * (entry.frames.length - 1)) : 0;
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: 1, records }));
    } catch {
      setMessage('Browser storage is unavailable. Export the notebook to keep your work.');
    }
  }, [records]);
  useEffect(() => {
    if (entry && !recording) setState(entry.frames[index].state);
  }, [entry, index, recording]);
  const change = (next: ExperimentState) => {
    play.setPlaying(false);
    setState(next);
    if (recording)
      setFrames((old) =>
        old.length < 5000
          ? [...old, { at: (performance.now() - start.current) / 1000, state: next }]
          : old,
      );
    else setSelected(null);
  };
  const begin = (branch = false) => {
    if (records.length >= 100) {
      setMessage(
        'This notebook holds 100 experiments. Export it before starting a separate notebook.',
      );
      return;
    }
    play.setPlaying(false);
    start.current = performance.now();
    setFrames([{ at: 0, state: { ...state } }]);
    setParent(branch ? (selected ?? undefined) : undefined);
    if (branch) setTitle(`Branch · ${entry?.title ?? 'experiment'}`.slice(0, 160));
    setSelected(null);
    setRecording(true);
    setMessage('Recording parameter changes and camera zoom. Add a question, then save.');
  };
  const save = () => {
    if (!title.trim()) {
      setMessage('Give this experiment a title before saving.');
      return;
    }
    const r: RecordEntry = {
      id: crypto.randomUUID(),
      title: title.trim(),
      question,
      parent,
      frames,
    };
    setRecords((old) => [...old, r]);
    setRecording(false);
    setSelected(r.id);
    play.reset();
    setMessage(
      `Saved ${frames.length} frame${frames.length === 1 ? '' : 's'} in this browser. Export a copy for your files.`,
    );
  };
  const select = (r: RecordEntry) => {
    play.reset();
    setSelected(r.id);
    setState(r.frames[0].state);
    setTitle(r.title);
    setQuestion(r.question);
    setMessage('');
  };
  return (
    <>
      <div className="nx-notebook">
        <aside className="nx-record-list">
          <span className="nx-kicker">YOUR EXPERIMENTS</span>
          <h2>Keep the evidence.</h2>
          <p className="nx-caption">
            The two examples are editable starting points. Your recordings stay in this browser.
          </p>
          {records.map((r) => (
            <div key={r.id} className={selected === r.id ? 'nx-record selected' : 'nx-record'}>
              <button disabled={recording} onClick={() => select(r)}>
                <strong>{r.title}</strong>
                <small>
                  {r.frames.length} frames{r.parent ? ' · branched' : ''}
                </small>
              </button>
              <button
                className="nx-link"
                onClick={() => setCompare(r.frames[r.frames.length - 1].state)}
              >
                Compare final state
              </button>
            </div>
          ))}
          <div className="nx-actions">
            <button
              onClick={() =>
                download('logos-notebook.json', JSON.stringify({ version: 1, records }, null, 2))
              }
            >
              Export notebook
            </button>
            <label className="nx-file">
              Import notebook
              <input
                type="file"
                disabled={recording}
                accept=".json,application/json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file)
                    try {
                      const incoming = parseNotebook(await readText(file));
                      const merged = Array.from(
                        new Map([...records, ...incoming].map((r) => [r.id, r])).values(),
                      );
                      if (merged.length > 100)
                        throw new Error(
                          'Import would exceed the 100-experiment limit. Your current notebook is unchanged.',
                        );
                      setRecords(merged);
                      setMessage(`Imported ${incoming.length} experiments.`);
                    } catch (e) {
                      setMessage((e as Error).message);
                    }
                }}
              />
            </label>
          </div>
        </aside>
        <div className="nx-stack">
          <Panel
            title={
              recording
                ? 'Recording an investigation'
                : (entry?.title ?? 'Explore before recording')
            }
            note={
              recording
                ? `${frames.length} saved frames`
                : 'Green curve · amber secant · rose tangent'
            }
          >
            <ExperimentGraph state={state} ghost={compare} />
            <ExperimentControls state={state} onChange={change} />
            {compare && (
              <div className="nx-inset">
                <button className="nx-link" onClick={() => setCompare(undefined)}>
                  Remove dashed blue comparison
                </button>
              </div>
            )}
          </Panel>
          <Panel title="Record the question with the experiment">
            <div className="nx-inset">
              <label className="nx-field">
                Experiment title
                <input value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label className="nx-field">
                Question or observation
                <textarea
                  value={question}
                  maxLength={4000}
                  onChange={(e) => setQuestion(e.target.value)}
                />
              </label>
              <div className="nx-actions">
                {recording ? (
                  <>
                    <button className="nx-primary" onClick={save}>
                      Save recording
                    </button>
                    <button
                      onClick={() => {
                        setRecording(false);
                        setFrames([]);
                        setMessage('Unsaved recording discarded.');
                      }}
                    >
                      Discard recording
                    </button>
                  </>
                ) : (
                  <>
                    <button className="nx-primary" onClick={() => begin()}>
                      Record experiment
                    </button>
                    <button disabled={!entry} onClick={() => begin(true)}>
                      Branch from this frame
                    </button>
                    {entry && (
                      <button
                        disabled={!title.trim()}
                        onClick={() => {
                          setRecords((old) =>
                            old.map((r) =>
                              r.id === entry.id ? { ...r, title: title.trim(), question } : r,
                            ),
                          );
                          setMessage('Saved the title and question with this experiment.');
                        }}
                      >
                        Update saved notes
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </Panel>
        </div>
        <aside className="nx-explain">
          <span className="nx-kicker">REPLAYABLE EVIDENCE</span>
          <h2>
            {recording ? 'Change a parameter. Leave a trail.' : 'Reopen the actual experiment.'}
          </h2>
          <Formula tex={String.raw`f(x)=ax^2,\quad m_{\rm sec}=a(2x+h)`} />
          <div className="nx-metrics">
            <Metric label="Secant slope" value={num(state.a * (2 * state.x + state.h))} />
            <Metric label="Tangent slope" value={num(2 * state.a * state.x)} />
          </div>
          {entry && !recording && (
            <>
              <p>{entry.question}</p>
              <div className="nx-actions">
                <button className="nx-primary" onClick={play.toggle}>
                  {play.playing ? 'Pause replay' : 'Replay experiment'}
                </button>
              </div>
              <Range
                label="Recorded frame"
                value={play.value}
                min={0}
                max={1}
                step={1 / Math.max(1, entry.frames.length - 1)}
                format={() => `${index + 1} / ${entry.frames.length}`}
                onChange={play.seek}
              />
              <p className="nx-caption">
                Recorded at {num(entry.frames[index].at, 2)} s. Replay visits the saved frames at
                even intervals. Camera zoom is restored with each frame.
              </p>
            </>
          )}
          {message && (
            <Note>
              <span role="status">{message}</span>
            </Note>
          )}
          <p className="nx-caption">
            The notebook exports parameters, camera zoom, questions, and the full recorded sequence.
            It contains no account data. Branching starts a new investigation at the currently
            selected frame.
          </p>
        </aside>
      </div>
    </>
  );
}

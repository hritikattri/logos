import { useState } from 'react';
import { Area, Callout, Figure, Measure, Range } from './shared';
import { n, sources } from './math';
import type { SourceId } from './math';
export default function TraceNumbers() {
  const [x, setX] = useState(1),
    [h, setH] = useState(0.1),
    [selected, setSelected] = useState<SourceId>('height'),
    nodes = sources(x, h),
    node = nodes[selected],
    trail = (id: SourceId, seen = new Set<SourceId>()): SourceId[] => {
      if (seen.has(id)) return [];
      seen.add(id);
      return [id, ...nodes[id].parents.flatMap((p) => trail(p, seen))];
    },
    ancestry = trail(selected),
    sourcesAtEnd = ancestry.filter((id) => !nodes[id].parents.length);
  const active = node.piece ?? null;
  return (
    <>
      <div className="ex-story-layout">
        <Figure
          title="Select a result and follow it back"
          caption="Every highlighted area is calculated from the same original dimensions and input change."
        >
          <div className="ex-scene">
            <Area
              p={nodes.p.value}
              q={nodes.q.value}
              dp={h}
              dq={2 * h}
              active={active}
              onSelect={(id) => setSelected(id)}
            />
          </div>
          <div className="ex-number-picks" role="group" aria-label="Trace a quantity">
            {(['width', 'height', 'corner', 'added', 'new', 'rate'] as const).map((id) => (
              <button key={id} aria-pressed={id === selected} onClick={() => setSelected(id)}>
                <span>{nodes[id].label}</span>
                <strong>
                  {n(nodes[id].value, 4)}
                  <small> {nodes[id].unit}</small>
                </strong>
              </button>
            ))}
          </div>
          <div className="ex-controls">
            <Range
              label="Starting input · x"
              value={x}
              min={0.5}
              max={1.5}
              step={0.05}
              onChange={setX}
            />
            <Range
              label="Input increase · h"
              value={h}
              min={0.02}
              max={0.3}
              step={0.01}
              onChange={setH}
            />
          </div>
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">WHERE THIS NUMBER COMES FROM</span>
          <h2>
            {node.label}: {n(node.value, 4)} {node.unit}
          </h2>
          <p>{node.reason}</p>
          <div className="ex-trace-result">
            <span>Calculated as</span>
            <strong>{node.operation}</strong>
            <span>
              = {n(node.value, 4)} {node.unit}
            </span>
          </div>
          {node.parents.length > 0 ? (
            <>
              <h3>Inspect either ingredient.</h3>
              <div className="ex-trace-parents">
                {node.parents.map((id) => (
                  <button key={id} onClick={() => setSelected(id)}>
                    <span>{nodes[id].label}</span>
                    <strong>
                      {n(nodes[id].value)} {nodes[id].unit}
                    </strong>
                    <small>{nodes[id].operation}</small>
                    <span className="ex-follow">Where did this come from? →</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <Callout>
              This is an input, not a calculated result. Change its control below the diagram and
              every dependent quantity updates.
            </Callout>
          )}
          <div className="ex-trace-ancestry">
            <h3>This result ultimately depends on</h3>
            {sourcesAtEnd.map((id) => (
              <button key={id} onClick={() => setSelected(id)}>
                {nodes[id].label}: {n(nodes[id].value)} {nodes[id].unit}
              </button>
            ))}
          </div>
          <button className="ex-text-button" onClick={() => setSelected('added')}>
            Return to the complete added area
          </button>
        </section>
      </div>
      <section className="ex-reading ex-trace-reading">
        <div>
          <h2>The number is a measurement with a history.</h2>
          <p>
            For example, the amber area uses the original width and the new height increase. The
            width comes from x + 2. The height increase comes from twice the input increase.
            Selecting each ingredient exposes that chain.
          </p>
        </div>
        <div className="ex-measures">
          <Measure label="Added area" value={n(nodes.added.value, 4)} unit="cm²" />
          <Measure label="Input increase" value={n(h)} unit="cm" />
        </div>
      </section>
    </>
  );
}

import { lazy, Suspense, useId, useState } from 'react';
import { ArrowLeft, ArrowUpRight, RotateCcw } from 'lucide-react';
import { MathText } from '../components/Math';
import { Scene, useScene } from '../components/diagram/Scene';
import { Mark } from '../components/Mark';
import { areaModel, cross, fmt, palette, surface, surfaceSlope } from './model';
import type { Selection, V3 } from './model';
import './design-lab.css';
const Spatial = lazy(() => import('./Spatial'));
const NextLab = lazy(() => import('./next/NextLab'));
type Piece = 'width' | 'height' | 'corner' | 'original' | null;
type Study = 'product' | 'spatial' | 'surface';
const pieceColors = { original: '#dce2db', width: '#459b90', height: '#ce9b5d', corner: '#c86c91' };
function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="poc-range">
      <span>{label}</span>
      <output>{fmt(value, 2)}</output>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
function ProductPicture({
  h,
  active,
  onHover,
  onSelect,
}: {
  h: number;
  active: Piece;
  onHover: (p: Piece) => void;
  onSelect: (p: Piece) => void;
}) {
  const view = useScene(),
    p = view.project,
    m = areaModel(h),
    insetX = view.width - 137;
  const shape = (id: Exclude<Piece, null>, x: number, y: number, w: number, height: number) => {
    const a = p([x, y + height]),
      b = p([x + w, y]),
      selected = active === id;
    return (
      <g
        key={id}
        className="poc-area-object"
        role="button"
        tabIndex={0}
        aria-label={`Select ${id === 'width' ? 'q delta p' : id === 'height' ? 'p delta q' : id === 'corner' ? 'delta p delta q' : 'original area'}`}
        aria-pressed={selected}
        data-piece={id}
        data-selected={selected}
        onPointerEnter={() => onHover(id)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(id)}
        onBlur={() => onHover(null)}
        onClick={() => onSelect(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(id);
          }
        }}
      >
        <rect
          x={a[0]}
          y={a[1]}
          width={b[0] - a[0]}
          height={b[1] - a[1]}
          fill={pieceColors[id]}
          fillOpacity={!active || selected ? 0.85 : 0.19}
          stroke={selected ? '#253e38' : '#fffdf7'}
          strokeWidth={selected ? 2 : 1.5}
        />
        {id === 'original' && (
          <text
            x={(a[0] + b[0]) / 2}
            y={(a[1] + b[1]) / 2}
            className="poc-shape-text"
            textAnchor="middle"
          >
            pq = 6
          </text>
        )}
        {id === 'height' && height * view.unitY > 23 && (
          <text
            x={(a[0] + b[0]) / 2}
            y={(a[1] + b[1]) / 2 + 5}
            className="poc-shape-text"
            textAnchor="middle"
          >
            p Δq
          </text>
        )}
        {id === 'width' && w * view.unitX > 18 && (
          <text
            x={(a[0] + b[0]) / 2}
            y={(a[1] + b[1]) / 2}
            transform={`rotate(-90 ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2})`}
            className="poc-shape-text"
            textAnchor="middle"
          >
            q Δp
          </text>
        )}
      </g>
    );
  };
  const origin = p([0, 0]),
    right = p([m.p, 0]),
    top = p([0, m.q]),
    tip = p([m.p + m.dp, m.q + m.dq]);
  const corner = p([m.p + m.dp / 2, m.q + m.dq / 2]);
  return (
    <>
      <defs>
        <pattern
          id="poc-paper-grid"
          width={view.unitX / 2}
          height={view.unitY / 2}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M${view.unitX / 2} 0 H0 V${view.unitY / 2}`}
            fill="none"
            stroke="#dee2d8"
            strokeWidth=".7"
          />
        </pattern>
      </defs>
      <rect
        x="0"
        y="0"
        width={view.width}
        height={view.height}
        fill="url(#poc-paper-grid)"
        opacity=".65"
      />
      {shape('original', 0, 0, m.p, m.q)}
      {shape('width', m.p, 0, m.dp, m.q)}
      {shape('height', 0, m.q, m.p, m.dq)}
      {shape('corner', m.p, m.q, m.dp, m.dq)}
      <g className="poc-dimensions">
        <path d={`M${origin[0]} ${origin[1] + 23}v7 H${right[0]}v-7`} fill="none" />
        <text x={(origin[0] + right[0]) / 2} y={origin[1] + 50} textAnchor="middle">
          p = 3
        </text>
        <path d={`M${origin[0] - 23} ${origin[1]}h-7 V${top[1]}h7`} fill="none" />
        <text x={origin[0] - 41} y={(origin[1] + top[1]) / 2 + 5} textAnchor="end">
          q = 2
        </text>
        <text x={tip[0] + 9} y={(top[1] + tip[1]) / 2 + 5}>
          Δq
        </text>
      </g>
      <path
        d={`M${corner[0]} ${corner[1]} L${insetX + 15} 144`}
        fill="none"
        stroke="#b96a8c"
        strokeDasharray="4 5"
      />
      <g transform={`translate(${insetX} 17)`} className="poc-corner-inset">
        <rect width="123" height="128" rx="9" fill="#fffdf6" stroke="#d7c5cc" />
        <text x="61" y="21" textAnchor="middle">
          Corner · detail
        </text>
        <rect
          x="35"
          y="35"
          width="30"
          height="60"
          rx="1"
          fill={pieceColors.corner}
          opacity={!active || active === 'corner' ? 0.9 : 0.35}
        />
        <text x="76" y="68">
          Δq
        </text>
        <text x="50" y="113" textAnchor="middle">
          Δp
        </text>
      </g>
    </>
  );
}
function ProductProof() {
  const [h, setH] = useState(0.45),
    [selected, setSelected] = useState<Piece>('corner'),
    [hover, setHover] = useState<Piece>(null);
  const active = hover ?? selected,
    m = areaModel(h);
  const explanations = {
    original: [
      'The rectangle you started with.',
      'Its area is pq. It is the reference shape, and is not part of the added area.',
    ],
    width: [
      'A little wider.',
      'The teal strip has width Δp and the original height q. Its area is q Δp.',
    ],
    height: [
      'A little taller.',
      'The amber strip has height Δq and the original width p. Its area is p Δq.',
    ],
    corner: [
      'The little corner matters.',
      'Both dimensions grow here. That makes its exact area Δp Δq. It gets small quadratically as the nudge shrinks.',
    ],
  };
  const [heading, body] = active
    ? explanations[active]
    : [
        'One change. Three pieces.',
        'Choose an area or a term. The same quantity lights up in the diagram, equation, and calculation.',
      ];
  return (
    <>
      <header className="poc-intro">
        <p className="poc-eyebrow">01 / LINKED REPRESENTATIONS</p>
        <h1>
          Touch the equation.
          <br />
          <em>Find it in the picture.</em>
        </h1>
        <p>A formula should point to something you can actually see.</p>
      </header>
      <div className="poc-workbench">
        <section
          className="poc-figure poc-product-figure"
          aria-label="Linked product rule experiment"
        >
          <div className="poc-figure-top">
            <span>One rectangle, three added areas</span>
            <button
              aria-label="Reset area experiment"
              onClick={() => {
                setH(0.45);
                setSelected('corner');
              }}
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
          <Scene
            title="Product-rule areas linked to equation terms"
            description="All three added pieces are visible. Select a shape or matching equation term to highlight that contribution. The corner detail uses a separate scale."
            camera={{ x: [-0.7, 4.5], y: [-0.7, 4.1], padding: 40 }}
            height={(w) => (w < 500 ? 350 : 490)}
          >
            <ProductPicture
              h={h}
              active={active}
              onHover={setHover}
              onSelect={(p) => setSelected(selected === p ? null : p)}
            />
          </Scene>
          <div className="poc-figure-controls">
            <Range
              label="A nudge in x · h"
              value={h}
              min={0.02}
              max={0.8}
              step={0.01}
              onChange={setH}
            />
            <p>
              Δp = h <span>·</span> Δq = 2h <span>·</span> The main diagram keeps the true
              proportions.
            </p>
          </div>
        </section>
        <aside className="poc-explanation" aria-label="Linked equation and explanation">
          <p className="poc-small-label">THE EXACT ADDED AREA</p>
          <div className="poc-linked-equation">
            <MathText tex="\Delta A=" />
            {(['width', 'height', 'corner'] as const).map((id, i) => (
              <span key={id} className="poc-equation-piece">
                {i > 0 && <span className="poc-plus">+</span>}
                <button
                  data-term={id}
                  data-selected={active === id}
                  aria-pressed={selected === id}
                  style={{ '--piece': pieceColors[id] } as React.CSSProperties}
                  onPointerEnter={() => setHover(id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(id)}
                  onBlur={() => setHover(null)}
                  onClick={() => setSelected(selected === id ? null : id)}
                  aria-label={`Highlight ${id === 'width' ? 'q delta p' : id === 'height' ? 'p delta q' : 'delta p delta q'}`}
                >
                  <MathText
                    tex={
                      id === 'width'
                        ? String.raw`q\,\Delta p`
                        : id === 'height'
                          ? String.raw`p\,\Delta q`
                          : String.raw`\Delta p\,\Delta q`
                    }
                  />
                  <small>{fmt(m[id])}</small>
                </button>
              </span>
            ))}
          </div>
          <div className="poc-selection-copy" aria-live="polite">
            <span
              className="poc-dot"
              style={{ background: active ? pieceColors[active] : '#718478' }}
            />
            <h2>{heading}</h2>
            <p>{body}</p>
          </div>
          <button
            className="poc-text-button"
            onClick={() => {
              setSelected(null);
              setHover(null);
            }}
          >
            Show every piece equally <ArrowUpRight size={15} />
          </button>
          <div className="poc-result">
            <span>Added area</span>
            <strong data-testid="added-area">{fmt(m.total)}</strong>
            <MathText tex={String.raw`\frac{\Delta A}{h}=${fmt(m.total / h)}`} />
          </div>
          <p className="poc-note">
            Here p(x) = x + 2 and q(x) = 2x, at x = 1. The quotient approaches 8 as h approaches
            zero.
          </p>
        </aside>
      </div>
      <section className="poc-reading-row">
        <div>
          <span className="poc-small-label">THE CONNECTION</span>
          <h2>Every term has a job.</h2>
        </div>
        <p>
          The product rule comes from counting these same pieces. Divide the added area by h: the
          two strips remain significant, while the corner contributes 2h and tends to zero. You can
          inspect the whole construction at once.
        </p>
        <div className="poc-display-math">
          <MathText tex="\frac{d}{dx}(pq)=q\,p'+p\,q'" display />
        </div>
      </section>
    </>
  );
}
function Projections({
  tilt,
  selection,
  onSelect,
}: {
  tilt: number;
  selection: Selection;
  onSelect: (s: Selection) => void;
}) {
  const uid = useId().replace(/:/g, ''),
    u: V3 = [2, 0, 0],
    v: V3 = [0.6, 1.6, tilt],
    n = cross(u, v);
  return (
    <div className="poc-projections">
      {(
        [
          { name: 'Top', axes: [0, 1], names: 'xy' },
          { name: 'Front', axes: [0, 2], names: 'xz' },
          { name: 'Side', axes: [1, 2], names: 'yz' },
        ] as const
      ).map((view, i) => (
        <section key={view.name}>
          <h3>
            {view.name} <span>{view.names} plane</span>
          </h3>
          <svg
            viewBox="0 0 300 190"
            role="img"
            aria-label={`${view.name} projection of the same three vectors`}
          >
            <path d="M25 95 H277 M150 17 V178" stroke="#d2d9d3" fill="none" />
            {(
              [
                ['u', u, palette.teal],
                ['v', v, palette.amber],
                ['normal', n, palette.rose],
              ] as [Exclude<Selection, null>, V3, string][]
            ).map(([id, point, color]) => {
              const x = 150 + point[view.axes[0]] * 21,
                y = 95 - point[view.axes[1]] * 21,
                collapsed = Math.hypot(x - 150, y - 95) < 0.01;
              return (
                <g
                  key={id}
                  opacity={!selection || selection === id ? 1 : 0.22}
                  onClick={() => onSelect(id)}
                >
                  <defs>
                    <marker
                      id={`${uid}-${i}-${id}`}
                      viewBox="0 0 10 10"
                      markerWidth="6"
                      markerHeight="6"
                      refX="8"
                      refY="5"
                      orient="auto-start-reverse"
                    >
                      <path d="M0 0 L10 5 L0 10z" fill={color} />
                    </marker>
                  </defs>
                  {collapsed ? (
                    <circle cx="150" cy="95" r="4" fill={color} />
                  ) : (
                    <line
                      x1="150"
                      y1="95"
                      x2={x}
                      y2={y}
                      stroke={color}
                      strokeWidth="4"
                      markerEnd={`url(#${uid}-${i}-${id})`}
                    />
                  )}
                  <text x={collapsed ? 112 : x + 9} y={collapsed ? 120 : y - 8} fill="#364c48">
                    {id === 'normal' ? 'n' : id}
                    {collapsed ? ' → 0' : ''}
                  </text>
                </g>
              );
            })}
            <text x="274" y="118">
              {view.names[0]}
            </text>
            <text x="134" y="18">
              {view.names[1]}
            </text>
          </svg>
        </section>
      ))}
    </div>
  );
}
function SpatialProof() {
  const [tilt, setTilt] = useState(0.9),
    [selection, setSelection] = useState<Selection>(null),
    n = cross([2, 0, 0], [0.6, 1.6, tilt]);
  return (
    <>
      <header className="poc-intro">
        <p className="poc-eyebrow">02 / REAL SPATIAL GEOMETRY</p>
        <h1>
          Space you can turn.
          <br />
          <em>Relationships you can trust.</em>
        </h1>
        <p>A real camera, a visible plane, and three views of the same mathematics.</p>
      </header>
      <div className="poc-workbench poc-spatial-workbench">
        <section className="poc-figure" aria-label="Cross-product 3D proof">
          <Suspense fallback={<div className="poc-loading">Preparing the 3D scene…</div>}>
            <Spatial kind="vectors" tilt={tilt} selection={selection} onSelect={setSelection} />
          </Suspense>
          <div className="poc-figure-controls">
            <Range
              label="Lift the second vector · t"
              value={tilt}
              min={-0.4}
              max={1.8}
              step={0.05}
              onChange={setTilt}
            />
            <p>The camera changes your view. This slider changes the mathematics.</p>
          </div>
        </section>
        <aside className="poc-explanation">
          <p className="poc-small-label">A NORMAL TO THE WHOLE PLANE</p>
          <h2>The cross product stands away from both arrows.</h2>
          <p>
            Select an arrow, its floating label, or its equation. The matching object stays bright
            across all three projections.
          </p>
          <div className="poc-vector-equations">
            {(
              [
                ['u', palette.teal, String.raw`\mathbf u=(2,0,0)`],
                ['v', palette.amber, String.raw`\mathbf v=(0.6,1.6,${fmt(tilt, 2)})`],
                [
                  'normal',
                  palette.rose,
                  String.raw`\mathbf n=\mathbf u\times\mathbf v=(0,${fmt(n[1], 2)},3.2)`,
                ],
              ] as [Exclude<Selection, null>, string, string][]
            ).map(([id, color, tex]) => (
              <button
                key={id}
                aria-label={`Select ${id} equation`}
                data-selected={selection === id}
                aria-pressed={selection === id}
                style={{ '--piece': color } as React.CSSProperties}
                onClick={() => setSelection(selection === id ? null : id)}
              >
                <span className="poc-dot" style={{ background: color }} />
                <MathText tex={tex} />
              </button>
            ))}
          </div>
          <div className="poc-proof-checks">
            <div>
              <span>Perpendicular to u</span>
              <MathText tex="\mathbf u\cdot\mathbf n=0" />
            </div>
            <div>
              <span>Perpendicular to v</span>
              <MathText tex="\mathbf v\cdot\mathbf n=0" />
            </div>
          </div>
          <div className="poc-result">
            <span>Parallelogram area</span>
            <strong>{fmt(Math.hypot(...n))}</strong>
            <small>Length of the normal vector</small>
          </div>
          <p className="poc-note">
            Screen angles are not spatial angles. The dot products verify the relationship
            independently of the camera.
          </p>
          <button className="poc-text-button" onClick={() => setSelection(null)}>
            Keep all three vectors bright <ArrowUpRight size={15} />
          </button>
        </aside>
      </div>
      <div className="poc-section-heading">
        <h2>One model. Three flat views.</h2>
        <p>
          See which component a single viewing angle hides. A dot marks a vector that projects to
          zero.
        </p>
      </div>
      <Projections tilt={tilt} selection={selection} onSelect={setSelection} />
    </>
  );
}
function SlicePlot({ x, y }: { x: number; y: number }) {
  const p = (a: number, b: number) => [34 + ((a + 2.5) / 5) * 362, 158 - b * 52],
    d = Array.from({ length: 101 }, (_, i) => {
      const a = -2.5 + (5 * i) / 100;
      return `${i ? 'L' : 'M'}${p(a, surface(a, y)).join(' ')}`;
    }).join(' '),
    at = p(x, surface(x, y));
  return (
    <svg
      viewBox="0 0 430 260"
      role="img"
      aria-label={`Slice at y=${fmt(y, 2)}. At x=${fmt(x, 2)}, height=${fmt(surface(x, y))} and x slope=${fmt(surfaceSlope(x))}.`}
    >
      <path d={`M34 158 H398 M215 20 V222`} fill="none" stroke="#d2d7d0" />
      <path d={d} fill="none" stroke="#a76834" strokeWidth="3" />
      <path
        d={`M${p(x - 1, surface(x, y) - surfaceSlope(x)).join(' ')} L${p(x + 1, surface(x, y) + surfaceSlope(x)).join(' ')}`}
        stroke="#a43f6d"
        fill="none"
        strokeWidth="2.5"
      />
      <circle cx={at[0]} cy={at[1]} r="6" fill="#a43f6d" stroke="#fffdf6" strokeWidth="2" />
      <text x="398" y="181">
        x
      </text>
      <text x="225" y="24">
        height
      </text>
      <text x="32" y="242">
        −2.5
      </text>
      <text x="211" y="242">
        0
      </text>
      <text x="377" y="242">
        2.5
      </text>
    </svg>
  );
}
function SurfaceProof() {
  const [x, setX] = useState(1),
    [y, setY] = useState(0.8);
  return (
    <>
      <header className="poc-intro poc-article-intro">
        <p className="poc-eyebrow">03 / ARTICLE + SPATIAL MODEL</p>
        <h1>
          A surface becomes
          <br />
          <em>something you can read.</em>
        </h1>
        <p>Keep the explanation, its cross-section, and the spatial model connected.</p>
      </header>
      <div className="poc-surface-layout">
        <section className="poc-figure" aria-label="Surface and cutting plane">
          <Suspense fallback={<div className="poc-loading">Preparing the surface…</div>}>
            <Spatial kind="surface" x={x} y={y} />
          </Suspense>
          <div className="poc-figure-controls poc-two-controls">
            <Range
              label="Move the cutting plane · y"
              value={y}
              min={-2}
              max={2}
              step={0.05}
              onChange={setY}
            />
            <Range
              label="Move the point along it · x"
              value={x}
              min={-2}
              max={2}
              step={0.05}
              onChange={setX}
            />
          </div>
        </section>
        <aside className="poc-slice-card">
          <p className="poc-small-label">THE ORANGE CUT, SEEN STRAIGHT ON</p>
          <h2>
            Hold y still.
            <br />
            Let x change.
          </h2>
          <SlicePlot x={x} y={y} />
          <div className="poc-slice-caption">
            <span className="poc-dot" style={{ background: '#a76834' }} /> Surface cross-section{' '}
            <span className="poc-dot" style={{ background: '#a43f6d' }} /> Tangent at P
          </div>
          <div className="poc-slice-metrics">
            <div>
              <span>Height at P</span>
              <strong>{fmt(surface(x, y))}</strong>
            </div>
            <div>
              <span>Slope along x</span>
              <strong>{fmt(surfaceSlope(x))}</strong>
            </div>
          </div>
        </aside>
      </div>
      <article className="poc-essay">
        <div>
          <p className="poc-small-label">READ THE SHAPE</p>
          <h2>A partial derivative is a slope with one direction held fixed.</h2>
          <p>
            This surface is a saddle: <MathText tex="f(x,y)=0.28(x^2-y^2)" />. Along x it curves
            upward; along y it curves downward. A single flat drawing makes those different
            directions easy to confuse.
          </p>
          <p>
            The orange sheet fixes y at one value. Its intersection with the surface is now an
            ordinary curve. Moving the point along that curve gives a familiar one-variable slope,
            shown by the rose tangent.
          </p>
          <p>
            Move the cutting plane. The height changes, while the slope at a fixed x stays the same
            for this particular function. The linked graph lets you check that claim directly.
          </p>
        </div>
        <aside>
          <p className="poc-small-label">THE SAME CLAIM, IN SYMBOLS</p>
          <div className="poc-display-math">
            <MathText tex="\frac{\partial f}{\partial x}=0.56x" display />
          </div>
          <p>The y term is constant while differentiating along x.</p>
          <div className="poc-display-math">
            <MathText
              tex={String.raw`\left.\frac{\partial f}{\partial x}\right|_{x=${fmt(x, 2)}}=${fmt(surfaceSlope(x))}`}
              display
            />
          </div>
          <p className="poc-note">
            The surface mesh is sampled; the displayed heights, slice, and slopes use the analytic
            function. The 3D camera and cutting plane are independent controls.
          </p>
        </aside>
      </article>
    </>
  );
}
function OriginalDesignLab() {
  const initial = new URLSearchParams(location.search).get('study');
  const [study, setStudy] = useState<Study>(
    initial === 'spatial' || initial === 'surface' ? initial : 'product',
  );
  const choose = (id: Study) => {
    setStudy(id);
    const url = new URL(location.href);
    url.searchParams.set('study', id);
    history.replaceState(null, '', url);
  };
  return (
    <div className="poc">
      <header className="poc-header">
        <a href="/" className="poc-brand">
          <Mark small />
          logos<span>.</span>
        </a>
        <a className="poc-header-caption" href="/design-lab?collection=next">
          EXPLORE THE NEXT TEN STUDIES <ArrowUpRight size={16} />
        </a>
        <a href="/" className="poc-back">
          <ArrowLeft size={16} /> Back to Logos
        </a>
      </header>
      <main className="poc-main">
        <nav className="poc-study-nav" aria-label="Design prototypes">
          {(
            [
              { id: 'product', name: 'Touch the equation', label: '2D · linked representations' },
              { id: 'spatial', name: 'See the depth', label: '3D · camera + projections' },
              { id: 'surface', name: 'Read with a model', label: '3D · article composition' },
            ] as const
          ).map((s, i) => (
            <button
              key={s.id}
              aria-current={study === s.id ? 'page' : undefined}
              onClick={() => choose(s.id)}
            >
              <span className="poc-nav-number">0{i + 1}</span>
              <span>
                <strong>{s.name}</strong>
                <small>{s.label}</small>
              </span>
              <ArrowUpRight size={18} />
            </button>
          ))}
        </nav>
        <div key={study} className="poc-study" data-study={study}>
          {study === 'product' ? (
            <ProductProof />
          ) : study === 'spatial' ? (
            <SpatialProof />
          ) : (
            <SurfaceProof />
          )}
        </div>
        <footer className="poc-footer">
          <span>Logos / Design studies</span>
          <p>
            Working prototypes for review. The existing lessons and library keep their current
            design.
          </p>
        </footer>
      </main>
    </div>
  );
}
export default function DesignLab() {
  return new URLSearchParams(location.search).get('collection') === 'next' ? (
    <Suspense fallback={<p style={{ padding: 40 }}>Opening the next studies…</p>}>
      <NextLab />
    </Suspense>
  ) : (
    <OriginalDesignLab />
  );
}

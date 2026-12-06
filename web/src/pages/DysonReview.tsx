import { useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import './dyson-review.css';

const colors = ['#b9481c', '#215869'];
const origin = 45,
  pitch = 4,
  panelWidth = 20;
function ShadowBench() {
  const [panels, setPanels] = useState<[number, number]>([26, 60]);
  const [drag, setDrag] = useState<{ index: number; offset: number } | null>(null);
  const [a, b] = panels;
  const overlap = Math.max(0, panelWidth - Math.abs(a - b)),
    caught = 40 - overlap;
  function move(i: number, x: number) {
    setPanels((old) => {
      const result: [number, number] = [...old];
      result[i] = Math.max(0, Math.min(80, Math.round(x)));
      return result;
    });
  }
  function position(e: PointerEvent<SVGSVGElement>) {
    const svg = e.currentTarget,
      pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return (pt.matrixTransform(svg.getScreenCTM()!.inverse()).x - origin) / pitch;
  }
  return (
    <>
      <h1>Where should the second solar panel go?</h1>
      <p className="dr-lead">
        Imagine getting power from a star by placing solar panels in orbit around it. A whole
        collection of these orbiting panels is called a Dyson swarm. Your first panel is already
        collecting light. If you build a second identical panel, will you collect twice as much?
      </p>
      <p>
        Look at a small patch of starlight from the side. Light travels down the page. Each line
        carries the same amount of power, and each panel is wide enough to catch 20 lines. Slide B
        directly behind A. How much light still reaches B?
      </p>
      <figure className="dr-board">
        <svg
          viewBox="0 0 490 270"
          role="group"
          aria-label="Two movable collectors with parallel light rays and their combined shadow"
          onPointerMove={(e) => {
            if (drag) move(drag.index, position(e) - drag.offset);
          }}
          onPointerUp={() => setDrag(null)}
          onLostPointerCapture={() => setDrag(null)}
          onPointerDown={(e) => {
            const index = (e.target as Element).closest('[data-panel]')?.getAttribute('data-panel');
            if (index == null) return;
            const i = Number(index);
            setDrag({ index: i, offset: position(e) - panels[i] });
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
        >
          <text x="45" y="23">
            Sunlight ↓
          </text>
          {Array.from({ length: 100 }, (_, i) => {
            const first = i >= a && i < a + 20,
              second = i >= b && i < b + 20,
              x = origin + (i + 0.5) * pitch;
            return (
              <g key={i}>
                <line
                  x1={x}
                  x2={x}
                  y1="34"
                  y2={first ? 87 : second ? 143 : 178}
                  stroke={first || second ? '#c69741' : '#c3bca6'}
                  opacity={first || second ? 0.85 : 0.55}
                />
                <rect
                  x={x - 2}
                  y="219"
                  width="4.1"
                  height="15"
                  fill={first ? colors[0] : second ? colors[1] : '#e0ddd1'}
                />
              </g>
            );
          })}
          {panels.map((v, i) => (
            <g
              key={i}
              data-panel={i}
              role="slider"
              aria-label={i ? 'Blue panel position' : 'Copper panel position'}
              aria-valuemin={0}
              aria-valuemax={80}
              aria-valuenow={v}
              tabIndex={0}
              onKeyDown={(e) => {
                const shift = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                if (shift) {
                  e.preventDefault();
                  move(i, v + shift);
                }
              }}
              transform={`translate(${origin + pitch * v},${i ? 143 : 87})`}
            >
              <rect y="-15" x="-3" width="86" height="33" fill="transparent" />
              <rect y="-3" width="80" height="8" rx="2" fill={colors[i]} />
              <text x="40" y="21" textAnchor="middle" fill={colors[i]}>
                {i ? 'B' : 'A'} ↔
              </text>
            </g>
          ))}
          <text x="45" y="208">
            Which panel caught the light?
          </text>
          <text x="45" y="255">
            A · copper B · blue
          </text>
          <text x="445" y="255" textAnchor="end">
            Grey · passed through
          </text>
        </svg>
        <figcaption>
          <b>{caught} of 100 rays intercepted</b>
          <span>
            A catches 20. B catches 20 − {overlap} = {20 - overlap}.
          </span>
        </figcaption>
      </figure>
      <div className="dr-actions">
        <button onClick={() => setPanels([26, 26])}>Align panels</button>
        <button onClick={() => setPanels([26, 60])}>Separate panels</button>
      </div>
      <p>
        {overlap === 20
          ? 'B sits entirely in A’s shadow. Doubling the panel material has added zero collecting power.'
          : overlap === 0
            ? 'B catches 20 rays that would have gone through the gap beside A. Together the panels collect twice as much light as A alone.'
            : `A blocks ${overlap} of the 20 rays headed toward B. Only the remaining ${20 - overlap} reach B.`}
      </p>
      <small>
        For a whole swarm, the same question applies in every direction around the star. A new panel
        increases the total power collected only where it catches light that would otherwise escape.
        The 100 rays here represent just the patch shown.
      </small>
    </>
  );
}
const waves = { W1: '3.4', W3: '12', W4: '22' } as const;
type Band = keyof typeof waves;
function SkyFrame({ band }: { band: Band }) {
  return (
    <figure className="dr-frame">
      <div>
        <img
          src={'/dyson-sky/' + band + '.png'}
          alt={'AllWISE candidate G at ' + waves[band] + ' micrometres, north up and east left'}
        />
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <path d="M70.5 80.5h5m8 0h5m-9-9v5m0 8v5" stroke="#ffbf63" fill="none" strokeWidth=".8" />
          <path d="M9 148h26.667" stroke="white" />
          <text x="9" y="143">
            10″
          </text>
          <text x="8" y="12">
            E ←　N ↑
          </text>
        </svg>
      </div>
      <figcaption>
        {band} · {waves[band]} µm
      </figcaption>
    </figure>
  );
}
function EvidenceBench() {
  const [band, setBand] = useState<Band>('W3'),
    [short, setShort] = useState(true),
    [pair, setPair] = useState(false),
    [reveal, setReveal] = useState(false);
  return (
    <>
      <h1>Is the heat coming from the star?</h1>
      <p className="dr-lead">
        A sun-warmed panel gives off heat as infrared light. Astronomers looking for Dyson swarms
        found extra infrared light in the direction of a star they called candidate G. A distant
        galaxy could shine almost along the same line of sight. Can we tell the two apart?
      </p>
      <p>
        The crosshair marks the star in each telescope image. W1, W3 and W4 are filters that show
        different wavelengths of infrared light. Switch from W1 to W3 and watch the brightest spot.
        Does it stay on the star?
      </p>
      <div className={'dr-sky ' + (pair ? 'dr-pair' : '')}>
        <SkyFrame band={pair || short ? 'W1' : band} />
        {pair && <SkyFrame band={band} />}
      </div>
      <div className="dr-actions">
        {!pair && (
          <button className="dr-primary" onClick={() => setShort(!short)}>
            Switch to {short ? band : 'W1'} · {short ? waves[band] : waves.W1} µm
          </button>
        )}
        <button aria-pressed={pair} onClick={() => setPair(!pair)}>
          {pair ? 'Single image' : 'Side by side'}
        </button>
        <label>
          Compare W1 with{' '}
          <select
            value={band}
            onChange={(e) => {
              setBand(e.target.value as Band);
              setShort(false);
            }}
          >
            <option value="W3">W3 · 12 µm</option>
            <option value="W4">W4 · 22 µm</option>
          </select>
        </label>
      </div>
      <p>
        Same square of sky in every image, one arcminute wide. East is left. Each band has its own
        contrast stretch, so compare positions here. W4 blurs nearby sources together more strongly.
      </p>
      <button aria-expanded={reveal} onClick={() => setReveal(!reveal)}>
        {reveal ? 'Hide interpretation' : 'Compare your observation with the paper'}
      </button>
      {reveal && (
        <p>
          The short-wave peak lies near the star. The longer-wave emission peaks to its east. Ren
          and colleagues located a compact radio galaxy about 5.64 arcseconds east of the star. The
          positional agreement supports background contamination. These infrared images alone cannot
          identify the eastern source.{' '}
          <a href="https://arxiv.org/html/2501.05152v4#S3.SS2">
            Read Figure 2 and the positional analysis.
          </a>
        </p>
      )}
      <details>
        <summary>What went into these images?</summary>
        <p>
          NASA/IPAC AllWISE images, reprojected by CDS HiPS2FITS onto one tangent-plane grid. The
          catalogue identifier is Gaia DR3 2644370304260053376. We moved the star’s Gaia position
          from 2016.0 to approximately 2010.5 using its measured motion, then centred the cutouts
          there. The crosshair stays fixed. The finer display pixels do not increase the telescope’s
          resolving power.
        </p>
        <a href="/dyson-sky/provenance.txt">Coordinates, processing and reproduction details</a>
      </details>
    </>
  );
}
export default function DysonReview() {
  const [scene, setScene] = useState('shadows');
  return (
    <article className="dr-review">
      <Link to="/workshop/dyson-spheres">← Dyson spheres</Link>
      <nav aria-label="Choose investigation">
        {[
          ['shadows', 'Panel shadows'],
          ['sky', 'Candidate G'],
        ].map(([id, label]) => (
          <button key={id} aria-pressed={id === scene} onClick={() => setScene(id)}>
            {label}
          </button>
        ))}
      </nav>
      <section hidden={scene !== 'shadows'}>
        <ShadowBench />
      </section>
      <section hidden={scene !== 'sky'}>
        <EvidenceBench />
      </section>
    </article>
  );
}

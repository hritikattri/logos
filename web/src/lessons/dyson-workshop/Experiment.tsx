import type { ExperimentProps } from '../../experiments/RegisteredExperiment';
import { MathText } from '../../components/Math';
import { bands, coverage, fluxModel, massColumn, pipeline, radiatorArea, thermal } from './science';
import dossier from '../../../../docs/sources/dyson-spheres/dossier.txt?raw';
import './style.css';
const fmt = (v: number) => v.toLocaleString('en-US', { maximumSignificantDigits: 4 });
type Props = {
  id: string;
  saved: unknown;
  change: (next: unknown) => void;
};
function Lab({ id, saved, change }: Props) {
  const s: Record<string, unknown> =
    saved && typeof saved === 'object' ? (saved as Record<string, unknown>) : {};
  const update = (key: string, v: unknown) => change({ ...s, [key]: v });
  function slider(key: string, label: string, initial: number, min: number, max: number, step = 1) {
    const raw = s[key];
    const n =
      typeof raw === 'number' && Number.isFinite(raw) ? Math.min(max, Math.max(min, raw)) : initial;
    return [
      n,
      <label>
        {label} <strong>{fmt(n)}</strong>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={step}
          value={n}
          onChange={(e) => update(key, +e.target.value)}
        />
      </label>,
    ] as const;
  }
  function note(key: string, label: string) {
    return (
      <label>
        {label}
        <textarea
          value={typeof s[key] === 'string' ? s[key] : ''}
          onChange={(e) => update(key, e.target.value)}
        />
      </label>
    );
  }
  const [r, ruler] = slider('r', 'Radius in Earth–Sun distances', 2, 1, 5, 0.25);
  const [density, material] = slider(
    'density',
    'Assumed density (kg per cubic metre)',
    1000,
    500,
    4000,
    100,
  );
  const [offset, slide] = slider('shift', 'Separation across 100 equal rays', 0, 0, 40);
  const [width, tilt] = slider('width', 'Projected width of each panel (rays)', 20, 0, 30);
  const [T, temp] = slider('T', 'Surface temperature (kelvins)', 300, 100, 600, 10);
  const [beam, transmitter] = slider('beam', 'Power sent as a beam (%)', 0, 0, 100, 5);
  const [back, returning] = slider('back', 'Thermal emission returning to star (%)', 0, 0, 90, 5);
  const [stage, filter] = slider('stage', 'Survey stage', 1, 1, 7);
  const [fit, fitControl] = slider('fit', 'Temperature of warm component (kelvins)', 100, 70, 250);
  const [view, picker] = slider('drawing', 'Historical drawing', 1, 1, 3);
  const [source, scenario] = slider('source', 'Spectrum example', 1, 1, 3);
  const [band, filterBand] = slider('band', 'WISE band', 1, 1, 4);
  const a = massColumn(r),
    heat = 1 - beam / 100,
    emitted = heat / (1 - back / 100);
  const eq = (tex: string) => <MathText tex={tex} display />;
  let body;
  switch (id) {
    case 'dyson-origins':
      body = (
        <>
          {picker}
          <svg
            viewBox="0 0 320 105"
            role="img"
            aria-label={
              [
                'Cross-section of a closed shell',
                'Independent collectors spaced around a star',
                'Unresolved source seen from far away',
              ][view - 1]
            }
          >
            <circle cx="160" cy="52" r={view === 3 ? 4 : 12} fill="#d79833" />
            {view === 1 ? (
              <circle cx="160" cy="52" r="43" fill="none" stroke="currentColor" strokeWidth="4" />
            ) : view === 2 ? (
              Array.from({ length: 10 }, (_, i) => (
                <rect
                  key={i}
                  x="157"
                  y="8"
                  width="9"
                  height="4"
                  transform={`rotate(${i * 36} 160 52)`}
                />
              ))
            ) : null}
          </svg>
          <p>
            {
              [
                'A continuous roof carries mechanical loads around the star.',
                'A swarm has gaps. Each collector follows its own orbit.',
                'At great distance the structures merge into one point. The distribution of its light across wavelengths is still measurable.',
              ][view - 1]
            }
          </p>
        </>
      );
      break;
    case 'dyson-mass':
      body = (
        <>
          {ruler}
          {material}
          {eq(String.raw`\text{mass per area}=\frac{M}{4\pi r^2}`)}
          <p>
            1.9 × 10²⁷ kg ÷ [4π × ({r} × 150 billion metres)²] ≈ <b>{fmt(a)} kg/m²</b>, or{' '}
            {fmt(a / 10)} g/cm². Thickness = {fmt(a)} ÷ {density} ≈ {fmt(a / density)} metres.
          </p>
        </>
      );
      break;
    case 'dyson-coverage':
      body = (
        <>
          {slide}
          {tilt}
          <svg
            viewBox="0 0 100 24"
            role="img"
            aria-label="Two panel shadows projected onto the same angular ruler"
          >
            <rect x="0" y="2" width="100" height="20" fill="#f4deaa" />
            <rect x="10" y="4" width={width} height="8" fill="#235c64" />
            <rect x={10 + offset} y="12" width={width} height="8" fill="#995932" />
          </svg>
          <p>
            Read both rows against the same horizontal ruler. Of 100 equal shares, {width} + {width}{' '}
            − {Math.max(0, width - offset)} overlapping shares ={' '}
            <b>{fmt(100 * coverage(offset, width))}% intercepted</b>. At zero projected width the
            panels are edge-on. This sketch assumes parallel rays across a small patch.
          </p>
        </>
      );
      break;
    case 'dyson-heat':
      body = (
        <>
          {temp}
          {transmitter}
          {returning}
          {eq(String.raw`A=\frac{P_{\rm emit}}{\epsilon\sigma T^4}`)}
          <p>
            One collected watt splits into {fmt(beam / 100)} W directed outward and {fmt(heat)} W of
            heat. For an ideal emitter (ε = 1), {fmt(heat)} ÷ (5.67 × 10⁻⁸ × {T}⁴) ={' '}
            <b>{fmt(radiatorArea(T, heat))} m²</b>.
          </p>
          <p>
            Of that emission, {fmt((heat * back) / 100)} W goes toward the star and{' '}
            {fmt(heat * (1 - back / 100))} W escapes directly. If the target instead is {fmt(heat)}{' '}
            W escaping directly, gross emission must be {fmt(emitted)} W. That larger heat load
            needs an additional energy supply.
          </p>
        </>
      );
      break;
    case 'dyson-spectrum': {
      const w = bands[band - 1].wave;
      const shape = (x: number) => thermal(x, T, 5) / thermal(2898 / T, T, 5);
      const brightness = (x: number) =>
        thermal(x, 3480, 5) / thermal(1, 3480, 5) + (source === 1 ? 0 : shape(x) * 0.5);
      const line = Array.from({ length: 180 }, (_, i) => {
        const x = Math.exp((i / 179) * Math.log(45));
        return (i ? 'L' : 'M') + (18 + i * 1.55) + ' ' + (106 - 92 * brightness(x));
      }).join(' ');
      body = (
        <>
          {scenario}
          <p>
            {['Ordinary cool star', 'Star plus collectors', 'Star plus dust'][source - 1]} ·
            illustrative spectrum. The two warm examples have the same emitting area and
            temperature.
          </p>
          {temp}
          {filterBand}
          <svg
            viewBox="0 0 320 137"
            role="img"
            aria-label="Relative brightness per unit wavelength, logarithmic wavelength axis from 1 to 45 micrometres"
          >
            <path d={line} fill="none" stroke="#236356" strokeWidth="2" />
            <path d={`M${18 + (Math.log(w) / Math.log(45)) * 277.45} 8v100`} stroke="#a76026" />
            <text x="15" y="130">
              1 µm
            </text>
            <text x="140" y="130">
              W{band} · {w} µm
            </text>
            <text x="265" y="130">
              45 µm
            </text>
          </svg>
          <p>
            Peak of the warm component = 2,898 ÷ {T} = {fmt(2898 / T)} µm. Height shows relative
            brightness; the marker locates the filter centre. A real filter collects a range around
            that marker.
          </p>
        </>
      );
      break;
    }
    case 'dyson-search':
      body = (
        <>
          {filter}
          <h4>{pipeline[stage - 1][0]}</h4>
          <p>
            <b>{pipeline[stage - 1][1].toLocaleString()} sources</b> · {pipeline[stage - 1][2]}
          </p>
          <small>Published sequence from Suazo et al., Table 4.</small>
          <details>
            <summary>Try the brightness cut on two stars</summary>
            <p>
              A classroom pair, in arbitrary brightness units. Both stars are predicted to give 1 at
              22 µm. One measures 1.1 ± 0.2; the other measures 2.0 ± 0.2. Which has the more
              convincing excess?
            </p>
            <button onClick={() => update('sample', true)}>
              Compare with the measurement error
            </button>
            {s.sample === true && (
              <p>
                Subtract the prediction, then divide by the error: (1.1 − 1)/0.2 = 0.5 versus (2 −
                1)/0.2 = 5. Follow up the second star. This illustrative excess test differs from
                the paper’s detection cut, which divides the total measured signal by its noise.
              </p>
            )}
          </details>
        </>
      );
      break;
    default:
      body = (
        <>
          <p>Gaia DR3 2644370304260053376 · AllWISE J233532.45-000424.7</p>
          {fitControl}
          <table>
            <caption>Brightness per frequency in millijanskys (mJy)</caption>
            <thead>
              <tr>
                <th>Band (µm)</th>
                <th>Measured ± error</th>
                <th>Star + warm model</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((b) => (
                <tr key={b.wave}>
                  <td>{b.wave}</td>
                  <td>
                    {fmt(b.flux)} ± {fmt(b.sigma)}
                  </td>
                  <td>{fmt(fluxModel(b.wave, fit))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <svg
            viewBox="0 0 330 120"
            role="img"
            aria-label="Four measured fluxes with uncertainty bars; diamonds show the model. Vertical scale in millijanskys."
          >
            {bands.map((b, i) => {
              const x = 45 + 75 * i,
                y = 96 - b.flux * 13,
                m = 96 - fluxModel(b.wave, fit) * 13;
              return (
                <g key={x}>
                  <line
                    x1={x}
                    x2={x}
                    y1={y - 13 * b.sigma}
                    y2={y + 13 * b.sigma}
                    stroke="currentColor"
                  />
                  <circle cx={x} cy={y} r="3" fill="#275749" />
                  <path d={`M${x + 7} ${m - 3}l3 3 -3 3 -3 -3z`} fill="#b45d18" />
                  <text x={x - 8} y="116">
                    {b.wave}
                  </text>
                </g>
              );
            })}
          </svg>
          <p>
            Dots show measurements; diamonds show a teaching fit. Match a 3,480 K star at 3.4 µm.
            Attribute the remaining brightness at 22 µm to warm material. Only the middle bands test
            that choice. The published fit uses more bands and reports 100 ± 9 K.
          </p>
          <details>
            <summary>Reproduce a measured point</summary>
            <p>
              IRSA lists W4 magnitude 8.273 ± 0.310. Magnitude is a logarithmic brightness scale.
              For W4 the calibrated zero is 8.363 janskys. Multiply by 1,000 to get millijanskys,
              then by 10 raised to −0.4 times the magnitude: 8.363 × 1,000 × 10^(−0.4 × 8.273) ≈
              4.10 mJy. Propagating the magnitude error to first order gives 4.10 × 0.4 × ln(10) ×
              0.310 ≈ 1.17 mJy.
            </p>
            <p>
              To reproduce the teaching curve at a wavelength λ in micrometres, take B(T,λ) = λ⁻³ /
              [exp(14388/(λT)) − 1]. This is the blackbody shape per unit frequency; 14388 µm K
              combines Planck’s constant, light speed and Boltzmann’s constant. The overall scale
              cancels in ratios. Scale the 3,480 K shape to the measured W1 flux. Subtract its W4
              prediction from the measured W4 flux and scale the warm shape to that remainder. Add
              the two shapes at each band.
            </p>
          </details>
          {note('first', 'What could account for the extra light?')}
          <button onClick={() => update('reveal', !s.reveal)} aria-expanded={s.reveal === true}>
            {s.reveal ? 'Hide' : 'Reveal'} positional evidence
          </button>
          {s.reveal === true && (
            <>
              <p>
                Ren et al. report the radio source 5.64 arcseconds east of the star (one arcsecond
                is 1/3,600 of a degree). Short-wave light peaks at the star; the 12 and 22 µm peaks
                shift toward the radio galaxy. Their 5 GHz map puts a three-noise-level upper limit
                of 0.165 mJy per beam at the star.
              </p>
              <svg
                viewBox="0 0 320 70"
                role="img"
                aria-label="Reported relative positions projected on an eastward axis, not a telescope image"
              >
                <circle cx="38" cy="20" r="6" fill="#bd8732" />
                <circle cx="255" cy="20" r="6" fill="#26574e" />
                <text x="14" y="53">
                  Star · 0″
                </text>
                <text x="163" y="53">
                  Radio · 5.64″ east
                </text>
              </svg>
              <p>
                The later archival comparison accounts for the star’s motion between observation
                dates. This schematic uses the paper’s reported offset. Separate Webb observations
                resolved background galaxies behind D and E; those were different targets.
              </p>
              {note('revised', 'What changed your verdict?')}
              {note('next', 'Which observation would you request next?')}
            </>
          )}
        </>
      );
  }
  return (
    <div className="dyson-lab">
      {body}
      <details>
        <summary>Research notebook</summary>

        <a
          download="dyson-research-notebook.md"
          href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(dossier)}
        >
          Download annotated notebook
        </a>
      </details>
    </div>
  );
}

export default function DysonExperiment({ name, saved, change }: ExperimentProps) {
  return <Lab id={'dyson-' + name} saved={saved} change={change} />;
}

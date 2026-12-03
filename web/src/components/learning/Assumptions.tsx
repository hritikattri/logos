import { useLearningValue } from './state';
import { C, Choices, Curve, Dot, Formula, Line, Note, Panel, Plot, Range } from './shared';
import { num } from './math';
import type { Bounds } from './math';
type Kind = 'square' | 'corner' | 'vertical';
const cases = {
  square: {
    name: 'Smooth curve',
    tex: String.raw`f(x)=x^2`,
    quotient: String.raw`\frac{f(h)-f(0)}h=h,\quad\frac{f(-h)-f(0)}{-h}=-h`,
    f: (x: number) => x * x,
    verdict: 'The slopes converge to the same finite number: zero.',
    why: 'Here continuity and differentiability both hold. One example supports the claim, but cannot establish it for every continuous function.',
  },
  corner: {
    name: 'A corner',
    tex: String.raw`f(x)=|x|`,
    quotient: String.raw`\frac{|h|}{h}=1,\quad\frac{|-h|}{-h}=-1\quad(h>0)`,
    f: Math.abs,
    verdict: 'Left slope −1. Right slope +1. They never meet.',
    why: 'The curve is continuous at zero. Its two one-sided slopes disagree, so there is no derivative there.',
  },
  vertical: {
    name: 'A vertical tangent',
    tex: String.raw`f(x)=\sqrt[3]{x}`,
    quotient: String.raw`\frac{\sqrt[3]{h}}h=\frac{\sqrt[3]{-h}}{-h}=h^{-2/3}\longrightarrow+\infty`,
    f: Math.cbrt,
    verdict: 'Both slopes grow without bound. There is no finite derivative.',
    why: 'Continuity does not guarantee a finite slope. Agreement of the two sides is insufficient when their magnitudes diverge.',
  },
};
export default function Assumptions() {
  const [kind, setKind] = useLearningValue<Kind>('kind', 'corner'),
    [depth, setDepth] = useLearningValue('depth', 1),
    h = 10 ** -depth,
    item = cases[kind],
    b: Bounds = { x: [-1.5, 1.5], y: [-1.5, 2] },
    left = -item.f(-h) / h,
    right = item.f(h) / h;
  return (
    <>
      <div className="lg-claim">
        <span className="lg-kicker">CLAIM UNDER TEST</span>
        <h2>“A continuous curve always has a finite derivative.”</h2>
        <p>Keep continuity. Change the shape at the point where we measure the slope.</p>
      </div>
      <Choices
        label="Counterexample"
        options={(Object.keys(cases) as Kind[]).map((value) => ({
          value,
          label: cases[value].name,
        }))}
        value={kind}
        onChange={setKind}
      />
      <div className="lg-two lg-layout">
        <aside className="lg-explain">
          <Formula tex={item.tex} />
          <h2>{item.verdict}</h2>
          <p>{item.why}</p>
          <p className="lesson-essential-context">
            f is the selected height curve and f(0)=0. h is a positive horizontal distance from
            zero. A secant joins the center to a nearby point; its slope is height change divided by
            input change. The left and right slopes must approach one finite value for a derivative
            to exist.
          </p>
          <Formula tex={item.quotient} />
          <table className="lg-table">
            <caption>Exact secant slopes at progressively smaller distances</caption>
            <thead>
              <tr>
                <th>Distance h</th>
                <th>From left</th>
                <th>From right</th>
              </tr>
            </thead>
            <tbody>
              {[h, h / 10, h / 100].map((d) => (
                <tr key={d}>
                  <td>{num(d, 7)}</td>
                  <td>{num(-item.f(-d) / d)}</td>
                  <td>{num(item.f(d) / d)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note>
            The claim is false. The useful test is whether the difference quotient converges to one
            finite value from both sides. All three curves here remain continuous at zero.
          </Note>
        </aside>
        <Panel title="Approach zero from both sides" note="Green: left secant · rose: right secant">
          <Plot bounds={b} label={`${item.name} with left and right secants at zero`}>
            <Curve fn={item.f} bounds={b} color={C.ink} />
            <Line a={[-1.5, -1.5 * left]} b={[1.5, 1.5 * left]} bounds={b} color={C.green} />
            <Line a={[-1.5, -1.5 * right]} b={[1.5, 1.5 * right]} bounds={b} color={C.rose} />
            <Dot at={[-h, item.f(-h)]} bounds={b} />
            <Dot at={[h, item.f(h)]} bounds={b} color={C.rose} />
            <Dot at={[0, 0]} bounds={b} color={C.ink} />
          </Plot>
          <div className="lg-controls">
            <Range
              label="Approach depth"
              value={depth}
              min={0}
              max={4}
              step={0.02}
              format={(d) => `h = ${num(10 ** -d, 5)}`}
              onChange={setDepth}
            />
          </div>
        </Panel>
      </div>
    </>
  );
}

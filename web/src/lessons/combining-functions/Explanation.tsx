import { memo } from 'react';
import { MathText as M } from '../../components/Math';
import type { Rule } from './model';
export function Equation({ label, tex }: { label?: string; tex: string }) {
  return (
    <div className="cf-equation">
      {label && <span>{label}</span>}
      <M tex={tex} display />
    </div>
  );
}
export const Explanation = memo(function Explanation({
  rule,
  stage,
  frozen = false,
}: {
  rule: Rule;
  stage: number;
  frozen?: boolean;
}) {
  return (
    <div className="cf-explanation">
      {rule === 'sum' && (
        <>
          {stage === 0 && (
            <>
              <h3>One input. Two contributions.</h3>
              <p>
                Let <M tex="p(x)=x^2" /> and <M tex="q(x)=kx" />. Their sum takes both outputs at
                the <em>same</em> input. Nudge that input by <M tex="h" /> and follow each signed
                change. A negative change points left.
              </p>
              <Equation label="The experiment" tex="y=p(x)+q(x)=x^2+kx" />
              <p className="cf-insight">
                Try the cancellation preset. Two outputs can be moving while their sum is
                momentarily still.
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h3>Put the changes head to tail.</h3>
              <p>
                First follow the change in <M tex="p" />, then the change in <M tex="q" />. Where
                you end is the change in the sum. There is no extra interaction term: adding the
                outputs introduces no new multiplication.
              </p>
              <Equation
                label="Exact, for every allowed nonzero h"
                tex="\Delta y=\textcolor{#17878a}{\Delta p}+\textcolor{#946510}{\Delta q}"
              />
              <Equation label="In this experiment" tex="\Delta y=(2xh+h^2)+kh" />
              <p>
                The arrows can reinforce each other or partly undo each other. Their signs carry
                that information.
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <h3>Use one common denominator.</h3>
              <p>
                Both outputs respond to the same input change. Divide each signed change by that
                same <M tex="h" />. The diagram now shows contributions per unit of input, so small
                changes remain readable.
              </p>
              <Equation
                label="Still exact"
                tex="\frac{\Delta y}{h}=\textcolor{#17878a}{\frac{\Delta p}{h}}+\textcolor{#946510}{\frac{\Delta q}{h}}"
              />
              <Equation
                label="Read the two contributions"
                tex="\frac{\Delta y}{h}=\underbrace{(2x+h)}_{\text{from }p}+\underbrace{k}_{\text{from }q}"
              />
            </>
          )}
          {stage === 3 && (
            <>
              <h3>The sum keeps both local rates.</h3>
              <p>
                If each function is differentiable at <M tex="x" />, the limit of each finite rate
                exists. Taking their sum gives the rate of the total.
              </p>
              <Equation label="The sum rule" tex="\frac{d}{dx}[p(x)+q(x)]=p'(x)+q'(x)" />
              <Equation label="Our example" tex="\frac{d}{dx}(x^2+kx)=2x+k" />
              <p className="cf-insight">
                At <M tex="x=1.5,\ k=-3" />, the two derivatives cancel. The finite change is still{' '}
                <M tex="h^2" />, so “derivative zero” does not mean “constant function.”
              </p>
              <details>
                <summary>What about subtraction and a constant multiple?</summary>
                <p>
                  Use a negative contribution for subtraction. A fixed multiplier <M tex="c" />{' '}
                  scales every finite output change by <M tex="c" />, so it also scales the limiting
                  rate.
                </p>
                <Equation tex="(p-q)'=p'-q',\qquad (cp)'=cp'" />
              </details>
            </>
          )}
        </>
      )}
      {rule === 'product' && (
        <>
          {stage === 0 && (
            <>
              <h3>A product is a changing area.</h3>
              <p>
                Use <M tex="p(x)=x^2+1" /> as the width and{' '}
                <M tex={frozen ? 'q(x)=3' : 'q(x)=2x+1'} /> as the height.
                {frozen
                  ? ' Only the width changes in this frozen-height variation.'
                  : ' One nudge changes both sides of the rectangle.'}{' '}
                The output is its area.
              </p>
              <Equation
                label="The experiment"
                tex={frozen ? 'y=3(x^2+1)' : 'y=p(x)q(x)=(x^2+1)(2x+1)'}
              />
              <p className="cf-insight">
                Freeze the height at 3. Watch which pieces disappear before reading the rule.
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h3>Three pieces. None discarded.</h3>
              <p>
                The right strip has the old height <M tex="q" /> and new width <M tex="\Delta p" />.
                The top strip has the old width <M tex="p" /> and new height <M tex="\Delta q" />. A
                corner completes the new rectangle.
              </p>
              <Equation
                label="Exact area accounting"
                tex="\begin{aligned}\Delta y&=\textcolor{#17878a}{q\,\Delta p}+\textcolor{#946510}{p\,\Delta q}\\&\quad+\textcolor{#b34b70}{\Delta p\,\Delta q}\end{aligned}"
              />
              <p>
                Every term is an area. Multiplying only the two changes counts just the corner,
                missing both strips.
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <h3>Divide the whole added area.</h3>
              <p>
                The corner is real for finite <M tex="h" />. Dividing by <M tex="h" /> leaves one
                small factor in its rate contribution; it does not become zero just because we
                called the change “small.”
              </p>
              <Equation
                label="Exact finite rate"
                tex="\begin{aligned}\frac{\Delta y}{h}&=q\frac{\Delta p}{h}+p\frac{\Delta q}{h}\\&\quad+\frac{\Delta p}{h}\Delta q\end{aligned}"
              />
              <p className="cf-insight">
                Shrink h and compare the three colored readouts. The two strip rates settle; the
                corner rate goes to zero.
              </p>
            </>
          )}
          {stage === 3 && (
            <>
              <h3>Two sides supply two terms.</h3>
              <p>
                As <M tex="h\to0" />, the two finite side rates approach their derivatives.
                Differentiability also makes <M tex="\Delta q\to0" />, so the corner’s rate
                contribution tends to zero.
              </p>
              <Equation
                label="The product rule"
                tex="\frac{d}{dx}(pq)=\textcolor{#17878a}{q\,p'}+\textcolor{#946510}{p\,q'}"
              />
              <Equation
                label={frozen ? 'With height fixed at 3' : 'With both sides changing'}
                tex={
                  frozen
                    ? "y'=3(2x)=6x"
                    : String.raw`\begin{aligned}y'&=(2x+1)(2x)\\&\quad+(x^2+1)\,2\end{aligned}`
                }
              />
              <p className="cf-insight">
                Holding q at 3 gives <M tex="y'=3p'=6x" />. A constant multiplier scales the
                derivative; it does not vanish.
              </p>
              <details>
                <summary>Does the rule require positive functions?</summary>
                <p>
                  The rectangle uses positive side lengths. The algebraic identity behind it works
                  for signed values too, wherever both functions are differentiable. The picture is
                  one useful case, not a restriction on the rule.
                </p>
              </details>
            </>
          )}
        </>
      )}
      {rule === 'chain' && (
        <>
          {stage === 0 && (
            <>
              <h3>The output of one map is the next input.</h3>
              <p>
                First square <M tex="x" /> to get <M tex="u" />. Then feed <M tex="u" /> into sine.
                The last line never sees the original input directly: it responds to the middle
                line.
              </p>
              <Equation
                label="The experiment"
                tex="x\ \xrightarrow{\ u=x^2\ }\ u\ \xrightarrow{\ y=\sin u\ }\ y"
              />
              <p className="cf-insight">
                Try “Reverse the response.” A rightward nudge on the middle line can move the final
                output left.
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h3>Keep the intermediate nudge.</h3>
              <p>
                The change reaching sine is <M tex="\Delta u" />, not <M tex="h" />. First compute
                the change in the square, then pass that exact change through sine. Angles are in
                radians.
              </p>
              <Equation label="The inner map" tex="\Delta u=(x+h)^2-x^2=2xh+h^2" />
              <Equation label="The outer map" tex="\Delta y=\sin(u+\Delta u)-\sin u" />
              <p>
                Composition asks what happens <em>after</em> another transformation. Multiplication
                asks for the area of two outputs taken side by side.
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <h3>Local scale factors multiply.</h3>
              <p>
                When <M tex="\Delta u\ne0" />, split the exact output-to-input rate into two ratios.
                The first describes sine per unit of its own input; the second describes the square
                per unit of the original input.
              </p>
              <Equation
                label="Exact, when Δu is nonzero"
                tex="\frac{\Delta y}{h}=\underbrace{\frac{\Delta y}{\Delta u}}_{\text{outer response}}\ \underbrace{\frac{\Delta u}{h}}_{\text{inner response}}"
              />
              <p className="cf-insight">
                The middle quantity cancels because the same intermediate change connects the two
                maps. This is multiplication of responses, not addition of displacements.
              </p>
              <p>
                If the middle change is zero, those split ratios cannot be used. The total finite
                rate is still well-defined; the special-case preset lets you inspect it.
              </p>
            </>
          )}
          {stage === 3 && (
            <>
              <h3>Evaluate outside at the inside.</h3>
              <p>
                The outer local rate is <M tex="\cos u" />, evaluated at the value that actually
                reaches sine. The inner local rate is <M tex="2x" />. Multiply them.
              </p>
              <p>
                In the general formula, g names the inner function and f the outer one. Here g(x)=x²
                and f(u)=sin u, so f′ must be evaluated at g(x), the value actually reaching it.
              </p>
              <Equation label="The chain rule" tex="\frac{d}{dx}f(g(x))=f'(g(x))\,g'(x)" />
              <Equation
                label="Here, u = x²"
                tex="\frac{d}{dx}\sin(x^2)=\textcolor{#946510}{\cos(x^2)}\,\textcolor{#17878a}{2x}"
              />
              <p className="cf-insight">
                The derivative of the outer function describes its response to u. Plug in{' '}
                <M tex="x^2" />, then account for how fast u changes with x.
              </p>
              <details>
                <summary>Why the rule still works when the middle change is zero</summary>
                <p>
                  The split fraction is a useful explanation, but not a proof for every case.
                  Differentiability says each map is a linear response plus an error that vanishes
                  relative to its input change. The notation o(h) means a remainder whose ratio to h
                  approaches zero; o(Δu) has the corresponding meaning for the intermediate change.
                </p>
                <Equation tex="\Delta u=g'(x)h+o(h)" />
                <Equation tex="\Delta y=f'(u)\Delta u+o(\Delta u)" />
                <p>
                  Substitute the first response into the second. Since <M tex="\Delta u/h" /> stays
                  bounded, the combined error divided by h tends to zero. At <M tex="\Delta u=0" />,
                  the actual outer change and its error are both zero. No division by that zero is
                  needed.
                </p>
                <Equation tex="\Delta y=f'(g(x))g'(x)h+o(h)" />
              </details>
            </>
          )}
        </>
      )}
    </div>
  );
});

import { memo } from 'react';
import { MathText as M } from '../../components/Math';
import type { Part } from './model';

export function Equation({ tex, label }: { tex: string; label?: string }) {
  return (
    <div className="eu-equation">
      {label && <span>{label}</span>}
      <M tex={tex} display />
    </div>
  );
}
export const Narrative = memo(function Narrative({ part, stage }: { part: Part; stage: number }) {
  return (
    <div className="eu-narrative">
      {part === 'measure' && (
        <>
          {stage === 0 && (
            <>
              <h3>A doubling measures a whole interval.</h3>
              <p>
                Imagine a continuous amount of dye described by <M tex="N(t)=2^t" />. Over a full
                unit of time, it doubles. Its added amount over that interval equals the amount it
                started with.
              </p>
              <Equation label="Over one full time unit" tex="\frac{2^{t+1}-2^t}{1}=2^t" />
              <p className="eu-insight">
                That is an average rate over a nonzero interval. Shrink h before calling it a
                derivative. What happens to the rate divided by the starting amount?
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h3>The starting amount factors out.</h3>
              <p>
                The exponent law turns an extra input into a multiplicative change. It separates
                where you started from how large a nudge you took.
              </p>
              <Equation
                label="Exact for a > 0 and h ≠ 0"
                tex="\begin{aligned}\Delta N&=a^{t+h}-a^t\\&=a^t(a^h-1)\end{aligned}"
              />
              <Equation
                label="Divide by the input change"
                tex="\frac{\Delta N}{h}=\underbrace{a^t}_{\text{amount now}}\,\underbrace{\frac{a^h-1}{h}}_{\text{same at every }t}"
              />
              <p>
                Move t while keeping a and h fixed. The amount and absolute rate change together.
                Their ratio does not depend on t.
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <h3>A single constant controls the rate.</h3>
              <p>
                If the small-step quotient has a limit, call it <M tex="c(a)" />. It depends on the
                base, but not the starting time. For ordinary real exponentials this limit exists.
              </p>
              <Equation label="The relative rate" tex="c(a)=\lim_{h\to0}\frac{a^h-1}{h}" />
              <Equation
                label="The derivative has the same exponential shape"
                tex="\frac{d}{dt}a^t=a^t c(a)"
              />
              <p className="eu-insight">
                For base 2, the relative rate approaches about 0.693147, not 1. The full-interval
                doubling was hiding the difference between an average rate and a tangent slope.
              </p>
              <p>
                The table is evidence for a limit, not a proof of its existence. The next experiment
                includes a route to a mathematical foundation.
              </p>
            </>
          )}
          {stage === 3 && (
            <>
              <h3>Relative growth is the useful invariant.</h3>
              <p>
                Doubling the amount doubles its absolute growth rate. It does not change the growth
                rate <em>per unit of existing amount</em>.
              </p>
              <Equation
                label="Same base, different starting amounts"
                tex="N(t)=N_0a^t\quad\Longrightarrow\quad\frac{N'(t)}{N(t)}=c(a)"
              />
              <p>
                At base 1, nothing changes. A base between 0 and 1 gives positive amounts with
                negative rates: exponential decay. Try both presets.
              </p>
              <p className="eu-insight">
                We are tracking a continuous quantity. A literal count of indivisible objects would
                move in jumps and would need a different small-scale model.
              </p>
            </>
          )}
        </>
      )}
      {part === 'calibrate' && (
        <>
          {stage === 0 && (
            <>
              <h3>Ask for a relative rate of one.</h3>
              <p>
                Changing the base changes the relative response. The horizontal target line marks 1.
                Can you choose a base whose relative rate approaches that target as h shrinks?
              </p>
              <Equation label="The finite quantity you can measure" tex="c_h(a)=\frac{a^h-1}{h}" />
              <p className="eu-insight">
                “Follow the matching base” makes this finite quotient exactly 1, up to numerical
                precision. Shrink h and watch the base move. Matching at one finite h is not yet
                finding e.
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h3>Solve the finite calibration exactly.</h3>
              <p>
                To make the quotient equal 1 for one chosen h, the amount must be multiplied by{' '}
                <M tex="1+h" /> during that interval. The subscript h in a_h records which finite
                interval we are matching; it is not another exponent. Solve for that required base.
              </p>
              <Equation
                label="One finite-step match"
                tex="\begin{aligned}\frac{a_h^h-1}{h}&=1\\a_h^h&=1+h\\a_h&=(1+h)^{1/h}\end{aligned}"
              />
              <p>
                For h = 1 the matching base is 2. For h = 0.1 it is about 2.593742. Each is correct
                for its own finite interval; neither is e.
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <h3>The matching bases approach e.</h3>
              <p>
                As the calibration interval tends to zero, the matching bases approach{' '}
                <M tex="e\approx2.718281828\ldots" />. Its instantaneous relative rate is 1.
              </p>
              <Equation
                label="The limit of finite calibrations"
                tex="e=\lim_{h\to0^+}(1+h)^{1/h}"
              />
              <Equation
                label="Unit relative rate"
                tex="\lim_{h\to0}\frac{e^h-1}{h}=1\quad\Longrightarrow\quad\frac{d}{dt}e^t=e^t"
              />
              <p className="eu-insight">
                With base e and any positive finite h, the quotient is still greater than 1. It
                approaches 1; it is not exactly 1 before the limit.
              </p>
              <details>
                <summary>A foundation that does not assume the answer</summary>
                <p>
                  If you know integration, define <M tex="L(a)=\int_1^a\frac{1}{s}\,ds" /> for a
                  &gt; 0. This increasing function maps positive numbers onto all real numbers.
                  Define E as its inverse and e = E(1).
                </p>
                <Equation tex="L(E(t))=t\quad\Longrightarrow\quad\frac{E'(t)}{E(t)}=1" />
                <p>
                  The fundamental theorem of calculus and the inverse-function rule give E′ = E. The
                  integral substitution that gives L(ab) = L(a) + L(b) gives E(s + t) = E(s)E(t), so
                  E is the exponential e raised to t.
                </p>
                <p>
                  Apply L to the finite matching base. Its exponent becomes a quotient that
                  approaches L′(1) = 1. Continuity of the inverse E then gives aₕ → E(1) = e.
                </p>
                <Equation tex="L(a_h)=\frac{L(1+h)}{h}\longrightarrow1" />
                <p>
                  This is a preview of an integral-based construction. Calculator convergence alone
                  would not establish these facts.
                </p>
              </details>
            </>
          )}
          {stage === 3 && (
            <>
              <h3>Compounding is the same calibration.</h3>
              <p>
                Split a unit of time into n steps. At each step, add one n-th of the amount
                currently present. The endpoint multiplies by <M tex="1+1/n" /> each time.
              </p>
              <Equation label="n finite feedback steps" tex="N_n=\left(1+\frac1n\right)^n" />
              <p>
                Setting h = 1/n makes this exactly the matching-base formula. More frequent updates
                approach the continuous model <M tex="N'=N,\ N(0)=1" />. Finite steps produce an
                approximation to that model.
              </p>
              <p className="eu-insight">
                e is the endpoint after one unit of time when the instantaneous rate equals the
                current amount. That description uses a fixed time unit; changing the clock changes
                the numerical rate.
              </p>
            </>
          )}
        </>
      )}
      {part === 'clock' && (
        <>
          {stage === 0 && (
            <>
              <h3>Turn the rate into a clock setting.</h3>
              <p>
                Write the amount as <M tex="N(t)=N_0e^{kt}" />. The inner map turns time t into
                natural time u = kt. The outer exponential supplies the growth.
              </p>
              <Equation
                label="Two maps, as in the chain rule"
                tex="t\ \xrightarrow{\times k}\ u=kt\ \xrightarrow{N_0e^u}\ N"
              />
              <p>
                Try a negative k. The amount stays positive, but its local direction reverses. At k
                = 0, the amount is constant.
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h3>The chain rule restores the clock factor.</h3>
              <p>
                The outer derivative is the same exponential, evaluated at kt. Multiplying by the
                inner derivative k gives the signed amount gained per unit time.
              </p>
              <Equation
                label="A constant scale and a changed clock"
                tex="\begin{aligned}N'(t)&=N_0e^{kt}\,k\\&=kN(t)\end{aligned}"
              />
              <p className="eu-insight">
                N₀ changes how much material you start with. k changes the fractional response per
                unit time. They are different controls.
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <h3>The natural logarithm tells you the clock speed.</h3>
              <p>
                For a &gt; 0, <M tex="\ln a" /> is the number satisfying <M tex="e^{\ln a}=a" />. It
                converts a per-unit-time multiplier into an instantaneous relative rate.
              </p>
              <Equation label="Rewrite the base" tex="a^t=e^{t\ln a}" />
              <Equation label="Then use the chain rule" tex="\frac{d}{dt}a^t=a^t\ln a" />
              <p>
                Thus <M tex="c(a)=\ln a" />. Bases above 1 grow; bases below 1 decay; base 1 has
                zero relative rate. Real-valued exponentials here use positive bases.
              </p>
            </>
          )}
          {stage === 3 && (
            <>
              <h3>A multiplier and a rate are not the same number.</h3>
              <p>
                The factor over one full time unit is <M tex="e^k" />. The instantaneous relative
                rate is k. In particular, k = 1 produces a full-unit factor e, not a doubling.
              </p>
              <Equation
                label="The two equivalent descriptions"
                tex="\begin{aligned}N(t)&=N_0a^t=N_0e^{kt}\\a&=e^k,\qquad k=\ln a\end{aligned}"
              />
              <p className="eu-insight">
                If one old time unit is split into two new units, the numerical relative rate per
                new unit is k/2. The physical curve has not changed. The clock was rescaled.
              </p>
              <details>
                <summary>When is this a useful model?</summary>
                <p>
                  When changes are approximately proportional to the amount, over the range and time
                  scale being studied. Saturation, changing conditions, or discrete events can
                  invalidate a constant-k model. An exponential is a modeling assumption, not a
                  guarantee about every growing system.
                </p>
              </details>
            </>
          )}
        </>
      )}
    </div>
  );
});

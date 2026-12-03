import type { LabResult, LabSpec, LabValues } from './types';
const fmt = (n: number) => Number(n.toFixed(4)).toString();
/** Authored interpretations of the same model values used to draw each figure. */
export function currentObservation(spec: LabSpec, v: LabValues, m: LabResult): string {
  const read = (label: string) =>
    m.readouts.find((r) => r.label === label)?.value ?? `[missing:${label}]`;
  switch (spec.kind) {
    case 'linear':
      return spec.mode === 'vectors'
        ? `The first scaled direction contributes ${read('First piece')} and the second contributes ${read('Second piece')}. Placing them head to tail gives the combined displacement ${read('Combined displacement')}. Negative coefficients reverse the corresponding piece.`
        : spec.mode === 'basis'
          ? Math.abs(v.a * v.d - v.b * v.c) < 1e-8
            ? 'The proposed basis arrows align. They cannot give a unique pair of coordinates for every vector in the plane.'
            : `The fixed vector has coordinates ${read('Coordinates in this basis')} in the two column directions. These coordinates change when the basis changes; the fixed vector does not.`
          : spec.mode === 'eigen'
            ? `The direction test is ${read('Direction test: det(v,Av)')}. A zero result indicates alignment only when the input vector is nonzero. The matrix’s eigenvalues are ${read('Eigenvalues')}.`
            : `The complete matrix sends your input to ${read('A · (x, y)')}. Its signed unit-area multiplier is ${read('det A')}.${v.blend !== undefined && v.blend !== 1 ? ' The displayed picture is an intermediate blend with the original grid; the complete matrix readout describes the endpoint.' : ''}`;
    case 'space':
      return `The output coordinates are ${read('Output coordinates')}. The screen shows a projection of those coordinates, so apparent angles need not be the actual spatial angles.`;
    case 'dot':
      return `Your input projects ${read('Signed projection length')} units along the measuring direction. Multiplying that signed projection by the measuring arrow’s length gives the dot product, ${read('w · v')}.`;
    case 'cross':
      return Number(read('Area')) === 0
        ? 'The two inputs enclose zero area. The cross product is the zero vector and has no direction.'
        : `The spanned area is ${read('Area')}. The cross product ${read('u × v')} has that length. Its dot products with both inputs are zero, which verifies perpendicularity independently of this viewing angle.`;
    case 'polynomial':
      return `Differentiation sends the coefficient vector ${read('Polynomial coefficients')} to ${read('Derivative coefficients')}. Changing the constant coefficient moves the original curve vertically and leaves its derivative unchanged.`;
    case 'flow':
      return spec.mode === 'growth'
        ? `At time ${fmt(v.time ?? 3)}, the amount is ${read('Population at t')}. With this fixed proportional rate, the amount ${v.rate > 0 ? 'grows faster in absolute terms as it becomes larger' : v.rate < 0 ? 'decreases toward zero' : 'stays constant'}.`
        : spec.mode === 'pendulum'
          ? `The release angle is ${read('Initial angle')} and damping is ${read('Damping')}. The curve traces angle and angular speed together; it is a path through states, rather than a drawing of the bob’s path.`
          : `The rotating point’s phase is ${read('Phase (radians)')} radians at time ${read('Time')}. Its distance from the origin is ${read('Radius')}. Rotation changes the phase; exponential growth or decay changes the radius.`;
    case 'heat':
      return `At time ${fmt(v.time ?? 0.1)}, the fundamental amplitude is ${read('Fundamental amplitude')}. The finer mode has amplitude ${read('Mode ' + Math.round(v.harmonic ?? 3) + ' amplitude')}; the higher spatial frequency decays faster.`;
    case 'fourier':
      return `The approximation includes ${read('Odd harmonics included')} odd harmonics, up to frequency ${read('Highest frequency')}. At evolution time ${read('Heat evolution time')}, each mode is weighted separately before their heights are added.`;
    case 'laplace':
      return `The analyzing frequency is ${read('Analyzing angular frequency ω')} and the exponential weight is ${read('Exponential weight σ')}. The readout uses only the displayed finite interval, so a finite result does not establish convergence over all positive time.`;
    case 'bayes':
      return `Per 10,000 people in this hypothetical population, there are ${read('True positives per 10,000')} true positives and ${read('False positives per 10,000')} false positives. Conditioning on a positive result keeps both groups. The fraction from the condition is ${read('P(condition | positive)')}.`;
    case 'distribution':
      return spec.mode === 'density'
        ? `The updated distribution is ${read('Posterior parameters')}, with mean ${read('Posterior mean')}. The shaded interval contains probability ${read('Selected interval probability')}; its area, rather than its peak height, measures probability.`
        : spec.mode === 'gaussian-integral'
          ? `The displayed two-dimensional disk integral is ${read('2D disk integral')}. Increasing the radius includes more of the plane; the limiting one-dimensional Gaussian area is ${read('Whole-line area √π')}.`
          : `The count has mean ${read('Mean of K')} and standard deviation ${read('Standard deviation of K')}. ${spec.mode === 'clt' ? 'Standardizing moves the mean to zero and sets the standard deviation to one; the normal curve remains an approximation.' : 'Each bar gives the probability of one possible success count.'}`;
    case 'convolution':
      return spec.mode === 'gaussian'
        ? `The sum has variance ${read('Sum variance')} and standard deviation ${read('Sum standard deviation')}. For independent variables, the variances add; the standard deviations do not.`
        : `There are ${read('Contributing pairs')} contributing face pairs for sum ${read('Selected sum')}. Their combined probability is ${read('Selected probability')}. Each pair belongs to exactly one sum.`;
    case 'markov':
      return v.a === 0 && v.b === 0
        ? 'Both transition probabilities are zero, so neither state changes. Every initial distribution is stationary.'
        : `After the selected number of transitions, P(A) is ${read('P(A) at selected step')}. The stationary value is ${read('Stationary P(A)')}.${v.a === 1 && v.b === 1 ? ' Here the chain alternates; a stationary distribution does not guarantee convergence.' : ''}`;
    case 'entropy':
      return `The probability that all particles are on the left is ${read('Probability all left')}. The tall central bars collect many more arrangements. The separate ideal-engine calculation gives ${read('Carnot efficiency')}.`;
    case 'horizon':
      return `At your selected radius, the outward radial light rate divided by c is ${read('Outgoing dr/dt ÷ c')}. Its sign determines whether even outward-directed light can increase its radius in these coordinates. The chosen mass sets a horizon scale of ${read('Schwarzschild radius')}.`;
    case 'electricity':
      return `The steady current is ${read('Current V/R')}, giving power ${read('Steady power V²/R')}. These steady values do not say when the circuit first responds: the direct vacuum-travel lower bound is ${read('Earliest direct vacuum influence')}.`;
    case 'synchronization':
      return `The phase-alignment measure is ${read('Coherence r')}, from zero for cancellation toward one for alignment. The current coupling is ${read('Coupling K')} and frequency spread is ${read('Frequency spread')}.`;
    case 'quantum':
      return `At the central phase, the detection probability is ${read('Probability at central phase')}. The environment-overlap magnitude is ${read('Coherence / environment overlap')}; reducing it flattens the interference contrast. This probability curve does not choose a quantum interpretation.`;
    case 'clocks':
      return `The assigned outward and return speeds are ${read('Assigned outward speed / c')}c and ${read('Assigned return speed / c')}c. Their round-trip travel time stays ${read('Measured round-trip time')}; changing the synchronization convention does not change that measured time.`;
    case 'action':
      return `The selected trial path has excess action ${read('Excess free-particle action (m=T=1)')} in these units, corresponding to phase change ${read('Phase change ΔS/ℏ')}. The finite phasor intensity is ${read('Finite phasor intensity')}, from summing the chosen sample of phases.`;
  }
}

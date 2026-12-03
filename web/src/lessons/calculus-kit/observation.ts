import type { Measurement, Values } from './types';
export function calculusObservation(
  lesson: string,
  lab: string,
  v: Values,
  measurements: Measurement[],
): string {
  const r = (name: string) =>
    measurements.find((m) => m.label === name)?.value ?? `[missing:${name}]`;
  switch (lesson) {
    case 'implicit-differentiation':
      return lab === 'constraint'
        ? `The point is (${r('x')}, ${r('y')}) on the circle. Its dy/dx reading is ${r('dy / dx')}. The exact constraint change is ${r('Exact constraint change')}; a finite step along the curve and a first-order tangent approximation need not give the same residual.`
        : `The foot moves at dx/dt = ${r('dx/dt')}, while the wall end moves at dy/dt = ${r('dy/dt')}. Their weighted constraint rate is ${r('x·dx/dt + y·dy/dt')}, preserving the fixed ladder length.`;
    case 'limits':
      return lab === 'hole'
        ? `The assigned value at 1 is ${r('Assigned f(1)')}. At distance h = ${r('Input distance h')}, the neighbouring values are ${r('f(1 − h)')} and ${r('f(1 + h)')}. Both approach ${r('Two-sided limit')} as h shrinks; moving the isolated point does not change that limit.`
        : v.mode === 1
          ? `The two input sequences approach zero, but their outputs are ${r('f(xₙ)')} and ${r('f(zₙ)')}. Since these do not approach the same value, the two-sided limit does not exist. Increasing n moves the inputs closer without making the outputs agree.`
          : `The left-hand limit is ${r('Left-hand limit')} and the right-hand limit is ${r('Right-hand limit')}. The two-sided limit ${r('Two-sided limit') === 'does not exist' ? 'does not exist because the approaches do not agree' : 'is ' + r('Two-sided limit')}.`;
    case 'epsilon-delta':
      return lab === 'promise'
        ? `Your allowed output error is ε = ${v.epsilon}. The error at this interval’s boundary is ${r('Boundary error bound')}, an upper bound for errors strictly inside. Do all interior inputs fit? ${r('All interior inputs fit?')}. The certified choice ε/5 is ${r('Certified δ = ε/5')}.`
        : `The witness is x = ${r('Witness x')}, with output ${r('f(x)')}. Its distance from the proposed limit is ${r('|f(x) − L|')}, compared with ε = ${v.epsilon}. The promise result is ${r('Promise satisfied?')}.`;
    case 'l-hopitals-rule':
      return lab === 'rates'
        ? `At h = ${r('h')}, the numerator is ${r('Numerator')} and denominator is ${r('Denominator')}. Their quotient is ${r('Their quotient')}; its limiting value is ${r('Limit')}. The finite quotient and the limit are different measurements.`
        : v.mode === 1
          ? `Along the selected sequence, the original ratio is ${r('Original ratio at xₙ')}, with subsequent error bounded by ${r('Original error bound after xₙ')}. The derivative ratios along two sequences are ${r('Derivative ratio at xₙ')} and ${r('Derivative ratio at xₙ + π')}. Those disagree, so the derivative quotient has no single limit.`
          : `The original limit is ${r('Original limit at zero')}, while the derivative-quotient limit is ${r('Derivative quotient limit')}. The required-form check says “${r('0/0 or ∞/∞?')}”. Comparing derivatives without the rule’s hypotheses can change the answer.`;
    case 'integration':
      return lab === 'accumulate'
        ? `The rectangle sum is ${r('Rectangle sum')}, compared with exact displacement ${r('Exact displacement')}. Total distance is ${r('Exact total distance')}; it counts motion in both directions positively. The signed sum error is ${r('Signed sum error')}.`
        : `The curved sliver adds ${r('Exact added area')} of area. The endpoint-height rectangle contributes ${r('Endpoint rectangle')}. Dividing the exact addition by h gives ${r('Finite area rate ΔA/h')}, approaching the endpoint height ${r('Limiting height f(T)')} as h shrinks.`;
    case 'area-and-slope':
      return lab === 'average'
        ? `The signed area is ${r('Signed area')} across a width of ${v.width}. Dividing gives average height ${r('Average height')}. That equals the antiderivative’s secant slope, ${r('Antiderivative secant slope')}.`
        : `Over [${r('a')}, ${r('b')}], the signed integral is ${r('Signed integral')} and total geometric area is ${r('Total geometric area')}. The signed average is ${r('Signed average')}; contributions below the axis subtract rather than add.`;
    case 'higher-order-derivatives':
      return lab === 'motion'
        ? `Position is ${r('Position')}, velocity is ${r('Velocity')}, and acceleration is ${r('Acceleration')}. Velocity measures the rate of position; acceleration measures the rate of velocity. They need not have the same sign.`
        : `Two consecutive output changes are ${r('First output change')} and ${r('Next output change')}. Their difference is ${r('Change of changes')}. Dividing by h² gives ${r('Change of changes / h²')}, compared with the local second derivative ${r('Second derivative −cos x')}.`;
    case 'taylor-series':
      return lab === 'match'
        ? `At your selected point, cos(x) is ${r('cos(x)')} and the polynomial gives ${r('Taylor polynomial')}. The actual error is ${r('Actual absolute error')}; the bound ${r('Lagrange error bound')} need not equal that error.`
        : `The finite sum is ${r('Partial sum')} and the function value is ${r('Function value')}. The exact finite remainder is ${r('Exact finite remainder')}. At this x the infinite series ${r('Infinite series at this x')}; a finite polynomial exists even where the infinite series does not converge.`;
    case 'taylor-series-geometric-view':
      return lab === 'pieces'
        ? `The rectangle contributes ${r('Rectangle F′(a)h')} and the signed triangle contributes ${r('Signed triangle F″(a)h²/2')}. Their sum is ${r('Rectangle + triangle')}. The curved remainder ${r('Exact curved remainder h³/3')} completes the exact added area, ${r('Exact added area')}.`
        : `After the selected repeated integrations, the value hⁿ/n! is ${r('Integrated value hⁿ/n!')}. The endpoint-height rectangle is ${r('Endpoint-height rectangle')}; their ratio is ${r('Area / rectangle')}. Repeated accumulation produces the factorial ${r('n!')}.`;
    case 'derivatives-and-transforms':
      return lab === 'local'
        ? `This neighbourhood has radius ${r('Neighborhood radius h')}. The local multiplier is ${r('Local multiplier f′(a)')}, with orientation ${r('First-order orientation')}. The largest normalized nonlinear error is ${r('Largest normalized nonlinear error')}; shrinking the neighbourhood tests how well the linear map fits.`
        : `The fixed point is ${r('Fixed point p')} and its local error multiplier is ${r('Local error multiplier T′(p)')}. The stability check is ${r('Linear stability')}. After the selected number of iterations, the distance from that point is ${r('Distance from p')}.`;
    default:
      return '';
  }
}

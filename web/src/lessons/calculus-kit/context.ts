/** Essential reading context stays beside the argument at every stage. */
const contexts: Record<string, Record<string, string>> = {
  'implicit-differentiation': {
    constraint:
      'x and y are coordinates on the circle. F(x,y) names x²+y²−4, so F=0 means stay on that circle. Δx and Δy are coordinate changes. y′ = dy/dx is the tangent slope; F_x and F_y are derivatives in one coordinate while holding the other fixed.',
    rates:
      'The rod has fixed length 3. x(t) is its horizontal reach and y(t) its height at time t. A dot means change per unit time: ẋ = dx/dt and ẏ = dy/dt. A prime in dy/dx instead compares the two coordinate changes.',
  },
  limits: {
    hole: 'x is the input and f(x) its output. lim as x → 1 asks what nearby outputs approach, excluding x=1. The pink point is a separately assigned value f(1). A limit can exist even if that value is missing or different.',
    failure:
      'sgn(x) is −1 for negative x and +1 for positive x. The superscripts 0⁻ and 0⁺ mean approaching zero from the left and right. For the oscillating example, n=0,1,2,… indexes two sequences x_n and z_n that both approach zero.',
  },
  'epsilon-delta': {
    promise:
      'ε (“epsilon”) is the allowed output error around 4. δ (“delta”) is the allowed input distance from 2. Absolute-value bars measure distance. We choose δ after ε so that every input with 0<|x−2|<δ gives |x²−4|<ε.',
    witness:
      'L is a proposed limit at zero. ε is an output tolerance and δ an input radius. A witness is an input inside that radius whose output misses the tolerance. For sgn(x), outputs stay at −1 or +1 however small δ becomes.',
  },
  'l-hopitals-rule': {
    rates:
      'f and g name the numerator and denominator functions. A prime means derivative with respect to x. h is a small nonzero input near zero. The notation o(h) means an error that, after division by h, tends to zero.',
    conditions:
      'A quotient f/g and the ratio of derivatives f′/g′ are different functions. L’Hôpital’s rule connects their limits only under its stated assumptions. x → ∞ means increase x without bound; it is not substitution of a number called infinity.',
  },
  integration: {
    accumulate:
      't is time, v(t) velocity, and Δs displacement. Split time into intervals of width Δt. The index i labels an interval; t_i* is a sample time inside it. Σ means add their rectangle contributions. |v| is speed, which ignores direction.',
    sliver:
      't is the integration variable and T the upper endpoint you move. f(t)=1+t² is a rate; A(T) is the accumulated area from 0 to T. h is an endpoint increase. A′(T) means the area’s instantaneous rate with respect to T.',
  },
  'area-and-slope': {
    average:
      'a and b are the interval endpoints, with a<b. f is the height curve. F is an antiderivative, meaning F′=f. f_avg denotes the average height: signed area divided by interval width b−a.',
    signed:
      'f(x)=x is the height curve and F(x)=x²/2 an antiderivative. Areas above the axis count positively and those below negatively. a and b are the endpoints; dividing signed area by b−a gives an average height, not average absolute height.',
  },
  'higher-order-derivatives': {
    motion:
      's(t) is position at time t. v=s′ is velocity, a=s″ is acceleration, and j=s‴ is jerk, the rate of acceleration change. The extra primes mean differentiate in time again; they do not mean powers.',
    difference:
      'x is the center input and h the equal spacing to either side. f(x+h)−f(x) is one output change; f(x)−f(x−h) is the preceding change. Subtracting these and dividing by h² estimates f″(x), the change in slope.',
  },
  'taylor-series': {
    match:
      'a is the center where derivatives are known, and x is the nearby input to approximate. P_n is a polynomial of degree at most n. f^(k)(a) means the kth derivative, not a power. k! means k×(k−1)×…×1, with 0!=1; Σ adds the terms.',
    radius:
      'S_n(x) adds powers 1+x+…+xⁿ, with n the largest power. Σ is shorthand for that sum. P_n is another name for a polynomial approximation. The remainder is the true function minus its finite approximation; convergence requires that error to approach zero.',
  },
  'taylor-series-geometric-view': {
    pieces:
      'F is the accumulated quantity, while the plotted curve is its rate F′=1+x+x². a is the starting input and h the interval width. F″ is the slope of this rate curve; ΔF=F(a+h)−F(a) is its signed area over that interval.',
    factorial:
      'h is the endpoint measured from zero. I_0=1 starts the sequence; I_n is the result after n successive integrations, each starting at zero. n! means n×(n−1)×…×1. The t inside each integral is a temporary input, not another endpoint.',
  },
  'derivatives-and-transforms': {
    local:
      'a is the center input, h a positive zoom scale, and u a relative offset between −1 and 1. The actual nearby input is a+hu. Subtract f(a) before dividing the output change by h. f′(a) is the predicted local scale factor.',
    fixed:
      'T_r is a map applied repeatedly: each output becomes the next input. r is its parameter, p=1−1/r a fixed point, and e a small input error around p. T′(p) is the local error multiplier, not the fixed-point value itself.',
  },
};
export function calculusContext(lesson: string, lab: string): string {
  return contexts[lesson]?.[lab] ?? '';
}

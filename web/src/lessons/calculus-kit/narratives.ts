import type { Story } from './types';
const s = (title: string, paragraph: string, ...tex: string[]): Story => ({
  title,
  paragraphs: [paragraph],
  equations: tex.map((tex) => ({ tex })),
});
const narratives: Record<string, Record<string, Story[]>> = {
  'implicit-differentiation': {
    constraint: [
      s(
        'Keep the distance fixed',
        'The selected point lies on a circle of radius 2. Its coordinates x and y are linked: changing x forces a compatible change in y. We want the tangent slope on this curve without first choosing one global formula y(x).',
        String.raw`x^2+y^2=4`,
      ),
      s(
        'Compare the old and new positions',
        'Call the coordinate changes Δx and Δy, where Δ means “change in.” Both positions satisfy the circle equation. Expand the new squares and subtract the old equation: the unchanged x²+y² terms cancel.',
        String.raw`(x+\Delta x)^2+(y+\Delta y)^2-(x^2+y^2)=0`,
        String.raw`2x\Delta x+2y\Delta y+(\Delta x)^2+(\Delta y)^2=0`,
      ),
      s(
        'Divide by the horizontal change',
        'For nonzero Δx, divide every term by Δx. The ratio Δy/Δx is the secant slope. On a differentiable branch with finite slope this ratio stays bounded while Δx and Δy shrink, so the remaining quadratic-change terms vanish.',
        String.raw`2x+2y\frac{\Delta y}{\Delta x}+\Delta x+\Delta y\frac{\Delta y}{\Delta x}=0`,
      ),
      s(
        'Take the tangent limit',
        'The limiting ratio is y′=dy/dx. Solving 2x+2y y′=0 gives −x/y only where y≠0. The chain-rule approach differentiates y² as 2y y′ and arrives at the same relation. It is the changing y, not a constant independent of x.',
        String.raw`2x+2y\frac{dy}{dx}=0\quad\Longrightarrow\quad\frac{dy}{dx}=-\frac xy\quad(y\ne0)`,
      ),
      s(
        'Read a failed division geometrically',
        'Use the vertical-tangent preset, where y=0 and x=±2. The curve still has a tangent, but its slope as y versus x is not finite. Instead x can be expressed locally as a function of y; differentiating that description gives dx/dy=−y/x=0.',
        String.raw`\frac{dx}{dy}=-\frac yx\quad(x\ne0)`,
      ),
      s(
        'Generalize to another constraint',
        'For a smooth relation F(x,y)=0, F_x and F_y mean partial derivatives holding the other coordinate fixed. Along a differentiable branch the chain rule gives F_x+F_y y′=0. If F_y≠0 solve for slope; if both partial derivatives vanish, this first-order equation may give no tangent information.',
        String.raw`F_x+F_y y'=0,\qquad y'=-\frac{F_x}{F_y}\quad(F_y\ne0)`,
      ),
    ],
    rates: [
      s(
        'Name the moving coordinates',
        'A rod of length 3 connects a point on the floor to one on the wall. x(t) is the floor distance and y(t) the height at time t. The rod’s fixed length links both coordinates throughout the motion.',
        String.raw`x(t)^2+y(t)^2=9`,
      ),
      s(
        'Differentiate the relationship in time',
        'A dot means time derivative. The chain rule gives d(x²)/dt=2x ẋ and d(y²)/dt=2y ẏ. The fixed number 9 has derivative zero, so these two contributions must cancel.',
        String.raw`2x\dot x+2y\dot y=0`,
      ),
      s(
        'Solve for the vertical speed',
        'Where y≠0, move the horizontal contribution to the other side and divide by 2y. A positive outward floor speed then requires a negative vertical speed when x and y are positive. The minus sign encodes the top moving downward.',
        String.raw`\dot y=-\frac xy\dot x`,
      ),
      s(
        'Check the numbers before trusting the formula',
        'At x=1.8 the height is √(9−1.8²)=2.4. Set the horizontal speed to 2/3. Then the predicted vertical speed is −(1.8/2.4)(2/3)=−0.5. The inputs describe an instantaneous state, not a simulation that guarantees this speed forever.',
        String.raw`\dot y=-\frac{1.8}{2.4}\frac23=-\frac12`,
      ),
      s(
        'Explain the large response near the floor',
        'As y approaches zero, the factor x/y grows. Maintaining the same positive floor speed would require an increasingly large downward speed. This identifies a limitation of that proposed motion; it is not a promise that a physical rod can continue with arbitrarily large speed.',
        String.raw`\left|\dot y\right|=\frac xy\dot x\quad(x,y,\dot x>0)`,
      ),
      s(
        'Connect slope with rate conversion',
        'dy/dx describes the geometry of the allowed positions. dx/dt tells how quickly that geometry is traversed. Their product gives dy/dt: one input change becomes the next function’s input, exactly the chain rule.',
        String.raw`\frac{dy}{dt}=\frac{dy}{dx}\frac{dx}{dt}`,
      ),
    ],
  },
  limits: {
    hole: [
      s(
        'Separate the nearby question from the point value',
        'The formula (x²−1)/(x−1) cannot be evaluated at x=1. A limit asks what its outputs approach for inputs close to 1, excluding 1 itself. The isolated pink point assigns a separate value there.',
        String.raw`f(x)=\frac{x^2-1}{x-1}\quad(x\ne1)`,
      ),
      s(
        'Name a nonzero approach step',
        'Write a nearby input as x=1+h with h≠0. Substitution makes numerator 2h+h² and denominator h. These are ordinary finite quantities before any limit is taken.',
        String.raw`\frac{(1+h)^2-1}{(1+h)-1}=\frac{2h+h^2}{h}`,
      ),
      s(
        'Cancel only where cancellation is legal',
        'For h≠0, division gives 2+h. Equivalently factor x²−1=(x−1)(x+1). This is an exact identity away from the hole; it does not assign a value to the original fraction at the missing point.',
        String.raw`\frac{(x-1)(x+1)}{x-1}=x+1\quad(x\ne1)`,
      ),
      s(
        'Approach from either side',
        'For positive h approaching zero the output 2+h approaches 2; the same happens for negative h. Both directions agree, establishing the two-sided limit. The argument controls every sufficiently small nonzero h, not just the plotted samples.',
        String.raw`\lim_{h\to0}(2+h)=2`,
      ),
      s(
        'Move the isolated value',
        'Change the assigned f(1) with its slider. Neighboring outputs and their limit remain the same because the limit excludes x=1. A changed point value alters continuity but does not alter this nearby behavior.',
        String.raw`\lim_{x\to1}f(x)=2\quad\text{independently of the assigned }f(1)`,
      ),
      s(
        'Add the condition for continuity',
        'Continuity requires the assigned point value to equal the limiting nearby value. Choosing f(1)=2 fills the hole continuously. A limit can exist without a point value; continuity cannot.',
        String.raw`f(1)=\lim_{x\to1}f(x)=2\quad\text{for the continuous extension}`,
      ),
    ],
    failure: [
      s(
        'Try approaching the jump from the left',
        'Choose the sign-function model. sgn(x)=−1 at negative inputs and +1 at positive inputs. The superscript 0⁻ means approach zero using only negative x, so the left limit is −1.',
        String.raw`\lim_{x\to0^-}\operatorname{sgn}(x)=-1`,
      ),
      s(
        'Compare the right approach',
        'Positive inputs give +1 however close they lie to zero. A two-sided limit would have to agree with both side limits. Since −1 and +1 differ, this jump has no two-sided limit; moving a point at zero cannot reconcile them.',
        String.raw`\lim_{x\to0^+}\operatorname{sgn}(x)=1\ne-1`,
      ),
      s(
        'Find failure even on one side',
        'Now choose sin(1/x). As positive x shrinks, the reciprocal angle grows without bound and keeps turning around the circle. Several values near one candidate do not prevent other nearby inputs from reaching opposite sine heights.',
        String.raw`f(x)=\sin(1/x)\quad(x\ne0)`,
      ),
      s(
        'Construct two exact approaching sequences',
        'For n=0,1,2,… choose reciprocal angles π/2+2πn, where sine is +1, and 3π/2+2πn, where it is −1. Invert those angles to obtain positive inputs x_n and z_n. Both sequences approach zero.',
        String.raw`x_n=\frac1{\pi/2+2\pi n},\qquad z_n=\frac1{3\pi/2+2\pi n}`,
      ),
      s(
        'Show why no single target survives',
        'The two sequences reach the same input limit but retain output values +1 and −1. If a right-hand limit existed, every such positive approach would have to yield its same output limit. These exact witnesses contradict that requirement.',
        String.raw`\sin(1/x_n)=1,\qquad\sin(1/z_n)=-1`,
      ),
      s(
        'Use sampling as a clue, not a proof',
        'A finite plot can miss an oscillation or an adverse approach. To prove a limit, control all sufficiently close domain inputs. To disprove one, a pair of incompatible approaches can suffice. The two-sided side-limit criterion assumes both sides have domain points arbitrarily near the center.',
        String.raw`\lim_{x\to a}f(x)=L\iff\lim_{x\to a^-}f(x)=\lim_{x\to a^+}f(x)=L`,
      ),
    ],
  },
  'epsilon-delta': {
    promise: [
      s(
        'Choose what output accuracy you require',
        'We claim x² approaches 4 as x approaches 2. ε is an allowed output error, measured vertically from 4. Someone may request any positive ε; we must respond by choosing a positive input radius δ that works for every allowed nearby input.',
        String.raw`|x^2-4|<\varepsilon`,
      ),
      s(
        'Translate the input interval into a small change',
        'Write x=2+h, so h=x−2 and |h|<δ is the input-radius condition. Exclude h=0 because the limit concerns nearby inputs. Expanding the output difference gives 4h+h² exactly.',
        String.raw`x^2-4=(2+h)^2-4=4h+h^2`,
      ),
      s(
        'Bound every allowed error at once',
        'The triangle inequality gives |4h+h²|≤4|h|+h². If |h|<δ, the error is strictly below 4δ+δ². Unlike a graph sample, this inequality covers the entire open input interval.',
        String.raw`|x^2-4|\le4|h|+h^2<4\delta+\delta^2`,
      ),
      s(
        'Choose a radius you can certify',
        'If δ≤1, then δ²≤δ and 4δ+δ²≤5δ. Choosing δ=min(1,ε/5) therefore makes every interior error strictly below ε. In the displayed tolerance range ε/5 is already below one. Use the certified-radius preset and check the band.',
        String.raw`\delta=\min(1,\varepsilon/5)`,
      ),
      s(
        'Distinguish a sufficient radius from the largest one',
        'A valid δ need not be the largest. Here the largest allowed error is approached near the excluded right boundary. Solving 4δ+δ²=ε gives δ_*=√(4+ε)−2. Equality of the boundary bound is acceptable because interior errors are strictly smaller.',
        String.raw`\delta_*=\sqrt{4+\varepsilon}-2`,
      ),
      s(
        'Read the formal statement in its actual order',
        '∀ means “for every,” ∃ means “there exists,” and ⇒ means “implies.” First an ε is given, then we choose δ. That one δ must work for every noncentral x within its radius. The proof above supplies a formula for the choice, rather than a successful finite search.',
        String.raw`\forall\varepsilon>0\ \exists\delta>0:\quad0<|x-2|<\delta\Rightarrow|x^2-4|<\varepsilon`,
      ),
    ],
    witness: [
      s(
        'Ask whether the jump can fit one output band',
        'For sgn(x), nearby negative inputs always give −1 and nearby positive inputs always give +1. Pick a candidate L and an output tolerance ε below one. Narrowing the input band does not move either output group.',
        String.raw`f(x)=\operatorname{sgn}(x)\quad(x\ne0)`,
      ),
      s(
        'Build a witness against L=0',
        'Whatever positive radius δ is proposed, choose x=δ/2. It is nonzero and strictly inside that radius, but f(x)=1 is distance 1 from the proposed limit zero. This fails every displayed ε, not just one selected radius.',
        String.raw`0<|\delta/2|<\delta,\qquad|f(\delta/2)-0|=1`,
      ),
      s(
        'Build a witness against L=1',
        'Switch the candidate to L=1. Choose x=−δ/2 instead. Its output is −1, distance 2 from the target. The witness tracks your chosen radius, so no positive radius can prevent the failure.',
        String.raw`|f(-\delta/2)-1|=|-1-1|=2`,
      ),
      s(
        'Exclude every other proposed real limit too',
        'Fix ε=1/2. For any real candidate L≥0, choose the negative-side witness, whose output −1 is at least distance 1 away. For L<0 use the positive-side witness instead. Thus no real L can satisfy the limit promise, although the controls illustrate only L=0 and L=1.',
        String.raw`L\ge0:\ x=-\delta/2;\qquad L<0:\ x=\delta/2`,
      ),
      s(
        'Reverse the quantifier pattern correctly',
        'To defeat a candidate limit, exhibit one positive ε for which every positive δ admits a failing x. The challenger picks a radius after seeing ε, but the adverse input may depend on that radius. ∃ means “there exists,” ∀ means “for every.”',
        String.raw`\exists\varepsilon>0\ \forall\delta>0\ \exists x:\quad0<|x|<\delta,\quad|f(x)-L|\ge\varepsilon`,
      ),
      s(
        'Explain what the slider has and has not established',
        'Trying finitely many radii cannot by itself prove failure for every radius. The formula x=±δ/2 does. The picture helps identify the construction; the inequality makes its reach beyond the slider rigorous.',
        String.raw`\forall\delta>0:\quad0<\delta/2<\delta`,
      ),
    ],
  },
  'l-hopitals-rule': {
    rates: [
      s(
        'Identify the indeterminate form',
        'Choose sin(2x)/x. At x=0 both numerator and denominator tend to zero. The expression 0/0 is not a number to evaluate: different pairs of vanishing functions can have different limiting ratios.',
        String.raw`\lim_{x\to0}\frac{\sin(2x)}x`,
      ),
      s(
        'Use the geometric sine limit first',
        'Let u=2x. For nonzero x, sin(2x)/x=2 sin u/u. The small-angle geometric result sin u/u→1 therefore gives limit 2. This shows the desired ratio before using a general shortcut theorem.',
        String.raw`\frac{\sin(2x)}x=2\frac{\sin(2x)}{2x}\longrightarrow2`,
      ),
      s(
        'Explain why derivative ratios can govern a limit',
        'In the finite-zero case, a generalized mean-value theorem relates f(x)/g(x) to f′(c)/g′(c) for some intermediate point c, after extending f and g continuously by zero at the endpoint. As x approaches that endpoint, c does too. This is the theorem behind the local-rate comparison, not cancellation of zero values.',
        String.raw`\frac{f(x)}{g(x)}=\frac{f'(c)}{g'(c)}\quad\text{for an appropriate intermediate }c`,
      ),
      s(
        'State the conditions before applying the shortcut',
        'For the stated one-sided 0/0 version, f and g must tend to zero and be differentiable nearby; g and g′ must be nonzero on that punctured interval. If f′/g′ has a finite or infinite limit, L’Hôpital’s theorem transfers it to f/g. Apply each side separately for a two-sided result.',
        String.raw`\lim_{x\to0}\frac{\sin(2x)}x=\lim_{x\to0}2\cos(2x)=2`,
      ),
      s(
        'Recheck after a first application',
        'Choose (1−cos x)/x². Differentiating numerator and denominator once gives sin x/(2x), still 0/0. A second valid application gives cos x/2→1/2. Each replacement needs its assumptions checked again; the theorem also has an infinity-over-infinity version.',
        String.raw`\frac{1-\cos x}{x^2}\ \leadsto\ \frac{\sin x}{2x}\ \leadsto\ \frac{\cos x}{2}\longrightarrow\frac12`,
      ),
      s(
        'Do not confuse two different derivatives',
        'The ratio f′/g′ is not the derivative of f/g. L’Hôpital’s theorem compares limits under conditions; the quotient rule differentiates the quotient itself. Keeping the question explicit prevents using the wrong operation.',
        String.raw`\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}\ne\frac{f'}{g'}`,
      ),
    ],
    conditions: [
      s(
        'Check what the numerator and denominator approach',
        'At x→0, x/(1+x) has form 0/1, not 0/0 or ∞/∞. Continuity already gives limit zero. There is no reason to replace the functions by their derivatives.',
        String.raw`\lim_{x\to0}\frac{x}{1+x}=0`,
      ),
      s(
        'See the wrong shortcut give a different number',
        'Differentiating the numerator and denominator gives ratio 1/1=1. This does not refute the theorem: its indeterminate-form assumption was never satisfied. A formula used outside its assumptions may answer a different question.',
        String.raw`\lim_{x\to0}\frac{1}{1}=1\ne0`,
      ),
      s(
        'Try a valid original limit with a bad replacement',
        'Choose (x+sin x)/x as x→∞. Separate it into 1+sin x/x. Since |sin x|≤1 and x is positive far out, the deviation from 1 is bounded by 1/x.',
        String.raw`\left|\frac{x+\sin x}{x}-1\right|\le\frac1x`,
      ),
      s(
        'Prove the original limit directly',
        'The bound 1/x tends to zero, forcing the quotient to approach 1. This proof covers every sufficiently large x. It does not require the derivative ratio to settle.',
        String.raw`\frac{x+\sin x}{x}\longrightarrow1`,
      ),
      s(
        'Find which hypothesis the replacement lacks',
        'The derivative ratio is 1+cos x, which keeps oscillating between 0 and 2. The original ∞/∞ form alone is insufficient: the replacement limit required by this theorem does not exist. The theorem is inconclusive, while the bound already solved the problem.',
        String.raw`\frac{f'(x)}{g'(x)}=1+\cos x`,
      ),
      s(
        'Separate failure of a method from failure of a limit',
        'First classify the form, then check differentiability and nonvanishing conditions, then inspect the replacement limit. If that route fails, try algebra or a bound. The existence of the original limit is not logically equivalent to success of L’Hôpital’s shortcut.',
        String.raw`\text{valid hypotheses and derivative-ratio limit}\ \Longrightarrow\ \text{quotient limit}`,
      ),
    ],
  },
  integration: {
    accumulate: [
      s(
        'Turn a velocity into a small displacement',
        'A velocity v(t) measures position change per time. Over a short interval Δt, holding velocity at a sampled value gives displacement approximately v(t*)Δt. Graphically this is a signed rectangle: height times width.',
        String.raw`\Delta s_i\approx v(t_i^*)\Delta t`,
      ),
      s(
        'Add the small contributions',
        'Split [0,T] into n equal intervals of width Δt=T/n. The index i labels each interval and t_i* its chosen sample time. Add the rectangle areas. Left, midpoint, and right sampling can give different finite answers, although some simple profiles have exact special cases.',
        String.raw`S_n=\sum_{i=1}^n v(t_i^*)\Delta t`,
      ),
      s(
        'Refine the approximation into a defined total',
        'For the continuous velocity profiles here, the sums approach one definite integral as the largest interval width approaches zero. The integral is net displacement, not the final position; an initial position is still needed to locate the trajectory.',
        String.raw`\Delta s=\int_0^T v(t)\,dt`,
      ),
      s(
        'Calculate a signed cancellation',
        'Choose v(t)=t−1 and T=2. From 0 to 1 velocity is negative; from 1 to 2 it is positive. Each region is a triangle of area 1/2 with opposite signs, so net displacement is zero despite nonzero motion.',
        String.raw`\int_0^2(t-1)\,dt=0`,
      ),
      s(
        'Use speed when the question is distance',
        'Distance adds both triangles positively, giving 1. Replacing v by |v| converts signed velocity to nonnegative speed. An integral of velocity equals total distance only when the direction does not change and the sign is handled appropriately.',
        String.raw`D=\int_0^T|v(t)|\,dt`,
      ),
      s(
        'Evaluate using an antiderivative',
        'An antiderivative S satisfies S′=v. The fundamental theorem gives accumulated signed change S(T)−S(0). For v=t−1 choose S=t²/2−t, whose derivative checks the choice. Adding any constant to S cancels between the endpoints.',
        String.raw`\int_0^T(t-1)\,dt=\left[\frac{t^2}{2}-t\right]_0^T=\frac{T^2}{2}-T`,
      ),
    ],
    sliver: [
      s(
        'Name a total whose endpoint can move',
        'The plotted rate is f(t)=1+t². A(T) is the signed area accumulated from zero to endpoint T. The integration variable t ranges inside the interval; T is the input controlling how far accumulation proceeds.',
        String.raw`A(T)=\int_0^T(1+t^2)\,dt`,
      ),
      s(
        'Find the entire area function',
        'An antiderivative is t+t³/3, as differentiation verifies. At the lower endpoint it is zero, giving A(T)=T+T³/3. We can now compare exact areas rather than estimating the sliver from a picture.',
        String.raw`A(T)=T+\frac{T^3}{3}`,
      ),
      s(
        'Compute the added sliver exactly',
        'Increase T by h. Expand A(T+h)−A(T), then collect the powers of h. The first term is the endpoint height f(T) times h; the other terms account for the curved top rather than pretending it is a constant-height rectangle.',
        String.raw`A(T+h)-A(T)=(1+T^2)h+Th^2+\frac{h^3}{3}`,
      ),
      s(
        'Divide before discarding small pieces',
        'For nonzero h divide the whole sliver by its width. The result is its average height. The correction terms are Th and h²/3, which approach zero as h shrinks while T stays fixed.',
        String.raw`\frac{A(T+h)-A(T)}h=1+T^2+Th+\frac{h^2}{3}`,
      ),
      s(
        'Recognize the local theorem',
        'The limiting average height is the original endpoint rate f(T)=1+T². More generally, if f is continuous at the endpoint, nearby heights squeeze the sliver’s average toward f(T), so A′(T)=f(T). Integrability alone does not promise this equality at every point.',
        String.raw`A'(T)=f(T)=1+T^2`,
      ),
      s(
        'Reverse differentiation without fixing an initial value',
        'Knowing a rate determines changes, but any antiderivative can differ by a constant. The definite integral subtracts endpoint values and removes that ambiguity. This explains why an area from a fixed starting point is one particular accumulation function.',
        String.raw`\int_a^b f(t)\,dt=F(b)-F(a)\quad(F'=f)`,
      ),
      s(
        'Derive integration by parts from the product rule',
        'One useful evaluation tool follows by integrating (uv)′=u′v+uv′ over an interval. The left side becomes the endpoint product difference. Move one integral to the other side. This is integration by parts; it changes which factor is differentiated, and retains the endpoint term.',
        String.raw`\int_a^b u\,v'\,dt=[uv]_a^b-\int_a^b u'v\,dt`,
      ),
    ],
  },
  'area-and-slope': {
    average: [
      s(
        'Ask what constant height preserves the area',
        'The upper curve is f(x)=x² over endpoints a<b. Replace the shaded region by a rectangle of the same width b−a and the same area. Its required height is the function’s uniform average over the interval.',
        String.raw`f_{\rm avg}(b-a)=\int_a^b f(x)\,dx`,
      ),
      s(
        'Solve for the average height',
        'Divide by the positive width. This is an average over every input in the interval, not just over the two endpoint heights. For a=0,b=1, area is 1/3 and width 1, so the mean height is 1/3.',
        String.raw`f_{\rm avg}=\frac1{b-a}\int_a^b f(x)\,dx`,
      ),
      s(
        'Identify the lower curve as an antiderivative',
        'The lower graph is F(x)=x³/3, with F′=f. The fundamental theorem turns the upper graph’s area into the lower graph’s endpoint difference F(b)−F(a). The heights on the two graphs are different quantities.',
        String.raw`\int_a^b f(x)\,dx=F(b)-F(a)`,
      ),
      s(
        'Read the same number as a slope',
        'The secant of the lower graph joins (a,F(a)) and (b,F(b)). Its rise divided by run is exactly the upper graph’s mean height. This is the area-and-slope connection, rather than two unrelated numerical coincidences.',
        String.raw`f_{\rm avg}=\frac{F(b)-F(a)}{b-a}`,
      ),
      s(
        'Check the polynomial arithmetic',
        'For F=x³/3, factor b³−a³=(b−a)(b²+ab+a²) and cancel the nonzero width. At 0 and 1 the result is 1/3; the average endpoint height would be (0+1)/2=1/2, showing why endpoint averaging fails for this curved function.',
        String.raw`f_{\rm avg}=\frac{a^2+ab+b^2}{3}\quad(f=x^2)`,
      ),
      s(
        'Shrink the interval to recover a local value',
        'As b approaches a, continuity forces the upper curve’s average toward f(a). The lower secant simultaneously tends to F′(a). Their equality in the limit is the fundamental theorem’s local connection.',
        String.raw`\lim_{b\to a}\frac1{b-a}\int_a^b f(x)\,dx=f(a)=F'(a)`,
      ),
    ],
    signed: [
      s(
        'Let a height curve cross the axis',
        'Here f(x)=x. Negative heights below the axis contribute negative signed area, while positive heights contribute positive area. An average of signed values should retain those signs.',
        String.raw`f(x)=x`,
      ),
      s(
        'Pair equal and opposite contributions',
        'Use an interval centered at zero with width 2, so a=−1,b=1. The two triangles have equal area 1/2 but opposite signs. Net signed area is zero even though the graph is not identically zero.',
        String.raw`\int_{-1}^{1}x\,dx=0`,
      ),
      s(
        'Compute a different quantity with absolute value',
        'For total geometric area, replace x by |x| before integrating. Both triangles now add, yielding one. Dividing this by width 2 would give average absolute height 1/2, a different question from the signed mean.',
        String.raw`\int_{-1}^{1}|x|\,dx=1`,
      ),
      s(
        'Verify cancellation using an antiderivative',
        'F=x²/2 has derivative x. At ±1 it has equal endpoint values 1/2, so F(1)−F(−1)=0. The secant of F is horizontal although neither endpoint is zero.',
        String.raw`F(1)-F(-1)=\frac12-\frac12=0`,
      ),
      s(
        'Move the center and derive the new mean',
        'Let the interval center be c and width w>0, with endpoints a=c−w/2 and b=c+w/2. Its signed mean is (b²−a²)/(2(b−a))=(a+b)/2=c. A linear function is a special case where averaging endpoints works exactly.',
        String.raw`f_{\rm avg}=\frac{b^2-a^2}{2(b-a)}=\frac{a+b}{2}=c`,
      ),
      s(
        'State which average the answer describes',
        'The height of the equal-signed-area rectangle records mean f, not mean |f|. When positive and negative parts coexist, one may cancel while the other stays positive. Explain the sign convention before interpreting an area readout.',
        String.raw`\frac1{b-a}\int_a^b f\ \ne\ \frac1{b-a}\int_a^b|f|\quad\text{in general}`,
      ),
    ],
  },
  'higher-order-derivatives': {
    motion: [
      s(
        'Keep position separate from motion',
        's(t)=t³−3t²+2t specifies position at time t. Its value can be negative or positive independently of whether the object is moving right or left. Direction of motion comes from the slope, the first time derivative.',
        String.raw`s(t)=t^3-3t^2+2t`,
      ),
      s(
        'Differentiate position to get velocity',
        'Apply the power rule to each term. Velocity is v=s′=3t²−6t+2. A positive v means position is increasing; a negative v means it is decreasing. Its magnitude |v| is speed.',
        String.raw`v(t)=s'(t)=3t^2-6t+2`,
      ),
      s(
        'Differentiate velocity to get acceleration',
        'Acceleration a=v′=6t−6 measures how the signed velocity changes, not the sign of position. If velocity is negative and acceleration positive, velocity moves toward zero and speed decreases at that instant.',
        String.raw`a(t)=v'(t)=s''(t)=6t-6`,
      ),
      s(
        'Differentiate acceleration to get jerk',
        'Jerk j=a′=6 measures acceleration’s rate of change. Each prime adds another differentiation in time, and changes the physical units: position, position/time, position/time², position/time³. The rows use separate vertical scales.',
        String.raw`j(t)=a'(t)=s'''(t)=6`,
      ),
      s(
        'Check one time across every row',
        'At t=1.5, position is −0.375, velocity −0.25, acceleration 3, and jerk 6. The object is on the negative side, moving further negative, but its speed is presently decreasing. Four numbers answer four different questions.',
        String.raw`v(1.5)=-0.25,\qquad a(1.5)=3`,
      ),
      s(
        'Distinguish a second derivative from a square',
        'd²s/dt² means take the time derivative twice. (ds/dt)² means square the velocity, which has different units and does not measure acceleration. At v=0 inspect neighboring motion rather than dividing by v to infer speed behavior.',
        String.raw`\frac{d^2s}{dt^2}\ne\left(\frac{ds}{dt}\right)^2`,
      ),
    ],
    difference: [
      s(
        'Compare two adjacent output changes',
        'The curve is cosine. Take equally spaced inputs x−h,x,x+h. The first output change is f(x)−f(x−h); the next is f(x+h)−f(x). Their difference asks how much the changes themselves have changed.',
        String.raw`[f(x+h)-f(x)]-[f(x)-f(x-h)]`,
      ),
      s(
        'Collect the middle terms',
        'Subtracting produces f(x+h)−2f(x)+f(x−h). The middle value appears twice with a minus sign because it belongs to both adjacent differences. A linear function would give zero: equal input steps would produce equal output changes.',
        String.raw`\Delta^2f=f(x+h)-2f(x)+f(x-h)`,
      ),
      s(
        'Account for two input scales',
        'Each first output change is roughly slope times h. The slope changes over another input distance h, so the difference of those changes scales like h². Divide by h twice, once for each rate, before taking the limit.',
        String.raw`f''(x)=\lim_{h\to0}\frac{f(x+h)-2f(x)+f(x-h)}{h^2}`,
      ),
      s(
        'Derive the cosine expression exactly',
        'The angle-addition identity gives cos(x+h)+cos(x−h)=2cos x cos h. Also cos h−1=−2sin²(h/2). Substitution makes the centered quotient −cos x times [sin(h/2)/(h/2)]², whose bracket approaches one.',
        String.raw`\frac{\cos(x+h)-2\cos x+\cos(x-h)}{h^2}=-\cos x\left(\frac{\sin(h/2)}{h/2}\right)^2`,
      ),
      s(
        'Read the limit and the remaining finite error',
        'Thus the cosine quotient approaches −cos x, agreeing with differentiating cosine twice. For finite h it still contains the squared sine-ratio factor. A tiny unscaled numerator does not mean the normalized curvature is zero.',
        String.raw`f''(x)=-\cos x\quad(f=\cos)`,
      ),
      s(
        'Check a case where the finite quotient is exact',
        'For f=x² expand the three squares: x²+2xh+h²−2x²+x²−2xh+h² leaves 2h². Dividing by any nonzero h² gives exactly 2. This special exactness is not true for every smooth function.',
        String.raw`\frac{(x+h)^2-2x^2+(x-h)^2}{h^2}=2`,
      ),
    ],
  },
  'taylor-series': {
    match: [
      s(
        'Choose the center and a local question',
        'a is the expansion center, x the nearby input, and P_n an approximating polynomial. Start with the constant value f(a). It matches the function at a but says nothing yet about how it changes away from a.',
        String.raw`P_0(x)=f(a)`,
      ),
      s(
        'Match the first derivative',
        'Use powers of x−a so they vanish at the center. Adding f′(a)(x−a) matches the tangent slope as well as the value. Higher powers can be added later without disturbing this first match.',
        String.raw`P_1(x)=f(a)+f'(a)(x-a)`,
      ),
      s(
        'Derive the coefficient of the quadratic term',
        'Write the next term as c₂(x−a)². Differentiating twice gives 2c₂ at a. To match f″(a), choose c₂=f″(a)/2. The denominator compensates for repeated differentiation rather than being an arbitrary fitting constant.',
        String.raw`P_2(x)=f(a)+f'(a)(x-a)+\frac{f''(a)}{2}(x-a)^2`,
      ),
      s(
        'Generalize the factorial compensation',
        'Differentiating (x−a)^k exactly k times gives k!, the product k(k−1)…1, with 0!=1. The kth coefficient must therefore be f^(k)(a)/k!. The superscript in parentheses denotes derivative order, not a power of f.',
        String.raw`P_n(x)=\sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x-a)^k`,
      ),
      s(
        'Build the concrete cosine polynomial',
        'Set a=0. Cosine’s value and successive derivatives there are 1,0,−1,0,1. Through degree four the polynomial is 1−x²/2+x⁴/24. Odd coefficients vanish at this center, so increasing degree from two to three does not change this approximation.',
        String.raw`P_4(x)=1-\frac{x^2}{2!}+\frac{x^4}{4!}`,
      ),
      s(
        'Keep the approximation error in the claim',
        'For cosine every derivative has magnitude at most one. The Lagrange remainder theorem bounds the degree-n error by |x−a|^(n+1)/(n+1)!. This bound is an additional theorem about the remainder, not a consequence of matching at a alone. An infinite Taylor representation needs the error to tend to zero.',
        String.raw`|\cos x-P_n(x)|\le\frac{|x-a|^{n+1}}{(n+1)!}`,
      ),
    ],
    radius: [
      s(
        'Distinguish a finite sum from an infinite one',
        'S_n=1+x+…+xⁿ is always a polynomial for finite n. The expression 1/(1−x) is a separate function, undefined at x=1. We will calculate their exact difference before claiming that infinitely many terms recover the function.',
        String.raw`S_n(x)=\sum_{k=0}^n x^k`,
      ),
      s(
        'Use cancellation to calculate the finite error',
        'Multiply by x and subtract: every intermediate power cancels, leaving (1−x)S_n=1−x^(n+1). For x≠1, solve for S_n and subtract it from 1/(1−x). The error is explicit.',
        String.raw`(1-x)S_n=1-x^{n+1}`,
        String.raw`\frac1{1-x}-S_n(x)=\frac{x^{n+1}}{1-x}\quad(x\ne1)`,
      ),
      s(
        'Find where the error tends to zero',
        'If |x|<1, repeated multiplication makes x^(n+1) approach zero while the nonzero denominator stays fixed. Therefore the remainder vanishes and the infinite geometric series equals the function on this interval.',
        String.raw`\sum_{k=0}^\infty x^k=\frac1{1-x}\quad(|x|<1)`,
      ),
      s(
        'Test the boundary x=−1',
        'At −1 the partial sums alternate 1,0,1,0,… . They do not approach the perfectly finite function value 1/2. A function existing at an input does not guarantee its Taylor series represents it there.',
        String.raw`S_{2m}(-1)=1,\qquad S_{2m+1}(-1)=0`,
      ),
      s(
        'Test the other boundary and the exterior',
        'At x=1, the finite sum is n+1 and grows without bound. For |x|>1, terms xⁿ do not approach zero, a necessary condition for a series to converge. More terms cannot repair a series outside this convergence interval.',
        String.raw`S_n(1)=n+1,\qquad |x|>1\Rightarrow x^n\not\to0`,
      ),
      s(
        'Separate derivative matching from convergence',
        'These polynomials match progressively more local derivatives of 1/(1−x) at zero. The exact remainder determines where their limit equals that function. Local derivative information, convergence of a series, and equality to the original function are distinct claims.',
        String.raw`f(x)-P_n(x)\longrightarrow0\quad\text{is the required approximation claim}`,
      ),
    ],
  },
  'taylor-series-geometric-view': {
    pieces: [
      s(
        'Identify which function the graph shows',
        'The plotted curve is the rate F′(x)=1+x+x², not the accumulated function F. Its area from a to a+h gives the change in F. A derivative’s derivative F″ is the slope of this displayed rate curve.',
        String.raw`F(a+h)-F(a)=\int_a^{a+h}F'(x)\,dx`,
      ),
      s(
        'Count the starting-height rectangle',
        'Replace the rate over the short interval by its starting height F′(a)=1+a+a². Height times width gives rectangle contribution F′(a)h. This is the first-order change in F, not F(a) itself.',
        String.raw`\Delta F_{\rm rectangle}=(1+a+a^2)h`,
      ),
      s(
        'Use the rate’s slope to add a triangle',
        'The slope of F′ at a is F″(a)=1+2a. Across width h its tangent height changes by (1+2a)h. The signed triangle between that tangent and the starting-height line has area half base times signed height.',
        String.raw`\Delta F_{\rm triangle}=\frac12(1+2a)h^2`,
      ),
      s(
        'Calculate the curved remainder',
        'Put u=x−a. Expanding the displayed rate gives F′(a+u)=(1+a+a²)+(1+2a)u+u². The first two pieces produced the rectangle and triangle. The remaining area is ∫₀ʰu²du=h³/3, exactly for this polynomial rate.',
        String.raw`\Delta F=(1+a+a^2)h+\frac{1+2a}{2}h^2+\frac{h^3}{3}`,
      ),
      s(
        'Recognize the Taylor coefficients',
        'For this example F‴=2. Its cubic Taylor contribution is F‴(a)h³/3!=2h³/6=h³/3. The factors 1/2 and 1/3 arose from integrating a line and a square. They connect geometric accumulated pieces with the algebraic derivative-matching formula.',
        String.raw`F(a+h)=F(a)+F'(a)h+\frac{F''(a)}{2!}h^2+\frac{F'''(a)}{3!}h^3`,
      ),
      s(
        'Explain which pieces can be neglected at which scale',
        'For small positive h, the rectangle scales like h, triangle like h², and curved remainder like h³. The notation O(h^k) means bounded by a constant times that power for sufficiently small h. Finite corrections still exist; their relative size determines the approximation.',
        String.raw`\Delta F=F'(a)h+\frac{F''(a)}2h^2+O(h^3)`,
      ),
    ],
    factorial: [
      s(
        'Start with a constant rate',
        'Call the starting function I₀(t)=1. Integrating it from zero to endpoint h gives I₁(h)=h. The subscript counts how many integrations have been applied, not a power of I.',
        String.raw`I_0(h)=1,\qquad I_1(h)=\int_0^h1\,dt=h`,
      ),
      s(
        'Integrate the accumulated result again',
        'Now use I₁(t)=t as the next rate. The area under it from 0 to h is a triangle with base h and height h, giving I₂=h²/2. Each integration starts at zero, fixing the additive constant.',
        String.raw`I_2(h)=\int_0^h t\,dt=\frac{h^2}{2}`,
      ),
      s(
        'Watch the next denominator appear',
        'Integrating t²/2 gives h³/(2×3)=h³/6. The previous factor 2 remains, and this integration introduces the next factor 3. This is multiplication of successive denominators, not division by the order only.',
        String.raw`I_3(h)=\int_0^h\frac{t^2}{2}\,dt=\frac{h^3}{6}`,
      ),
      s(
        'Prove the recurrence for any positive order',
        'Suppose I_(n−1)(t)=t^(n−1)/(n−1)!. Integrating adds a factor 1/n, giving hⁿ/[n(n−1)!]=hⁿ/n!. Here n! means n×(n−1)×…×1. This induction explains the full factorial pattern.',
        String.raw`I_n(h)=\int_0^h\frac{t^{n-1}}{(n-1)!}\,dt=\frac{h^n}{n!}`,
      ),
      s(
        'Compare with the endpoint rectangle',
        'The rate integrated to produce I_n is I_(n−1)(t). A rectangle using its endpoint height has area h×h^(n−1)/(n−1)!, which is n times the true area. This ratio holds for these particular power curves, not for an arbitrary integrand.',
        String.raw`hI_{n-1}(h)=nI_n(h)`,
      ),
      s(
        'Connect back to local derivative information',
        'Repeated differentiation multiplies a degree-n power by n!, while repeated integration divides by that same product. A Taylor term f^(n)(a)hⁿ/n! uses the coefficient that returns f^(n)(a) after n differentiations. The two pictures explain the same compensation.',
        String.raw`\left.\frac{d^n}{dh^n}\left(\frac{f^{(n)}(a)}{n!}h^n\right)\right|_{h=0}=f^{(n)}(a)`,
      ),
    ],
  },
  'derivatives-and-transforms': {
    local: [
      s(
        'Describe an input near a fixed center',
        'Use f(x)=x² and fix a center a. A nearby input is a+hu, where h>0 sets the neighborhood size and u lies between −1 and 1. u is an offset label, not another absolute input coordinate.',
        String.raw`x=a+hu`,
      ),
      s(
        'Subtract the center output before zooming',
        'Compare f(a+hu) with f(a), rather than magnifying their entire absolute heights. For the square, expansion gives output difference 2ahu+h²u². Both terms represent genuine finite changes.',
        String.raw`f(a+hu)-f(a)=2ahu+h^2u^2`,
      ),
      s(
        'Divide both coordinate changes by the same scale',
        'Divide the output difference by h while u already measures the input offset in units of h. The normalized response is 2au+hu². This keeps the leading behavior visible instead of letting the whole picture shrink to a point.',
        String.raw`\frac{f(a+hu)-f(a)}h=2au+hu^2`,
      ),
      s(
        'Control the nonlinear remainder over the whole window',
        'For |u|≤1, the remaining term satisfies |hu²|≤h. As h→0 it vanishes throughout the displayed window, leaving the linear map u↦2au. Its coefficient 2a is the derivative at the center.',
        String.raw`|hu^2|\le h\quad(|u|\le1),\qquad f'(a)=2a`,
      ),
      s(
        'Interpret reversal and collapse',
        'For negative a, the local coefficient 2a is negative and reverses input ordering. At a=0 it is zero, so the normalized response collapses to zero in the limit even though finite neighborhoods still have a quadratic image. Zero derivative does not mean the function is constant nearby.',
        String.raw`a=0:\quad\frac{f(hu)-f(0)}h=hu^2\longrightarrow0`,
      ),
      s(
        'Compose two local transformations',
        'If g first sends a small input change to approximately g′(a) times that change, and f then multiplies by f′ at the intermediate value g(a), the combined local multiplier is their product. Evaluating the outer derivative at the intermediate point is essential.',
        String.raw`(f\circ g)'(a)=f'(g(a))g'(a)`,
      ),
    ],
    fixed: [
      s(
        'Separate the map from repeated motion',
        'The logistic map T_r(x)=rx(1−x) takes one value to the next. Repeated iteration reuses its output as its next input. A fixed point p returns itself under one application, but this alone does not say nearby starting points approach it.',
        String.raw`x_{n+1}=T_r(x_n),\qquad T_r(p)=p`,
      ),
      s(
        'Find the candidate fixed points',
        'Solve rp(1−p)=p by bringing all terms to one side and factoring p. One solution is zero. When r≠0 the other is p=1−1/r. The displayed r range keeps this nonzero fixed point in the relevant interval.',
        String.raw`p\,[r-1-rp]=0\quad\Longrightarrow\quad p=0\ \text{or}\ p=1-\frac1r`,
      ),
      s(
        'Calculate an exact error update',
        'Let e be an input error around p, so the perturbed point is p+e. Expand T_r(p+e) and subtract p=T_r(p). The new error is (2−r)e−re². This explicit remainder avoids treating the linear prediction as exact.',
        String.raw`T_r(p+e)-p=(2-r)e-re^2`,
      ),
      s(
        'Read the derivative as the leading multiplier',
        'For small e, the e² term is smaller than the linear term unless its coefficient vanishes. The derivative at this fixed point is T_r′(p)=2−r. A negative multiplier makes successive errors alternate sides of p; magnitude controls local shrinkage or growth.',
        String.raw`T_r'(p)=r(1-2p)=2-r`,
      ),
      s(
        'State the local stability conditions',
        'A multiplier of magnitude below one attracts sufficiently nearby inputs; above one it repels them. For this nonzero logistic fixed point, |2−r|<1 gives 1<r<3. At magnitude exactly one the first-order criterion alone is inconclusive and higher-order terms matter.',
        String.raw`|T_r'(p)|<1\Rightarrow\text{local attraction},\qquad|T_r'(p)|>1\Rightarrow\text{local repulsion}`,
      ),
      s(
        'Distinguish an exact orbit from a robust one',
        'Use the exactly-fixed preset, then a nearby starting point. Even a repelling fixed point can hold an exactly equal input forever because e=0 stays zero. A finite numerical orbit or a local attraction claim does not prove convergence from every possible starting input.',
        String.raw`e=0\quad\Longrightarrow\quad T_r(p+e)-p=0`,
      ),
    ],
  },
};
export function reviewedStories(lesson: string, lab: string): Story[] {
  const result = narratives[lesson]?.[lab];
  if (!result) throw new Error(`Missing authored explanation for ${lesson}/${lab}`);
  return result;
}

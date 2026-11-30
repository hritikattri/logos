import type { StudyChapter, StudyControl } from '../../components/research/types';
import { scenes } from './scenes';
import * as m from './models';
const slider = (
  key: string,
  label: string,
  min: number,
  max: number,
  initial: number,
  step?: number,
): StudyControl => ({ key, label, min, max, initial, step });
const menu = (
  key: string,
  label: string,
  labels: string[],
  values: number[],
  initial = values[0],
): StudyControl => ({
  key,
  label,
  min: Math.min(...values),
  max: Math.max(...values),
  initial,
  options: labels.map((label, i) => ({ label, value: values[i] })),
});
export const number = (v: number) =>
  Math.abs(v) < 1e-10
    ? '0'
    : Math.abs(v) < 1e-4
      ? v.toExponential(2)
      : Number(v.toFixed(4)).toString();
const readings = (items: Record<string, string | number>) =>
  Object.entries(items).map(([label, value]) => ({
    label,
    value: typeof value === 'number' ? number(value) : value,
  }));
const step = (title: string, body: string, tex: string, note?: string) => ({
  title,
  body,
  tex,
  note,
});
const challenge = (prompt: string, choices: string[], correct: number, explanation: string) => ({
  prompt,
  choices,
  correct,
  explanation,
});
export const chapters: StudyChapter[] = [
  {
    id: 'energy',
    act: 'I · The problem',
    title: 'One relation, two branches',
    question: 'What happens to the energy formula when speed matters?',
    seconds: 0,
    introduction:
      'Start with a familiar idea: motion costs energy. The usual kinetic-energy formula is a close-up of a larger curve. Move outward, then look beneath zero: the squared relativistic relation admits a second branch. That mathematical branch is the puzzle we will carry through this exploration.',
    scene: scenes.energy,
    controls: [slider('p', 'Momentum p / mc', 0, 4, 0.6)],
    presets: [
      { label: 'Everyday-speed approximation', values: { p: 0.1 } },
      { label: 'Momentum comparable to mc', values: { p: 1 } },
      { label: 'Deep into the relativistic regime', values: { p: 3 } },
    ],
    measurements: (v) => {
      const e = m.energy(v.p);
      return readings({
        'Total energy / mc²': e.total,
        'Exact kinetic energy / mc²': e.kinetic,
        'Classical kinetic energy / mc²': e.classical,
        'Speed / c': e.speed,
      });
    },
    legend:
      'Teal and pink: algebraic energy branches. Gold: rest energy plus the classical kinetic approximation. All energies use mc² as the unit.',
    steps: [
      step(
        'Keep rest energy and motion separate.',
        'Even at rest a massive particle has energy mc². Total energy and kinetic energy are different quantities. Subtract the rest energy before comparing the relativistic prediction with p²/2m.',
        String.raw`E^2=p^2c^2+m^2c^4,\qquad K=E-mc^2`,
      ),
      step(
        'The everyday formula is still useful.',
        'When p is small relative to mc, the square-root curve is nearly a parabola above its rest value. Rationalizing the difference gives a stable way to calculate K; expanding it exposes the classical term.',
        String.raw`\frac{K}{mc^2}=\frac{q^2}{\sqrt{1+q^2}+1}\approx\frac{q^2}{2},\quad q=\frac p{mc}`,
        'The video’s gold and mercury examples motivate relativistic atomic physics. This free-particle plot does not calculate a metal’s colour or melting point; those require bound-electron and many-body physics.',
      ),
      step(
        'Do not interpret a root too early.',
        'Taking the square root gives two signs. A mathematical solution becomes a physical prediction only after we specify what the equation describes and how its solutions are interpreted. Observed positrons have positive energy and positive mass.',
        String.raw`E=\pm\sqrt{p^2c^2+m^2c^4}`,
      ),
    ],
    insight: 'A familiar law can survive as an approximation inside a more complete one.',
    limits:
      'A one-dimensional free-particle energy plot, not a derivation of special relativity. The negative branch is an algebraic feature, not a claim that a detector observes negative-energy positrons.',
    challenge: challenge(
      'At p = 0, which number is the positive-branch kinetic energy?',
      ['mc²', '0', '−mc²'],
      1,
      'Total energy is mc²; subtracting the rest energy leaves zero kinetic energy.',
    ),
  },
  {
    id: 'waves',
    act: 'I · The problem',
    title: 'Let a wave carry the numbers',
    question: 'How does an energy equation become a wave equation?',
    seconds: 207,
    introduction:
      'Before changing an equation, learn the language it is written in. A quantum amplitude is a complex number that can turn like a clock hand. Its phase changes across space and time. Derivatives read those rates of turning; operators turn that observation into a useful rule.',
    scene: scenes.waves,
    controls: [
      slider('k', 'Spatial frequency k', 0.4, 3, 1.3),
      slider('mass', 'Mass m (ℏ = 1)', 0.5, 3, 1),
      slider('time', 'Time t', 0, 8, 0),
    ],
    presets: [
      { label: 'Shorter wavelength', values: { k: 2.5 } },
      { label: 'Twice the mass', values: { mass: 2 } },
    ],
    measurements: (v) =>
      readings({
        'Momentum ℏk': v.k,
        'Angular frequency ω': (v.k * v.k) / (2 * v.mass),
        'Energy ℏω': (v.k * v.k) / (2 * v.mass),
        'Plane-wave |ψ|²': 1,
      }),
    legend:
      'Teal and gold are real and imaginary components of the same complex amplitude. The ribbon is phase, not the physical trajectory of an electron. ℏ = 1 in this model.',
    steps: [
      step(
        'Differentiate the turning.',
        'A plane wave repeats over space and rotates in time. Differentiating its exponential pulls down ik or −iω. Multiplying by the right constants then returns momentum or energy times the original wave.',
        String.raw`\psi=e^{i(kx-\omega t)},\quad \hat p=-i\hbar\partial_x,\quad\hat E=i\hbar\partial_t`,
      ),
      step(
        'Replace numbers with operations.',
        'For a free, slow particle, kinetic energy is p²/2m. Here we omit the constant rest-energy offset from the energy operator. Apply both sides to ψ. Two spatial derivatives produce the squared momentum term; one time derivative produces the energy term. Adding a potential V extends this nonrelativistic model.',
        String.raw`i\hbar\frac{\partial\psi}{\partial t}=\left(-\frac{\hbar^2}{2m}\frac{\partial^2}{\partial x^2}+V\right)\psi`,
      ),
      step(
        'Amplitude is not probability.',
        'A complex amplitude can have a negative real part without giving a negative probability. Probability density uses the squared magnitude. Our ideal plane wave has constant magnitude and extends forever, so it cannot be normalized on the whole line. A localized packet is coming shortly.',
        String.raw`\rho=|\psi|^2=\psi^*\psi\ge0`,
      ),
    ],
    insight:
      'An operator is something you do to a function; an eigenvalue is the number it returns when the shape survives.',
    limits:
      'A free, nonrelativistic plane wave with V = 0. Position probabilities for a real experiment need a normalized wave packet and a measurement rule. A time slider scrubs the phase; it is not an electron-position control.',
    challenge: challenge(
      'With the mass held fixed, doubling k does what to this free-wave energy?',
      ['Doubles it', 'Leaves it unchanged', 'Multiplies it by four'],
      2,
      'E = ℏ²k²/(2m): the spatial frequency enters twice.',
    ),
  },
  {
    id: 'initial-data',
    act: 'I · The problem',
    title: 'How much does “now” need to contain?',
    question: 'Why did a second time derivative bother Dirac?',
    seconds: 661,
    introduction:
      'Try giving two oscillators the same starting position but different starting velocities. Their futures separate. A second-order equation needs more initial information. The relativistic Klein–Gordon equation brought this issue into the interpretation of a wave function.',
    scene: scenes['initial-data'],
    controls: [
      slider('velocity', 'Second oscillator’s initial velocity', -2, 2, 1),
      slider('mix', 'Negative-frequency amplitude b', 0, 1.8, 0.5),
      slider('time', 'Inspect the mixed mode at t', 0, 6, 0),
    ],
    measurements: (v) => {
      const k = m.kgMode(v.mix, v.time);
      return readings({
        'Both initial positions': 1,
        'Second initial velocity': v.velocity,
        'Mixed-mode |ψ(t)|²': k.modulus,
        'Conserved signed density (scaled)': k.density,
      });
    },
    legend:
      'Top: two solutions of y″ = −y, both starting at y = 1. Bottom: a positive/negative-frequency Klein–Gordon mixture at one location, in rest units.',
    steps: [
      step(
        'A state should tell you what comes next.',
        'For y″ = −y, setting y(0) = 1 leaves an entire family of futures, indexed by y′(0). In Schrödinger evolution, specifying the complete wave function supplies the initial state. This comparison explains the attraction of a first-order time equation; second-order equations are not inherently invalid.',
        String.raw`y(t)=\cos t+v_0\sin t,\quad y(0)=1,\quad y'(0)=v_0`,
      ),
      step(
        'Use the relativistic relation.',
        'Substitute the energy and momentum operators into E² = p²c² + m²c⁴. Squaring the energy operator means differentiating twice in time. This gives the Klein–Gordon equation, which remains an important relativistic field equation.',
        String.raw`\left(\frac1{c^2}\partial_t^2-\nabla^2+\frac{m^2c^2}{\hbar^2}\right)\psi=0`,
      ),
      step(
        'The troublesome sign belongs to the interpretation.',
        'For ψ = e^(−it) + b e^(it), the conserved Klein–Gordon expression below is proportional to 1 − b². It can be negative, so it cannot be an ordinary probability density. In field theory this signed quantity is interpreted as charge density. The equation itself is not thrown away.',
        String.raw`\rho_{\rm KG}\propto i(\psi^*\dot\psi-\dot\psi^*\psi),\quad \rho_{\rm KG}\propto1-b^2`,
        'The lower display illustrates the sign issue at one spatial point. It is not a normalizable state of the whole universe.',
      ),
    ],
    insight:
      'A successful equation also needs a consistent account of what its mathematical quantities mean.',
    limits:
      'The oscillator is an analogy for initial data, not a quantum electron. The Klein–Gordon mode uses m = c = ℏ = 1 and an overall positive scaling of its charge density.',
    challenge: challenge(
      'Two second-order solutions share y(0). Must they have the same future?',
      [
        'No; their initial derivatives may differ',
        'Yes, position always fixes the future',
        'Only if one starts below zero',
      ],
      0,
      'The second initial datum matters. The velocity slider makes this visible without any quantum machinery.',
    ),
  },
  {
    id: 'linearize',
    act: 'II · A different kind of number',
    title: 'Ask for a square root with structure',
    question: 'Can ordinary coefficients make a first-order relativistic equation?',
    seconds: 661,
    introduction:
      'Dirac’s demand is surprisingly concrete: build an expression linear in momentum whose square gives the relativistic relation. Begin in one spatial dimension. You can satisfy the squared terms with ordinary numbers, but an unwanted cross term refuses to disappear.',
    scene: scenes.linearize,
    controls: [
      menu('a', 'Coefficient α', ['+1', '−1'], [1, -1]),
      menu('b', 'Coefficient β', ['+1', '−1'], [1, -1]),
      slider('p', 'Probe momentum p', -3, 3, 1),
    ],
    measurements: (v) => {
      const s = m.scalarSquare(v.a, v.b, v.p);
      return readings({
        '(αp + β)²': s.squared,
        'Required p² + 1': s.target,
        'Unwanted cross term': s.cross,
        'αβ + βα': 2 * v.a * v.b,
      });
    },
    legend:
      'Teal: p² + 1. Gold: (αp + β)². Change the signs, then move the probe away from p = 0. A single matching point does not establish an identity.',
    steps: [
      step(
        'Specify the destination before choosing coefficients.',
        'In rest units, try H = αp + β. We need H² = p² + 1 for every p. Keeping the multiplication order visible exposes three separate requirements, not just one numerical equality.',
        String.raw`(\alpha p+\beta)^2=\alpha^2p^2+(\alpha\beta+\beta\alpha)p+\beta^2`,
      ),
      step(
        'Match every kind of term.',
        'The coefficients of p² and of the constant must equal 1. The coefficient of p must vanish. In three dimensions, each pair of different momentum directions introduces another mixed term that must cancel.',
        String.raw`\alpha_i^2=\beta^2=I,\quad\alpha_i\beta+\beta\alpha_i=0,\quad\alpha_i\alpha_j+\alpha_j\alpha_i=0\ (i\ne j)`,
      ),
      step(
        'Find the obstruction, not a luckier guess.',
        'Ordinary real coefficients whose squares are 1 must be +1 or −1. Their two products commute, so αβ + βα is always ±2. Even trying every sign cannot solve the one-dimensional problem. We need objects whose multiplication order can change a sign.',
        String.raw`\alpha,\beta\in\{1,-1\}\quad\Longrightarrow\quad\alpha\beta+\beta\alpha=\pm2\ne0`,
      ),
    ],
    insight:
      'When every choice fails for the same reason, changing the kind of object may matter more than searching harder.',
    limits:
      'The plot isolates one spatial dimension. Its failure with scalar coefficients motivates matrices; the physical electron requires the full three-dimensional construction.',
    challenge: challenge(
      'The curves match at p = 0. Have we found a valid relativistic identity?',
      [
        'Yes, rest is the only required test',
        'Yes, if α and β have opposite signs',
        'No; the equality must hold for every momentum',
      ],
      2,
      'At p = 0 the mixed term vanishes accidentally. It returns when p changes.',
    ),
  },
  {
    id: 'reflections',
    act: 'II · A different kind of number',
    title: 'Do the same two things in a different order',
    question: 'What kind of multiplication can cancel its own cross term?',
    seconds: 661,
    introduction:
      'Matrices become less mysterious when they describe actions. Start with an arrow, reflect it across the diagonal, then across the horizontal axis. Reverse the order. The final arrows point in opposite directions: we have found the sign change that ordinary numbers could not provide.',
    scene: scenes.reflections,
    controls: [
      slider('x', 'Arrow’s horizontal component', -2, 2, 1),
      slider('y', 'Arrow’s vertical component', -2, 2, 1.5),
      menu(
        'order',
        'Order of operations',
        ['Diagonal, then horizontal', 'Horizontal, then diagonal'],
        [0, 1],
      ),
      slider('step', 'Reveal the transformations', 0, 2, 2, 1),
    ],
    measurements: (v) => {
      const r = m.reflect(v.x, v.y, v.order);
      return readings({
        'After the first action': `(${r.first.join(', ')})`,
        'Final vector': `(${r.final.join(', ')})`,
        'Reversing the order': 'negates the final vector',
      });
    },
    legend:
      'Pale arrow: original vector. Gold: first reflection. Teal: final vector for the selected order. Pink dashed: final vector for the opposite order. Zero input is a special case where all arrows vanish.',
    steps: [
      step(
        'Read a matrix by watching where a vector goes.',
        'S swaps the two coordinates: it reflects across y = x. Z changes the sign of the vertical coordinate: it reflects across the horizontal axis. A column vector is simply our arrow written as two stacked numbers.',
        String.raw`S=\begin{pmatrix}0&1\\1&0\end{pmatrix},\quad Z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}`,
      ),
      step(
        'The rightmost action happens first.',
        'ZS means apply S first, then Z. Multiplying in reverse gives SZ. Watch the arrow after each stage; the matrix notation records precisely this sequence of actions.',
        String.raw`ZS\binom xy=\binom{y}{-x},\qquad SZ\binom xy=\binom{-y}{x}`,
      ),
      step(
        'Opposites cancel; repeating a reflection undoes it.',
        'For every input, ZS and SZ give opposite outputs, so their sum is the zero transformation. Each reflection applied twice returns the original vector. These are exactly the two kinds of conditions we wanted in our simpler square-root problem.',
        String.raw`ZS+SZ=0,\qquad Z^2=S^2=I`,
      ),
    ],
    insight:
      '“Noncommuting” means order matters. “Anticommuting” is the stronger statement that reversing order gives the negative.',
    limits:
      'These two real 2×2 matrices solve the two-coefficient algebraic toy problem. They do not by themselves supply all four coefficients for a massive electron in three spatial dimensions.',
    challenge: challenge(
      'The cross terms ZS and SZ cancel because…',
      [
        'Each reflection sends every vector to zero',
        'The two compositions give opposite vectors',
        'Matrix multiplication is commutative',
      ],
      1,
      'ZS = −SZ. The individual transformations are nonzero, but their sum vanishes.',
    ),
  },
  {
    id: 'uncertainty',
    act: 'II · A different kind of number',
    title: 'A packet cannot be sharp in both languages',
    question: 'Why does quantum mechanics already care about order?',
    seconds: 1047,
    introduction:
      'A single wavelength carries a precise momentum but fills all space. To localize a wave, combine wavelengths. This is a different appearance of the same structural theme: position and momentum are operations that do not commute. Try tightening the position distribution and watch its momentum partner widen.',
    scene: scenes.uncertainty,
    controls: [slider('sigma', 'Position spread Δx', 0.25, 2, 1)],
    presets: [
      { label: 'Localize the particle', values: { sigma: 0.3 } },
      { label: 'Sharpen the momentum', values: { sigma: 1.8 } },
    ],
    measurements: (v) =>
      readings({
        'Position standard deviation Δx': v.sigma,
        'Momentum standard deviation Δp': 1 / (2 * v.sigma),
        'Product Δx Δp': 0.5,
        'Lower bound ℏ / 2': 0.5,
      }),
    legend:
      'Two separately normalized Gaussian probability densities, in ℏ = 1 units. Their horizontal axes represent different quantities. Width means standard deviation, not a hard boundary.',
    steps: [
      step(
        'Localize by mixing waves.',
        'A narrow packet needs a wide collection of wave numbers. Momentum is ℏk, so a wide range of wave numbers means a broad momentum distribution. Our Gaussian family attains the smallest allowed uncertainty product.',
        String.raw`\Delta p=\frac{\hbar}{2\Delta x},\qquad\Delta x\,\Delta p=\frac\hbar2`,
      ),
      step(
        'Test the order on an arbitrary smooth function.',
        'Multiplying by x before differentiating is different from multiplying afterward: the product rule supplies an extra term. This commutator is an identity about operators, rather than a story about an imperfect measuring instrument.',
        String.raw`[\hat x,\hat p]\psi=x(-i\hbar\psi')+i\hbar(x\psi)'=i\hbar\psi`,
      ),
      step(
        'Connect the algebra to a limit on spreads.',
        'For states with well-defined variances, the commutator implies a lower bound on the product of standard deviations. Other states can lie above the bound. These controls explore only the minimum-uncertainty Gaussian family.',
        String.raw`\Delta x\,\Delta p\ge\frac\hbar2`,
      ),
    ],
    insight:
      'A limitation can belong to the structure of a state, not merely to how clumsily we observe it.',
    limits:
      'A one-dimensional Gaussian Fourier pair. This is a visual example of the uncertainty relation, not its full proof. Neither spread describes a definite hidden trajectory, and the plots are not sequential measurement outcomes.',
    challenge: challenge(
      'Halve Δx within this Gaussian family. What happens to Δp?',
      ['It doubles', 'It also halves', 'It remains fixed'],
      0,
      'The product remains ℏ/2. Localizing one distribution broadens the other.',
    ),
  },
  {
    id: 'matrices',
    act: 'II · A different kind of number',
    title: 'Make every cross term disappear',
    question: 'Why four rows and columns?',
    seconds: 1047,
    introduction:
      'Two reflections gave us a useful pair. A massive particle in three spatial dimensions demands four mutually compatible coefficients: αx, αy, αz, and β. This matrix workbench lets you inspect them rather than taking their cancellation on trust. Start with the 2×2 attempt, then enlarge the space.',
    scene: scenes.matrices,
    controls: [
      menu('dimension', 'Matrix size', ['2 × 2 attempt', '4 × 4 Dirac set'], [2, 4], 2),
      menu(
        'pair',
        'Inspect an anticommutator',
        ['αx with αy', 'αx with αz', 'αx with β', 'αy with αz', 'αy with β', 'αz with β'],
        [0, 1, 2, 3, 4, 5],
        2,
      ),
    ],
    measurements: (v) => {
      const a = m.matrices(v.dimension),
        pairs = [
          [0, 1],
          [0, 2],
          [0, 3],
          [1, 2],
          [1, 3],
          [2, 3],
        ],
        [i, j] = pairs[v.pair];
      return readings({
        'Largest entry of selected AB + BA': m.norm(m.anti(a[i], a[j])),
        'Passing distinct pairs': `${pairs.filter(([i, j]) => m.norm(m.anti(a[i], a[j])) < 1e-10).length} / 6`,
        'Squares equal identity': '4 / 4',
      });
    },
    legend:
      'Every entry is shown, including i, the imaginary unit with i² = −1. Open the products to inspect AB and BA separately. A zero sum means the selected mixed terms cancel in every component.',
    steps: [
      step(
        'Keep the successful parts of the small matrices.',
        'The Pauli matrices provide three anticommuting 2×2 Hermitian matrices, each squaring to identity. Choosing identity as a fourth makes the squared conditions work, but the mixed conditions with it fail. The small set shown is an attempt, not a proof by exhaustion.',
        String.raw`\sigma_x=\begin{pmatrix}0&1\\1&0\end{pmatrix},\quad\sigma_y=\begin{pmatrix}0&-i\\i&0\end{pmatrix},\quad\sigma_z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}`,
      ),
      step(
        'Add room for a fourth direction.',
        'In a 4×4 representation, put each Pauli matrix in the off-diagonal blocks. Put opposite copies of identity on β’s diagonal. The block pattern makes αiβ and βαi cancel. Select any pair in the workbench to verify the remaining cancellations.',
        String.raw`\alpha_i=\begin{pmatrix}0&\sigma_i\\\sigma_i&0\end{pmatrix},\qquad\beta=\begin{pmatrix}I_2&0\\0&-I_2\end{pmatrix}`,
      ),
      step(
        'Recover the equation we asked for.',
        'The coefficients now preserve the pure squared terms and eliminate every mixed term. The identity I is the matrix version of multiplying by 1. Its size matches the space the wave function lives in.',
        String.raw`H=c\boldsymbol\alpha\cdot\mathbf p+\beta mc^2,\qquad H^2=(c^2|\mathbf p|^2+m^2c^4)I_4`,
        'Why not another clever 2×2 choice? Any Hermitian 2×2 matrix is aI + b·σ. A nontrivial square-one coefficient in an anticommuting set must be traceless; anticommutation then requires mutually perpendicular b vectors. Three-dimensional b space has room for three, not four.',
      ),
    ],
    insight:
      'Changing the representation can turn an impossible scalar identity into an exact matrix identity.',
    limits:
      'This workbench uses the standard Dirac representation. Other matrix representations describe the same physics. The 2×2 no-go argument assumes the Hermitian coefficients needed for a physical Hamiltonian.',
    challenge: challenge(
      'In the 2×2 attempt, β = I squares correctly. What still fails?',
      [
        'It does not have enough zero entries',
        'Identity changes the vector’s length',
        'Its mixed terms with the other coefficients do not cancel',
      ],
      2,
      'AI + IA = 2A, not zero. Squaring correctly is only one of the requirements.',
    ),
  },
  {
    id: 'spin',
    act: 'III · Meaning and evidence',
    title: 'Four components, more than we asked for',
    question: 'What do the extra components let the equation describe?',
    seconds: 1254,
    introduction:
      'We asked for compatible relativistic evolution. The price—and the reward—is a wave function with four components. At rest, the energy matrix separates into two positive- and two negative-energy modes. Each energy sign has two spin orientations. Moving the particle mixes components, so individual components cannot always be labelled as separate particle species.',
    scene: scenes.spin,
    controls: [
      slider('p', 'Momentum along z', 0, 3, 0),
      menu(
        'branch',
        'Energy branch',
        ['Positive-frequency electron mode', 'Negative-frequency mode'],
        [1, -1],
      ),
      menu('spin', 'Spin projection along z', ['Up (+ℏ/2)', 'Down (−ℏ/2)'], [1, -1]),
    ],
    presets: [
      { label: 'Inspect the rest basis', values: { p: 0 } },
      { label: 'Mix components by moving', values: { p: 2 } },
    ],
    measurements: (v) => {
      const s = m.spinor(v.p, v.spin, v.branch);
      return readings({
        'Mode energy E / mc²': s.energy,
        'Spin projection / ℏ': v.spin / 2,
        'Sum of component weights': s.probabilities.reduce((a, b) => a + b, 0),
        'Flip spin, same free energy': 'yes',
      });
    },
    legend:
      'The bars show squared component magnitudes in one normalized free eigenspinor with momentum along z. Negative-frequency modes are reinterpreted in field theory; their displayed negative eigenvalues are not detected positron energies.',
    steps: [
      step(
        'Write the completed equation.',
        'Replace momentum by its spatial derivative operator. The Hamiltonian now acts on a column with four complex components. Time and space enter with first derivatives; Lorentz covariance also depends on how this spinor transforms, not just on counting derivatives.',
        String.raw`i\hbar\partial_t\Psi=\left(-i\hbar c\boldsymbol\alpha\cdot\nabla+\beta mc^2\right)\Psi`,
      ),
      step(
        'Read the simplest energy matrix first.',
        'At rest, momentum terms vanish. β is diagonal, so its four entries immediately give the four rest-energy eigenvalues. The rest basis makes the twofold degeneracy easy to see.',
        String.raw`H(\mathbf p=0)=mc^2\operatorname{diag}(1,1,-1,-1)`,
      ),
      step(
        'Spin is a new internal structure.',
        'Spin is intrinsic angular momentum, not a tiny ball rotating. The free modes have spin-½ and a magnetic response. For this free particle, flipping spin does not split the energy. In atoms, coupling between spin and orbital motion helps explain fine structure; that is richer than assigning two different energies to free spin-up and spin-down electrons.',
        String.raw`E_\pm=\pm\sqrt{m^2c^4+c^2p_z^2},\qquad S_z=\pm\frac\hbar2`,
      ),
    ],
    insight:
      'A theory can explain more than the feature that motivated it, but its extra structure still needs careful interpretation.',
    limits:
      'A normalized free mode with momentum restricted to the spin axis, not a localized electron. The bars depend on representation. They are not four mutually exclusive classical particles or an atomic-spectrum calculation.',
    challenge: challenge(
      'At fixed momentum, flip the spin of the free electron in this model. Its energy…',
      ['Stays the same', 'Always doubles', 'Changes sign'],
      0,
      'The free Hamiltonian has two spin modes at the same positive energy. Spin-dependent energy splitting needs additional interactions.',
    ),
  },
  {
    id: 'sea',
    act: 'III · Meaning and evidence',
    title: 'A vacancy can behave like a particle',
    question: 'How did Dirac try to rescue the negative branch?',
    seconds: 1461,
    introduction:
      'If an electron could fall indefinitely into ever lower states, ordinary matter would look unstable. Dirac explored a filled negative-energy reference: the exclusion principle blocks occupied states. Removing one negative-energy electron creates a vacancy whose changes in energy and charge are both positive. Treat this as a historical model, then compare it with the modern interpretation later.',
    scene: scenes.sea,
    controls: [
      menu(
        'hole',
        'Prepare the historical reference',
        ['Every shown negative state occupied', 'Remove one electron: make a hole'],
        [0, 1],
      ),
    ],
    measurements: (v) => {
      const s = m.sea(!!v.hole);
      return readings({
        'Charge change relative to filled reference': `${s.charge > 0 ? '+' : ''}${s.charge}e`,
        'Energy change in this toy level': s.energy,
        'Can another electron fill this vacancy?': v.hole ? 'yes' : 'no vacancy',
      });
    },
    legend:
      'Filled dots: occupied electron states. An empty ring: a missing negative-energy electron. Only changes from a reference are counted. The finite rows schematize the historical sea, not the modern vacuum.',
    steps: [
      step(
        'Notice the stability problem.',
        'The equation’s negative branch extends downward without a lower bound. A naive one-electron interpretation therefore raises the question of transitions into lower states. The complete theory of interactions cannot be replaced by simply ignoring half the solutions.',
        String.raw`E_-(p)=-\sqrt{m^2c^4+c^2p^2}\longrightarrow-\infty\quad(|p|\to\infty)`,
      ),
      step(
        'Block a destination that is already occupied.',
        'Electrons are fermions: two identical electrons cannot occupy the same complete quantum state. The sea picture fills the negative-energy states to block further falls. In our finite sketch, removing the level at energy −1 creates one available destination.',
        String.raw`n_s\in\{0,1\}\quad\text{for each electron state }s`,
      ),
      step(
        'Count what changed, rather than an infinite total.',
        'An electron has charge −e. Removing it changes the reference charge by +e. Removing an energy contribution −ε changes reference energy by +ε. This is why a hole can behave like a positively charged, positive-energy excitation.',
        String.raw`\Delta Q=0-(-e)=+e,\qquad\Delta E=0-(-\varepsilon)=+\varepsilon`,
      ),
    ],
    insight: 'What counts as an excitation depends on the reference state you compare it with.',
    limits:
      'Historical bookkeeping, not a literal claim that modern empty space is an infinite material ocean. Quantum field theory describes electrons and positrons as positive-energy excitations without requiring this sea. Semiconductor holes are an analogy in a different physical system.',
    challenge: challenge(
      'Remove a charge −e electron from a filled reference. The vacancy changes the total charge by…',
      ['−e', '0', '+e'],
      2,
      'Subtracting a negative charge adds a positive amount. The same subtraction explains the positive excitation energy.',
    ),
  },
  {
    id: 'tracks',
    act: 'III · Meaning and evidence',
    title: 'Let a track tell you what happened',
    question: 'How do you distinguish a positron from an electron going the other way?',
    seconds: 1595,
    introduction:
      'A beautiful equation needs evidence. Anderson’s cloud-chamber observations supplied a particle with electron-like mass and positive charge. Curvature alone is ambiguous unless you know the direction of travel. A lead plate helps: after crossing it, the particle has less momentum and its path bends more tightly. Reconstruct that inference here.',
    scene: scenes.tracks,
    controls: [
      menu('charge', 'Particle charge', ['Positive (+e)', 'Negative (−e)'], [1, -1]),
      menu('direction', 'Travel direction', ['Upward', 'Downward'], [1, -1]),
      slider('field', 'Magnetic-field magnitude', 0.7, 2, 1),
      slider('loss', 'Fractional momentum loss in plate', 0.2, 0.65, 0.4),
    ],
    measurements: (v) => {
      const t = m.track(2, v.field, v.charge, v.direction, v.loss);
      return readings({
        'Radius before plate (scaled)': t.before,
        'Radius after plate (scaled)': t.after,
        'Tighter-curving half': v.direction === 1 ? 'upper' : 'lower',
        'Charge × direction sign': v.charge * v.direction,
      });
    },
    legend:
      'Original schematic, not Anderson’s photograph. The magnetic field points into the page. The particle loses a chosen fraction of momentum at the horizontal plate; each side is a circular arc in a uniform field.',
    steps: [
      step(
        'A magnetic field bends a moving charge.',
        'For perpendicular motion, the bending radius depends on momentum, field magnitude, and charge magnitude. The curvature’s sense depends on both the charge sign and direction of motion. Flipping either reverses the bend; flipping both preserves the geometrical track orientation.',
        String.raw`r=\frac{p_\perp}{|q|B},\qquad\mathbf F=q\,\mathbf v\times\mathbf B`,
      ),
      step(
        'Use energy loss to determine which way time ran.',
        'Passing through material reduces the momentum. A smaller outgoing radius identifies the outgoing side. Locate the tighter arc before you infer the charge. The plate breaks a directional ambiguity that the track’s shape alone cannot resolve.',
        String.raw`p_{\rm out}<p_{\rm in}\quad\Longrightarrow\quad r_{\rm out}<r_{\rm in}`,
      ),
      step(
        'Combine independent clues.',
        'Once direction is known, curvature identifies the positive charge. The historical identification also used ionization and range to rule out a proton and infer an electron-like mass. That extra evidence matters: a positive bend by itself does not measure mass.',
        String.raw`\text{direction + curvature}\ \Rightarrow\ \text{charge sign}`,
        'Caltech’s archival description of the 1932 photograph identifies upward motion from tighter curvature above the plate. Open the archival source below if you want to compare the actual evidence.',
      ),
    ],
    insight: 'A convincing identification combines clues that remove one another’s ambiguities.',
    limits:
      'Illustrative constant-momentum arcs with an abrupt loss at the plate. Real cloud-chamber tracks include scattering, continuous energy loss, and measurement uncertainty. Radius alone does not determine a particle’s mass.',
    challenge: challenge(
      'A track curves in a known field, but its travel direction is unknown. Can curvature alone establish that it is positive?',
      [
        'Yes, always',
        'No; a negative particle going the other way can imitate it',
        'Only if the arc is a full circle',
      ],
      1,
      'Determine direction first. The lead plate adds a momentum-loss clue; then the bending sense identifies charge.',
    ),
  },
  {
    id: 'time',
    act: 'IV · Interpretation and an open question',
    title: 'Turn the arrow, keep the event',
    question: 'Does “backwards in time” mean observable time travel?',
    seconds: 1797,
    introduction:
      'The negative-frequency solutions need not describe a supply of observable negative-energy particles. Relativistic field theory assigns them a role in creating antiparticles with positive energy. A spacetime diagram can encode an antiparticle with an arrow opposite to the direction in which you read time. Explore that notation without mistaking an arrow convention for a time machine.',
    scene: scenes.time,
    controls: [
      menu(
        'reading',
        'Read the same oriented line as…',
        ['Forward-time positron', 'Reverse-oriented electron line'],
        [0, 1],
      ),
      slider('time', 'Scrub coordinate time', -2, 2, 0.8),
    ],
    measurements: (v) =>
      readings({
        'Detected positron energy': 'positive',
        'Time-axis direction': 'upward',
        'Arrow convention':
          v.reading === 0 ? 'opposite to positron motion' : 'electron line orientation',
        'Time phase (ε = ℏ = 1)': number(v.time),
      }),
    legend:
      'Vertical axis: coordinate time. The highlighted event moves along one fixed spacetime segment. The fermion-line arrow records orientation/charge flow, and need not point along the antiparticle’s forward-time motion.',
    steps: [
      step(
        'Inspect the sign in a phase.',
        'The time factor e^(−iEt/ℏ) changes frequency sign when E changes sign. Reversing the parameter t does so too. This sign comparison is a useful foothold, but it is not by itself a derivation of antiparticles.',
        String.raw`e^{-i(-\varepsilon)t/\hbar}=e^{+i\varepsilon t/\hbar}=e^{-i\varepsilon(-t)/\hbar}`,
      ),
      step(
        'Give the modes a different role.',
        'In the quantized Dirac field, positive-frequency terms annihilate electrons and negative-frequency terms create positrons. Both kinds of physical excitations carry positive energy. You can follow that interpretation now without mastering field quantization.',
        String.raw`\hat\Psi\sim\hat b\,u\,e^{-ip\cdot x/\hbar}+\hat d^\dagger v\,e^{+ip\cdot x/\hbar}`,
        'Here b removes an electron; d† creates a positron. u and v are mode spinors. This schematic suppresses momentum integrals, normalization factors, and spin sums.',
      ),
      step(
        'Read an interaction diagram as bookkeeping.',
        'The Stueckelberg–Feynman viewpoint makes the reversed orientation useful in describing interactions. Feynman diagrams organize quantum amplitudes; they are not literal photographs of particle paths. A positron in a detector progresses forward in laboratory time.',
        String.raw`E_{e^-}>0,\qquad E_{e^+}>0`,
      ),
    ],
    insight:
      'The direction of a symbol in a representation is not automatically the direction of an observable journey.',
    limits:
      'A spacetime-and-phase illustration, not a derivation of propagators or a claim that charge conjugation is just t → −t. Correct antiparticle transformations involve the full spinor/field structure.',
    challenge: challenge(
      'A positron’s diagram arrow points opposite to increasing time. What follows?',
      [
        'The arrow is an orientation convention; its measured energy is positive',
        'It can send a message into yesterday',
        'Its rest mass must be negative',
      ],
      0,
      'The reversed line is mathematical bookkeeping for antiparticles, not observable backwards-time signalling.',
    ),
  },
  {
    id: 'universe',
    act: 'IV · Interpretation and an open question',
    title: 'The pair is explained. The excess is not.',
    question: 'If matter and antimatter can annihilate, why is anything left?',
    seconds: 1884,
    introduction:
      'Finish by separating two questions. Relativistic quantum theory explains why antiparticles belong in our description. It does not, by itself, explain the cosmic abundance of matter over antimatter. First balance one electron–positron encounter. Then erase pairs in a population and see which piece of information annihilation cannot create.',
    scene: scenes.universe,
    controls: [
      slider('p', 'Opposite incoming momenta ±p / mc', 0, 3, 0),
      slider('excess', 'Initial excess matter (per 100 pairs)', 0, 8, 1, 1),
      slider('fraction', 'Fraction of pairs annihilated', 0, 1, 1),
    ],
    presets: [
      { label: 'Perfectly balanced population', values: { excess: 0, fraction: 1 } },
      { label: 'A small excess survives', values: { excess: 1, fraction: 1 } },
    ],
    measurements: (v) => {
      const a = m.annihilation(v.p),
        l = m.leftovers(100, v.excess, v.fraction);
      return readings({
        'Energy per outgoing photon / mc²': a.photon,
        'Total energy / mc²': a.total,
        'Matter left (count model)': l.matter,
        'Antimatter left (count model)': l.antimatter,
        'Matter minus antimatter': l.difference,
      });
    },
    legend:
      'Top: electron–positron annihilation to two opposite photons in the centre-of-momentum frame. Bottom: a counting model with 100 pairs plus a chosen matter excess. Fractional counts during the sweep are a population illustration.',
    steps: [
      step(
        'Conserve momentum as well as energy.',
        'With equal and opposite incoming momenta, total momentum is zero. A single real photon cannot carry positive energy and zero momentum, so the two-photon channel sends photons in opposite directions. At rest each carries one electron rest energy, about 511 keV.',
        String.raw`e^-+e^+\to\gamma+\gamma,\qquad E_\gamma=\sqrt{m_e^2c^4+p^2c^2}`,
        'The two-photon channel is one important process, not a statement that every particle–antiparticle encounter always produces exactly two photons. Two sufficiently energetic photons can also create a pair; their combined invariant energy must reach 2mₑc².',
      ),
      step(
        'Pair removal preserves a pre-existing difference.',
        'Annihilate one particle and one antiparticle: both counts drop by one, so their difference stays unchanged. The smaller starting population can disappear while an initial excess remains. Our slider chooses the excess; it does not explain its origin.',
        String.raw`(N_m-n)-(N_a-n)=N_m-N_a`,
      ),
      step(
        'Keep the unknown visible.',
        'The familiar order-of-magnitude picture is a tiny excess, roughly one matter particle per billion antimatter particles in the early-universe accounting. Our 100-pair display enlarges that imbalance so you can see it. Explaining how the asymmetry arose requires more physics than this counting model or the free Dirac equation.',
        String.raw`\text{antiparticles exist}\quad\ne\quad\text{cosmic asymmetry explained}`,
      ),
    ],
    insight:
      'Explaining which things can exist is different from explaining how much of each thing the universe contains.',
    limits:
      'The annihilation model is electron–positron, centre-of-momentum, two-photon kinematics. The count model is not an expanding-universe simulation, a reaction-rate calculation, or a proposed mechanism of baryogenesis.',
    challenge: challenge(
      'Begin with exactly equal populations and remove only matched pairs. Can that operation generate a matter excess?',
      [
        'Yes, when enough pairs disappear',
        'Yes, because antimatter has negative mass',
        'No; the difference remains zero',
      ],
      2,
      'Pair removal preserves the initial difference. To explain an excess, we must explain why that difference exists or was generated by other physics.',
    ),
  },
];
export const glossary = [
  {
    term: 'Antiparticle',
    meaning:
      'A corresponding excitation with the same mass and reversed additive charges. Neutral antiparticles need not differ by electric charge; some particles, such as photons, are their own antiparticles.',
  },
  {
    term: 'Amplitude ψ',
    meaning:
      'A complex quantity used to calculate probabilities. Its real part can be negative; its squared magnitude cannot.',
  },
  {
    term: 'Operator',
    meaning:
      'A rule acting on a function or state, such as differentiating it or multiplying it by position.',
  },
  {
    term: 'Eigenstate',
    meaning: 'A state an operator returns multiplied by a number. That number is its eigenvalue.',
  },
  {
    term: 'Identity I',
    meaning:
      'The transformation that leaves every vector unchanged; the matrix counterpart of multiplying by 1.',
  },
  {
    term: 'Commutator [A,B]',
    meaning: 'AB − BA. A zero result means the order of these two operations does not matter.',
  },
  {
    term: 'Anticommutator {A,B}',
    meaning: 'AB + BA. A zero result means reversing the order changes the sign.',
  },
  {
    term: 'Spinor Ψ',
    meaning:
      'A multi-component amplitude with a particular transformation law under rotations and Lorentz transformations.',
  },
  {
    term: 'Frequency branch',
    meaning:
      'A sign choice in the time dependence of a mode. Its interpretation is not the same as the measured energy of an antiparticle.',
  },
  {
    term: 'Positron',
    meaning:
      'The electron’s antiparticle: the same mass, positive charge, and positive measured energy.',
  },
  {
    term: 'Model',
    meaning:
      'A deliberately limited representation. Its controls can test consequences within its assumptions; they do not establish those assumptions.',
  },
];

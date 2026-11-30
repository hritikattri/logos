import type { StudyChapter, StudyStep } from '../../components/research/types';
type Teaching = Omit<
  StudyChapter,
  'id' | 'act' | 'seconds' | 'scene' | 'controls' | 'presets' | 'measurements'
>;
const symbols = (items: [string, string][]) =>
  items.map(([symbol, meaning]) => ({ symbol, meaning }));
const step = (
  title: string,
  body: string[],
  tex: string,
  terms: [string, string][] = [],
  detail?: StudyStep['detail'],
): StudyStep => ({ title, body, tex, symbols: symbols(terms), detail });
export const teaching: Record<string, Teaching> = {
  energy: {
    title: 'Why does the energy equation give two answers?',
    question: 'Start with the problem Dirac was trying to solve.',
    introduction: [
      'An electron is a small particle with negative electric charge. Electrons are part of every ordinary atom. In 1928, Paul Dirac was looking for an equation that could describe how an electron behaves, including when it moves very fast.',
      'Two theories had to agree. Quantum mechanics describes particles such as electrons. Special relativity describes how space, time, energy and motion fit together, especially at speeds approaching the speed of light. We will begin with an energy equation from relativity.',
    ],
    steps: [
      step(
        'What the letters mean',
        [
          'Mass measures how hard it is to change a particle’s motion. Momentum describes its motion: at everyday speeds, momentum is mass × velocity. A heavy trolley and a light trolley moving at the same speed have different momenta. For motion near the speed of light, the momentum formula needs a relativistic correction.',
          'Total energy includes the energy the particle has at rest and the additional energy of motion, called kinetic energy. The equation below connects a free particle’s momentum with that total energy. “Free” means that we are leaving out interactions with other objects. You do not need to derive this relation here; it is our starting point from special relativity.',
          'A superscript 2 means “multiply the quantity by itself.” So both 3 and −3 have the same square, 9. This loss of the sign will matter shortly.',
        ],
        String.raw`E^2=(pc)^2+(mc^2)^2`,
        [
          [String.raw`E`, 'The particle’s total energy.'],
          [String.raw`p`, 'Its momentum. We are drawing motion in one direction.'],
          [String.raw`m`, 'Its rest mass: the mass measured when it is at rest.'],
          [String.raw`c`, 'The speed of light. It is a constant in this equation.'],
        ],
      ),
      step(
        'Energy at rest is different from energy of motion',
        [
          'Put the momentum at zero. The particle is at rest, but its positive total energy is still mc². That is its rest energy. Kinetic energy is the additional energy associated with motion, so we calculate it by subtracting the rest energy from the total.',
          'For slow motion, the familiar kinetic-energy formula p²/(2m) is a good approximation. As you increase momentum, the gold approximation separates from the teal relativistic curve. We compare total energies on the graph, so the gold curve includes the same rest-energy offset.',
        ],
        String.raw`K=E-mc^2`,
        [[String.raw`K`, 'Kinetic energy: the energy above the particle’s rest energy.']],
      ),
      step(
        'Why there is also a negative answer',
        [
          'The equation specifies E². Taking a square root gives both a positive and a negative answer, just as x² = 9 allows x = 3 and x = −3. The two energy answers trace the two curves in the graph.',
          'For an isolated particle, physicists normally choose the positive answer. Dirac’s later wave equation would make the negative answers harder to ignore. We have not discovered antimatter just by drawing this graph; we have found the mathematical issue that the rest of the lesson must explain.',
        ],
        String.raw`E=\pm\sqrt{p^2c^2+m^2c^4}`,
        [[String.raw`\pm`, '“Plus or minus”: take one answer with each sign.']],
      ),
    ],
    setup: [
      String.raw`The horizontal axis is momentum. The vertical axis is total energy. Teal marks the positive answer; pink marks the negative answer. Gold shows the slow-motion approximation.`,
      'To keep the numbers manageable, one energy unit is mc², the energy of the particle while stationary (its rest energy). A reading of 2 therefore means twice its rest energy. The momentum scale similarly uses mc as one unit. A slider value of 3 means momentum p = 3mc; it does not mean a speed of three times the speed of light.',
    ],
    action: 'Select “Particle at rest”, then increase momentum to 3.',
    observe:
      'At rest the two curves give +1 and −1. As momentum increases, their energy magnitudes grow. The gold approximation becomes less accurate.',
    legend:
      'Teal: positive total energy. Pink: negative mathematical answer. Gold: rest energy plus the slow-motion kinetic-energy formula.',
    example: {
      title: 'At rest, the arithmetic is simple',
      body: [
        'Use units in which the rest energy is 1. With zero momentum, the energy equation becomes E² = 1. Its two mathematical answers are +1 and −1. For the positive answer, kinetic energy is 1 − 1 = 0.',
      ],
      tex: String.raw`\begin{aligned}p&=0\\E^2&=1 \quad\Rightarrow\quad E=\pm1\\K&=1-1=0\end{aligned}`,
    },
    insight:
      'The squared energy equation permits two signs. The next question is what happens when this equation describes a quantum wave.',
    limits:
      'This graph describes a free particle. It does not model an electron bound inside an atom. The video mentions gold’s colour and mercury’s melting point as examples where relativistic electron physics matters; calculating those properties also requires atomic and material physics.',
    challenge: {
      prompt: 'A particle is at rest. What is its kinetic energy?',
      choices: ['Its rest energy mc²', 'Zero', 'Minus its rest energy'],
      correct: 1,
      explanation:
        'Its positive total energy is mc². Kinetic energy is what remains after subtracting mc², so it is zero.',
      feedback: [
        'mc² is its rest energy. Kinetic energy counts the additional energy of motion.',
        'Correct.',
        'The negative root belongs to the total-energy equation. It does not give the kinetic energy of a particle at rest.',
      ],
    },
  },
  waves: {
    title: 'How can an electron be described by a wave?',
    question: 'We need to understand the object that the equation acts on.',
    introduction: [
      'In quantum mechanics, we do not generally describe an electron by one exact position and one exact velocity. Instead we use a wave function. It assigns a number called an amplitude to each position and time. Those amplitudes let us calculate probabilities for measurements.',
      'The numbers are complex numbers. That may be new, so start with the arrow below: a complex number has a horizontal part and a vertical part. Turning the arrow changes both parts while its length can stay the same.',
    ],
    steps: [
      step(
        'Read a complex number as an arrow',
        [
          'A number written a + ib has two parts, a and b. Draw the arrow from (0,0) to (a,b). The symbol i is the imaginary unit, defined by i² = −1. Multiplication by i turns this arrow through a quarter-turn.',
          'The wave function is usually called ψ, the Greek letter “psi”. In this example its value is an arrow of length 1. The teal and gold waves show the horizontal and vertical parts of that arrow at different positions.',
          'For probability, we use the squared length, written |ψ|². Squaring and adding the two components makes this nonnegative even when one component is negative. For a continuous position, |ψ|² is a probability density: find the area under its curve over a region to calculate the chance of detecting the particle there.',
        ],
        String.raw`\psi=a+ib,\qquad |\psi|^2=a^2+b^2`,
        [
          [String.raw`a,\ b`, 'The horizontal and vertical components of the amplitude.'],
          [String.raw`|\psi|`, 'The length, or magnitude, of the complex amplitude.'],
        ],
      ),
      step(
        'What the spacing and turning rate tell us',
        [
          'Move the spatial-frequency control k. Larger k puts more wave cycles into the same distance, so the wavelength becomes shorter. For a quantum wave, momentum is proportional to k.',
          'Now move the time control. The arrow turns and the wave pattern shifts. Its turning rate is called angular frequency, written ω (“omega”). The wave’s energy is proportional to this rate. The constant ℏ (“h-bar”) converts these wave quantities into momentum and energy. We choose units where its numerical value is 1 in this demonstration.',
        ],
        String.raw`p=\hbar k,\qquad E=\hbar\omega`,
        [
          [String.raw`k`, 'Spatial frequency: how quickly the phase changes with position.'],
          [String.raw`\omega`, 'Angular frequency: how quickly the phase changes with time.'],
          [String.raw`\hbar`, 'The reduced Planck constant. Its value depends on the units used.'],
        ],
        {
          body: 'The compact expression below describes the turning arrow. Its angle is kx − ωt. Differentiating with respect to position reads its spatial rate; differentiating with respect to time reads its time rate. The hats mean these are operations on a wave function, rather than ordinary numbers.',
          tex: String.raw`\psi=e^{i(kx-\omega t)},\quad\hat p=-i\hbar\partial_x,\quad\hat E=i\hbar\partial_t`,
        },
      ),
      step(
        'Why this gives a wave equation',
        [
          'For a slow, free particle, kinetic energy is p²/(2m). In this nonrelativistic description we leave out the constant rest-energy contribution. Substitute the wave relationships E = ℏω and p = ℏk: the turning rate must be proportional to k².',
          'An operator is a rule applied to a function, such as differentiating it. For these waves, −iℏ times the spatial derivative returns momentum times the wave; iℏ times the time derivative returns energy times the wave. Applying the energy relation with those rules gives Schrödinger’s free-particle wave equation.',
          'A first time derivative means the rate at which the amplitude changes in time. A second spatial derivative means how the spatial rate itself changes. This is why energy proportional to momentum squared leads to one time derivative and two spatial derivatives.',
        ],
        String.raw`\omega=\frac{\hbar k^2}{2m}`,
        [[String.raw`m`, 'The particle’s mass, controlled below.']],
        {
          body: 'Here ∂ means a partial derivative: change one input, such as time, while keeping the other input fixed. ∂²/∂x² means taking the spatial derivative twice. The equation connects the wave’s time change with its spatial curvature.',
          tex: String.raw`i\hbar\frac{\partial\psi}{\partial t}=-\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2}`,
        },
      ),
    ],
    setup: [
      'The upper plot shows the two components of one complex wave. The arrow below shows their combined value at position x = 0. The control k changes the spacing: larger k means shorter waves. The time control turns the arrow. Mass affects its turning rate. The readouts use ℏ, a constant that connects wave frequencies with particle energy and momentum; in these units it is 1. Neither plot is an electron’s path through space.',
    ],
    action: 'Keep the mass fixed and double k from 1 to 2. Then move the time control.',
    observe:
      'Doubling k halves the wavelength and makes the energy four times as large. Moving time rotates the arrow without changing its length.',
    legend:
      'Teal: horizontal component of ψ. Gold: vertical component. The circle shows that the amplitude’s length stays 1.',
    example: {
      title: 'Doubling the frequency across space',
      body: [
        'Take m = 1 and ℏ = 1. At k = 1 the energy is 1²/2 = 0.5. At k = 2 it is 2²/2 = 2. The energy grew by a factor of four, although k only doubled.',
      ],
      tex: String.raw`k=1:\ E=\tfrac12,\qquad k=2:\ E=2`,
    },
    insight:
      'Schrödinger’s equation uses the slow-motion energy relation. We now need to see what changes when we use the relativistic relation instead.',
    limits:
      'A wave of constant magnitude extending over the entire line cannot be normalized to a total probability of 1. It is useful for understanding frequency and operators. Chapter 6 uses a localized wave packet instead.',
    challenge: {
      prompt: 'Keep mass fixed. If k doubles in this example, what happens to the energy?',
      choices: ['It doubles', 'It stays the same', 'It becomes four times as large'],
      correct: 2,
      explanation: 'Energy is proportional to k². Doubling k multiplies k² by four.',
      feedback: [
        'There is a square in the energy relation. Compare 1² with 2².',
        'The energy changes when k changes.',
        'Correct.',
      ],
    },
  },
  'initial-data': {
    title: 'Why did Dirac want only one time derivative?',
    question: 'A second derivative requires more starting information.',
    introduction: [
      'Suppose I tell you that a ball is one metre above the floor. You still cannot predict where it will be a moment later. Is it moving up, moving down, or momentarily at rest? You need its initial velocity as well as its position.',
      'This is the issue behind a second-order time equation. “Second order” simply means it contains a second derivative with respect to time. Applying the squared relativistic energy relation to a wave produces just such an equation: the Klein–Gordon equation.',
    ],
    steps: [
      step(
        'The same position can lead to different futures',
        [
          'The upper plot shows an oscillator: something moving back and forth, like a mass on a spring. Both curves begin at position 1. The gold oscillator starts with zero velocity. You control the other oscillator’s initial velocity.',
          'A first derivative of position is velocity. A second derivative is acceleration, the rate at which velocity changes. Knowing an acceleration rule and one starting position does not determine a unique motion; the starting velocity is also needed.',
          'The formula below is our oscillator’s exact solution. It is here to connect the graph to the mathematics; you can understand the experiment by watching the two curves separate.',
        ],
        String.raw`y(t)=\cos t+v_0\sin t`,
        [
          [String.raw`t`, 'Time.'],
          [String.raw`y(t)`, 'The oscillator’s position at time t.'],
          [String.raw`v_0`, 'Its velocity at the starting time t = 0.'],
        ],
      ),
      step(
        'The relativistic substitution changes the time derivative',
        [
          'In the previous chapter, energy was represented by a rule containing one time derivative. Squaring that energy rule applies it twice. Starting from E² therefore produces two time derivatives.',
          'For the Klein–Gordon equation, specifying ψ at the initial time leaves another initial function to choose: its time derivative. Dirac wanted an electron equation in which the complete wave function at one time would determine its later evolution. This was one reason to seek an equation with only one time derivative.',
        ],
        String.raw`E^2\quad\longrightarrow\quad\text{two time derivatives}`,
        [],
        {
          body: 'This is the Klein–Gordon equation for a free particle. The symbol ∇² means adding the second derivatives in the three spatial directions. It is a valid equation used for scalar fields; the historical difficulty was interpreting it as a single-electron probability wave.',
          tex: String.raw`\left(\frac1{c^2}\partial_t^2-\nabla^2+\frac{m^2c^2}{\hbar^2}\right)\psi=0`,
        },
      ),
      step(
        'The probability interpretation also needs attention',
        [
          'The lower plot introduces a separate problem. Combine one amplitude rotating in one direction with an amplitude rotating the other way. The control b sets the strength of the second contribution.',
          'For this example, the conserved quantity supplied by the Klein–Gordon equation is proportional to 1 − b². “Conserved” means it stays constant as time passes. If b is larger than 1, that quantity is negative. A probability density cannot be negative, so we cannot use this quantity as an ordinary probability density.',
          'This does not make the Klein–Gordon equation worthless. In quantum field theory, its signed conserved quantity has a charge interpretation. Here it helps explain why Dirac was looking for a different description of the electron.',
        ],
        String.raw`\text{signed quantity}=1-b^2`,
        [[String.raw`b`, 'The amplitude of the contribution rotating in the opposite direction.']],
      ),
    ],
    setup: [
      String.raw`The upper plot is about starting information. Gold and teal begin at the same position; change the velocity to give them different futures.`,
      'The lower plot is about the sign problem. It combines amplitudes rotating in opposite directions; b sets the strength of the second contribution. Teal is the squared amplitude, which stays nonnegative. Pink is the signed conserved quantity, which can cross below zero. These are two different quantities.',
    ],
    action: 'First set the initial velocity to 1. Then increase b from 0 to 1.5.',
    observe:
      'The upper curves separate despite starting together. In the lower plot the pink value becomes 1 − 1.5² = −1.25; the squared amplitude does not become negative.',
    legend:
      'Upper: oscillator positions. Lower teal: |ψ|². Lower pink: the signed Klein–Gordon quantity, shown with a positive scale factor.',
    example: {
      title: 'A value that cannot be a probability',
      body: [
        'Set b = 1.5. Then b² = 2.25, so 1 − b² = −1.25. The calculation is consistent, but calling its answer a probability would be a mistake. We need a different interpretation.',
      ],
      tex: String.raw`1-(1.5)^2=-1.25`,
    },
    insight:
      'Dirac wanted a relativistic electron equation with one time derivative and a usable probability interpretation.',
    limits:
      'The oscillator illustrates initial information; it is not an electron. The lower plot is one spatially uniform example in simplified units. It is not a normalized particle state on the whole line.',
    challenge: {
      prompt: 'Two oscillators start at the same position. Must their future motions agree?',
      choices: [
        'No; they can start with different velocities',
        'Yes; the position is enough',
        'Only if their starting position is negative',
      ],
      correct: 0,
      explanation:
        'The starting velocity is a second piece of information. Changing it changes the future motion.',
      feedback: [
        'Correct.',
        'Try the velocity slider: both curves still start at 1, but their later positions differ.',
        'The issue is missing velocity information, not the sign of the position.',
      ],
    },
  },
  linearize: {
    title: 'Why ordinary numbers cannot do the job',
    question: 'Try to build an expression whose square is the energy relation.',
    introduction: [
      'We want energy to appear without being squared, so that its wave equation will contain only one time derivative. Dirac tried to write energy as a sum of terms proportional to momentum and mass.',
      'We will first work in one direction and choose units where mass and the speed of light are 1. The target relation is then E² = p² + 1. Can an expression as simple as E = αp + β reproduce it? The Greek letters α (“alpha”) and β (“beta”) are placeholders for coefficients we must find.',
    ],
    steps: [
      step(
        'Expand the proposed expression',
        [
          'Start with the familiar rule (a + b)² = a² + ab + ba + b². With ordinary numbers ab = ba, so the middle terms are usually combined into 2ab.',
          'For now, keep those two terms separate. Apply the rule to αp + β. We want the result to equal p² + 1 for every possible momentum p, not merely for one selected value.',
        ],
        String.raw`\begin{aligned}(\alpha p+\beta)^2={}&\alpha^2p^2\\&+(\alpha\beta+\beta\alpha)p\\&+\beta^2\end{aligned}`,
        [
          [String.raw`\alpha,\ \beta`, 'The coefficients we are trying to choose.'],
          [String.raw`p`, 'Momentum, in the simplified units used here.'],
        ],
      ),
      step(
        'Match the three kinds of term',
        [
          'The coefficient of p² must be 1, so α² must be 1. The constant part must also be 1, so β² must be 1. There is no term proportional to p in our target, so its coefficient must be zero.',
          'These requirements force ordinary real α and β to be either +1 or −1. Try the four sign combinations. Each makes the squares work, but none makes the two middle products cancel.',
        ],
        String.raw`\alpha^2=1,\qquad\beta^2=1,\qquad\alpha\beta+\beta\alpha=0`,
      ),
      step(
        'Find exactly what has to change',
        [
          'For ordinary numbers, swapping multiplication order makes no difference: αβ = βα. Adding them gives twice the same nonzero number, either +2 or −2.',
          'If we could use objects for which αβ = −βα, the middle terms would cancel. That is what we will look for in the next chapter. We are changing what the coefficients can be, while keeping the energy relation as our target.',
        ],
        String.raw`\alpha\beta=-\beta\alpha\quad\Rightarrow\quad\alpha\beta+\beta\alpha=0`,
      ),
    ],
    setup: [
      'Teal shows the required value p² + 1. Gold shows the square of your proposed expression. The two dropdowns choose α and β.',
    ],
    action: 'Keep p = 1. Try all four combinations of the coefficient signs.',
    observe:
      'The target is 2. Your proposed square gives either 4 or 0. At p = 0 the curves happen to meet, but they separate again when p changes.',
    legend:
      'Teal: p² + 1. Gold: (αp + β)². The dots compare the two values at the selected momentum.',
    example: {
      title: 'One attempt, calculated in full',
      body: [
        'Choose α = 1, β = −1 and p = 1. Our proposal gives (1 − 1)² = 0. The target gives 1² + 1 = 2. The missing cancellation is not a small numerical error.',
      ],
      tex: String.raw`(1\cdot1-1)^2=0\ne1^2+1=2`,
    },
    insight:
      'The coefficients must multiply differently when their order is reversed. Reflections will give us a concrete example.',
    limits:
      'We have used one spatial direction to expose the algebraic problem. The electron equation in three spatial directions needs four coefficients, not just the pair used here.',
    challenge: {
      prompt: 'The two curves meet at p = 0. Does that prove the proposed expression works?',
      choices: [
        'Yes; testing at rest is enough',
        'Yes, if the coefficients have opposite signs',
        'No; it has to work for every momentum',
      ],
      correct: 2,
      explanation:
        'The expressions must agree as functions of p. At zero momentum the troublesome middle term disappears accidentally.',
      feedback: [
        'Moving the momentum slider away from zero supplies a counterexample.',
        'Opposite signs change the error but do not remove it.',
        'Correct.',
      ],
    },
  },
  reflections: {
    title: 'See why multiplication order can matter',
    question: 'Two reflections provide the cancellation we were missing.',
    introduction: [
      'Take an arrow pointing from the origin to the point (1,2). Reflect it across the diagonal line y = x. Its endpoint becomes (2,1). Now reflect it across the horizontal axis: the endpoint becomes (2,−1).',
      'Reverse those two actions. First the horizontal reflection gives (1,−2). Then the diagonal reflection gives (−2,1). The two final arrows are opposites. That is the sign change we needed in the last chapter.',
    ],
    steps: [
      step(
        'Two rules for changing an arrow',
        [
          'Call the diagonal reflection S. It swaps the coordinates: (x,y) becomes (y,x). Call the horizontal reflection Z. It keeps x but reverses y: (x,y) becomes (x,−y).',
          'A matrix is a rectangular array of numbers that can encode such a rule. For a two-component column, multiply each matrix row by the column and add the products. The first row produces the new x; the second produces the new y.',
        ],
        String.raw`S\binom xy=\binom yx,\qquad Z\binom xy=\binom x{-y}`,
        [[String.raw`\binom xy`, 'The same point (x,y), written as a column.']],
      ),
      step(
        'Read the order from right to left',
        [
          'ZS means “apply S, then apply Z”. The operation nearest the starting column acts first. For (1,2), ZS gives (2,−1). SZ gives (−2,1).',
          'These are not just different answers: one is the negative of the other. This works for every starting arrow, including the zero arrow, where both results are zero.',
        ],
        String.raw`ZS\binom12=\binom2{-1},\qquad SZ\binom12=\binom{-2}1`,
      ),
      step(
        'Connect the reflections to the algebra',
        [
          'Applying the same reflection twice restores the original arrow. That is why S² and Z² are the identity matrix, I: the rule that leaves an arrow unchanged.',
          'Because the two orders produce opposite arrows, ZS + SZ is the zero transformation. We say the matrices anticommute. This is stronger than merely saying that order matters. We have now found a pair of objects with the properties that ordinary numbers could not supply.',
        ],
        String.raw`S^2=Z^2=I,\qquad ZS+SZ=0`,
        [[String.raw`I`, 'The identity: doing nothing to the input vector.']],
      ),
    ],
    setup: [
      'Pale grey is the starting arrow. Gold shows the first reflection. Teal shows the final arrow for the selected order. The pink dashed arrow shows the opposite order. Both axes use the same distance scale.',
    ],
    action:
      'Set the starting components to x = 1 and y = 2. Reveal the actions one at a time, then reverse their order.',
    observe:
      'The final endpoint changes from (2,−1) to (−2,1). Add these coordinate pairs: both coordinates cancel to zero.',
    legend:
      'Grey: starting arrow. Gold: after one reflection. Teal: after both. Pink dashed: the result of reversing the order.',
    example: {
      title: 'How one matrix multiplication works',
      body: [
        'For the diagonal reflection, the first row gives 0×1 + 1×2 = 2. The second gives 1×1 + 0×2 = 1. That is why S changes (1,2) into (2,1).',
      ],
      tex: String.raw`\begin{aligned}x_{\rm new}&=0(1)+1(2)=2\\y_{\rm new}&=1(1)+0(2)=1\end{aligned}`,
    },
    insight:
      'Matrices can make reversed products cancel. We will need this property for all the coefficients in the electron equation.',
    limits:
      'These two 2×2 matrices solve our two-coefficient example. They are not yet the full set needed for a massive electron moving in three spatial dimensions.',
    challenge: {
      prompt: 'Why do ZS and SZ add to zero?',
      choices: [
        'Each reflection turns every arrow into zero',
        'Their final arrows are opposites',
        'The two operations commute',
      ],
      correct: 1,
      explanation:
        'For every starting vector, ZS gives the negative of SZ. Adding corresponding coordinates gives zero.',
      feedback: [
        'A reflection preserves an arrow’s length; it does not generally erase it.',
        'Correct.',
        'Commuting would mean the two orders give the same result. Here they give opposite results.',
      ],
    },
  },
  uncertainty: {
    title: 'Why a localized wave needs several wavelengths',
    question: 'The uncertainty principle is about spreads in possible results.',
    introduction: [
      'The repeating wave in chapter 2 had one wavelength and extended everywhere. It gave no particular place to find the electron. To describe an electron concentrated in a region, we combine waves with different wavelengths into a wave packet.',
      'Different wavelengths correspond to different momenta. A packet tightly concentrated in position therefore needs a wider range of momenta. The two plots show this tradeoff for a particularly simple family of packets.',
    ],
    steps: [
      step(
        'Read the two bell curves',
        [
          'The left curve is a probability density for position. A tall, narrow curve concentrates the chance of finding the particle near its centre. A broad curve spreads that chance over a wider region.',
          'The right curve gives the corresponding probability density for momentum. These are two ways of describing the same prepared quantum state, not two readings of a particle’s path.',
          'We measure each curve’s spread with a standard deviation. The symbols Δx and Δp mean the position spread and momentum spread. They are widths, not changes in position or momentum during a journey.',
        ],
        String.raw`\begin{aligned}\Delta x&=1\\\Delta p&=0.5\end{aligned}`,
      ),
      step(
        'Narrow one distribution and watch the other',
        [
          'The control changes the position spread. The momentum curve is calculated from the matching wave packet, so you cannot adjust its width independently.',
          'For this Gaussian, or bell-shaped, family, the two widths multiply to ℏ/2. We use units with ℏ = 1, so that product is 0.5. Halving one width must double the other. More general quantum states can have a larger product, but not a smaller one when these variances are defined.',
        ],
        String.raw`\Delta x\,\Delta p\ge\frac\hbar2`,
        [
          [String.raw`\Delta`, 'Here this Greek letter labels a statistical spread.'],
          [String.raw`\ge`, 'Greater than or equal to.'],
        ],
      ),
      step(
        'How this connects with operations',
        [
          'Position and momentum are also represented by operators. One multiplies a wave function by x; the other differentiates it and multiplies by −iℏ. Reversing their order changes the result.',
          'The quantity xp − px is called a commutator. In the formula below the hats remind us that these symbols are operations. The nonzero result is the algebraic relation behind the position–momentum uncertainty bound. The Gaussian plots illustrate the bound; they do not prove it.',
        ],
        String.raw`\begin{aligned}[\hat x,\hat p]&=\hat x\hat p-\hat p\hat x\\&=i\hbar I\end{aligned}`,
        [],
        {
          body: 'Apply both orders to a differentiable wave ψ. The product rule gives (xψ)′ = ψ + xψ′. When we subtract the two orders, the xψ′ terms cancel and iℏψ remains. A prime denotes a derivative with respect to x.',
          tex: String.raw`x(-i\hbar\psi')-(-i\hbar(x\psi)')=i\hbar\psi`,
        },
      ),
    ],
    setup: [
      'The plots have different horizontal quantities: position on the left/top, momentum on the right/bottom. Each curve has total area 1. Change the width, not the area.',
    ],
    action: 'Set the position spread to 1, then to 0.5.',
    observe:
      'The momentum spread increases from 0.5 to 1. The narrower position curve accompanies the broader momentum curve.',
    legend:
      'Teal: position probability density. Gold: momentum probability density. These are Gaussian distributions, shown in units with ℏ = 1.',
    example: {
      title: 'Use the product to find the other spread',
      body: [
        'If Δx = 0.5, then Δp must be 1 for this family: 0.5 × 1 = 0.5. This is not about the particle being pushed by a measuring device; it is a property of the prepared wave packet.',
      ],
      tex: String.raw`\Delta x=0.5\quad\Rightarrow\quad\Delta p=\frac{0.5}{0.5}=1`,
    },
    insight:
      'Quantum mechanics already uses operations whose order matters. Matrices were therefore a plausible language for Dirac’s new coefficients.',
    limits:
      'Only minimum-uncertainty Gaussian packets are shown. Real states can have other shapes and larger uncertainty products. Neither probability curve is a hidden trajectory.',
    challenge: {
      prompt:
        'Halve the position spread in this Gaussian family. What happens to the momentum spread?',
      choices: ['It doubles', 'It also halves', 'It stays fixed'],
      correct: 0,
      explanation:
        'The product stays at 0.5 in our units. A smaller position spread requires a larger momentum spread.',
      feedback: [
        'Correct.',
        'That would make the product smaller than 0.5, below the bound.',
        'That would also make the product smaller than the bound.',
      ],
    },
  },
  matrices: {
    title: 'Build the four coefficients Dirac needed',
    question: 'The two-reflection example was only the beginning.',
    introduction: [
      'Our earlier example used one momentum direction and two coefficients. A particle moving in three-dimensional space has momentum components px, py and pz. Dirac’s expression therefore needs αx, αy and αz, plus a mass coefficient β.',
      'Each coefficient must square to the identity. Every distinct pair must cancel when its two multiplication orders are added. Four coefficients make six distinct pairs to check. The workbench does that arithmetic explicitly.',
    ],
    steps: [
      step(
        'What is being tested?',
        [
          'Recall the problem from chapter 4: squaring a sum creates unwanted mixed terms. An αxαy term comes with pxpy. An αxβ term comes with momentum times mass. None belongs in the required energy relation.',
          'To remove a mixed term, we need AB + BA = 0 for the corresponding pair A and B. Here A and B are temporary names for whichever two coefficients you select. A zero matrix has zero in every position; it sends every input column to zero.',
        ],
        String.raw`A^2=B^2=I,\qquad AB+BA=0`,
        [
          [String.raw`A,\ B`, 'Two selected coefficient matrices.'],
          [String.raw`I`, 'The identity matrix, with 1s on its diagonal and 0s elsewhere.'],
        ],
      ),
      step(
        'Why the small attempt fails',
        [
          'The first option uses 2×2 matrices: two rows and two columns. Three of them form the Pauli set. They square to identity and anticommute with one another. We try identity itself as the fourth coefficient.',
          'But multiplying any matrix A by identity leaves A unchanged, in either order. Therefore AI + IA = 2A, not zero. The readout shows only three of the six pairs passing. Passing the square test alone is not enough.',
        ],
        String.raw`AI+IA=A+A=2A\ne0`,
      ),
      step(
        'The 4×4 set passes all six tests',
        [
          'Switch to four rows and columns. The selected coefficients change, and all six pair checks pass. Open the two products to compare their entries: for a passing pair, every entry of AB is cancelled by the matching entry of BA.',
          'There is a systematic pattern behind this set. Each α matrix contains copies of a Pauli matrix in two off-diagonal 2×2 blocks; β contains a positive identity block and a negative identity block. We do not need to memorize those entries. Their role is to make the squared equation return the correct energy relation.',
        ],
        String.raw`\begin{aligned}H^2={}&(c^2p_x^2+c^2p_y^2\\&+c^2p_z^2+m^2c^4)I_4\end{aligned}`,
        [
          [String.raw`H`, 'The matrix expression for energy that we are constructing.'],
          [String.raw`I_4`, 'The 4×4 identity matrix.'],
        ],
        {
          body: 'For completeness, the block construction is written below. Each σi is one of the three Pauli matrices; I₂ is 2×2 identity. Each block is a 2×2 table, so the complete matrix has four rows and columns. A full proof that a 2×2 representation cannot satisfy all four coefficient conditions is beyond this example; the workbench verifies that the displayed 4×4 set does satisfy them.',
          tex: String.raw`\alpha_i=\begin{pmatrix}0&\sigma_i\\\sigma_i&0\end{pmatrix},\qquad\beta=\begin{pmatrix}I_2&0\\0&-I_2\end{pmatrix}`,
        },
      ),
    ],
    setup: [
      'A matrix is a table of numbers, and multiplication combines rows from the first table with columns from the second. The two top panels show your selected coefficients. The result panel adds the two possible product orders.',
    ],
    action:
      'Start with “2 × 2 attempt” and select a pair involving β. Then switch to “4 × 4 Dirac set” and check the other pairs.',
    observe:
      'The small attempt leaves nonzero entries. The 4×4 set gives a zero matrix for every distinct pair, and all four coefficients still square to identity.',
    legend:
      'The symbol i in an entry is the imaginary unit, with i² = −1. Open “AB and BA” to see the products before they are added.',
    example: {
      title: 'Count the checks',
      body: [
        'With four coefficients, choose any two without counting the reverse order again: xy, xz, xβ, yz, yβ and zβ. That is six checks. The “6 / 6” readout means every one of those pairs cancels.',
      ],
      tex: String.raw`\binom42=\frac{4\cdot3}{2}=6`,
    },
    insight:
      'The 4×4 coefficients give Dirac a first-order expression whose square reproduces the relativistic energy relation.',
    limits:
      'This is one standard representation of the Dirac matrices. Other choices of entries can describe the same physics. A rigorous proof of the minimum matrix size is beyond this workbench.',
    challenge: {
      prompt: 'In the 2×2 attempt, β = I squares correctly. Why is that not enough?',
      choices: [
        'The matrices need more zero entries',
        'Identity changes the length of the input',
        'The mixed products with β still fail to cancel',
      ],
      correct: 2,
      explanation:
        'AI + IA is 2A, not zero. Every square condition and every mixed-pair condition must hold.',
      feedback: [
        'The number of zero entries is not the test. The product identities are.',
        'Identity leaves every input unchanged.',
        'Correct.',
      ],
    },
  },
  spin: {
    title: 'Why does the wave function now have four components?',
    question: 'The larger matrices change what the equation can describe.',
    introduction: [
      'A 4×4 matrix acts on a column with four entries. Dirac’s wave function therefore needs four complex components rather than the single complex component we used for the simple wave earlier.',
      'The equation also describes electron spin. Spin is intrinsic angular momentum: a property of the electron, not an ordinary ball spinning about an axle. For a chosen measurement direction, its two possible projections are called spin up and spin down.',
    ],
    steps: [
      step(
        'Four amplitudes, not four separate particles',
        [
          'Write the components as ψ₁, ψ₂, ψ₃ and ψ₄. Together they form one state. A column like this, with the transformation rules required by relativity, is called a spinor.',
          'The bars in the experiment show the squared magnitudes of these four components for a selected free mode. A mode is a solution with a definite momentum and energy. The bars add to 1 because we have normalized this component column.',
        ],
        String.raw`\begin{aligned}\Psi&=\begin{pmatrix}\psi_1\\\psi_2\\\psi_3\\\psi_4\end{pmatrix}\\\sum_{j=1}^4|\psi_j|^2&=1\end{aligned}`,
        [
          [
            String.raw`\Psi`,
            'The complete four-component amplitude, written with a capital Greek psi.',
          ],
          [String.raw`\sum`, 'Add the listed terms; here, add all four squared magnitudes.'],
        ],
      ),
      step(
        'Look at the particle at rest',
        [
          'At zero momentum, only the mass term in the energy matrix remains. Its diagonal entries are +1, +1, −1 and −1, multiplied by mc². Thus there are two modes at the positive rest energy and two at the negative rest energy.',
          'The two modes at each energy have opposite spin projections. For this free particle, changing spin does not change its energy. An external interaction is needed to distinguish the two spin orientations energetically.',
        ],
        String.raw`\begin{aligned}E_+&=mc^2\\E_-&=-mc^2\end{aligned}`,
      ),
      step(
        'Moving mixes the components',
        [
          'Increase the momentum. More than one component can now have a nonzero weight. This is why it is misleading to label each component permanently as an individual electron or positron.',
          'Dirac’s equation connects these components through first derivatives in time and space. It explains electron spin and its magnetic behaviour. In atoms, the interaction between spin and orbital motion contributes to fine structure: small splittings in spectral energies. Our free-particle bars do not calculate those atomic splittings.',
        ],
        String.raw`E_\pm=\pm\sqrt{m^2c^4+c^2p_z^2}`,
        [[String.raw`p_z`, 'Momentum along the chosen z direction in this experiment.']],
        {
          body: 'The completed free-electron equation is below. The dot means sum the three spatial directions. The α matrices multiply the spatial derivatives, and β multiplies the mass term. Each term acts on the four-component column Ψ.',
          tex: String.raw`i\hbar\partial_t\Psi=\left(-i\hbar c\boldsymbol\alpha\cdot\nabla+\beta mc^2\right)\Psi`,
        },
      ),
    ],
    setup: [
      'Choose an energy sign and a spin projection. The bars show the corresponding four-component solution, with momentum restricted to the z direction. The diagram at the right groups the two spin modes at each energy.',
    ],
    action: 'Start at rest. Flip the spin, then increase momentum to 2.',
    observe:
      'At rest, changing spin moves the weight to another component but leaves the energy unchanged. With motion, the weight is shared between components. The total weight remains 1.',
    legend:
      'The bars are component weights in one mathematical representation. They are not four particles or four places an electron might be.',
    example: {
      title: 'Two spin choices at the same energy',
      body: [
        'Use m = c = 1 and momentum pz = 2. Both positive-energy spin choices have energy √(1 + 2²) = √5, about 2.2361. Flipping spin does not change that number.',
      ],
      tex: String.raw`E=\sqrt{1+2^2}=\sqrt5\approx2.2361`,
    },
    insight:
      'Spin follows from the relativistic equation, but so do the negative-energy modes. We still need to interpret those modes.',
    limits:
      'These are free modes, not localized electrons or bound atomic states. Component weights depend on the chosen matrix representation. The negative eigenvalue shown is not a detected positron’s physical energy.',
    challenge: {
      prompt:
        'At the same momentum, flip the spin of the free electron in this experiment. What happens to its energy?',
      choices: ['It stays the same', 'It doubles', 'It changes sign'],
      correct: 0,
      explanation:
        'The free equation gives the two spin choices the same energy. Their degeneracy can be affected by additional interactions.',
      feedback: [
        'Correct.',
        'Compare the energy readout before and after flipping spin.',
        'The energy-sign selector is separate from the spin selector.',
      ],
    },
  },
  sea: {
    title: 'How can a missing electron look positively charged?',
    question: 'Understand the historical “Dirac sea” as bookkeeping.',
    introduction: [
      'The negative-energy solutions raised a stability problem. If an electron could keep moving into states with lower and lower energy while releasing the difference, why would ordinary matter remain stable?',
      'Dirac explored a filled reference state: suppose every negative-energy electron state is already occupied. The exclusion principle says identical electrons cannot share the same complete quantum state. Filling the destinations would prevent further falls into them.',
    ],
    steps: [
      step(
        'What an occupied state means',
        [
          'Each dot in this diagram represents a possible electron state, not a small container in physical space. A filled dot means the state is occupied. An empty circle means it is available.',
          'The negative rows represent negative energies. There are only a few rows in our sketch, but Dirac’s historical proposal imagined all negative-energy states filled. This was an attempt to interpret his equation; modern quantum field theory does not require a literal material sea.',
        ],
        String.raw`n_s=0\ \text{or}\ 1`,
        [[String.raw`n_s`, 'The number of electrons occupying a particular complete state s.']],
      ),
      step(
        'Subtract a negative charge',
        [
          'An electron has charge −e, where e is the positive magnitude of its charge. Removing one electron therefore increases the charge relative to the filled reference by +e.',
          'The vacancy has not gained a new positively charged object inside it. It behaves as a positive change compared with the chosen reference. A vacancy in a filled system can be treated as an excitation in its own right.',
        ],
        String.raw`\Delta Q=0-(-e)=+e`,
        [[String.raw`\Delta Q`, 'The change in charge compared with the filled reference.']],
      ),
      step(
        'The energy subtraction works the same way',
        [
          'Take an occupied state with energy −1 in our units. Remove its electron. That contribution changes from −1 to 0, an increase of +1.',
          'The hole therefore has both positive relative charge and positive relative energy. This helped Dirac interpret the new particle, later identified as the positron. Filling the vacancy again reverses both changes. Later field theory provides a description using positive-energy electron and positron excitations without an infinite sea.',
        ],
        String.raw`\Delta E=0-(-1)=+1`,
      ),
    ],
    setup: [
      'Every negative-energy state shown begins occupied. The removal control makes one hole in the level at −1. Here e is the positive magnitude of the electron’s charge, so “+1e” means an increase of one such unit. The readouts count changes relative to the filled reference, not an infinite absolute energy or charge.',
    ],
    action: 'Switch from the filled reference to “Remove one electron”.',
    observe:
      'A hole appears. The relative charge changes by +e and the relative energy by +1. Switch back to fill it again.',
    legend:
      'Filled dots: occupied states. Empty circles: available states. The outlined hole is one missing negative-energy electron.',
    example: {
      title: 'Removing something negative increases the total',
      body: [
        'Suppose a sum includes −1. Erasing that term increases the sum by 1. Removing an electron of charge −e uses the same arithmetic. This is the entire sign calculation behind the positive charge of the hole.',
      ],
      tex: String.raw`\text{new total}-\text{old total}=0-(-1)=1`,
    },
    insight:
      'A hole in the historical filled reference carries the charge and energy changes expected of a positron.',
    limits:
      'The finite diagram explains the signs in a historical interpretation. It is not an image of today’s quantum vacuum. Semiconductor holes provide a related bookkeeping idea in a different physical system.',
    challenge: {
      prompt:
        'Remove one electron of charge −e from a filled reference. By how much does the charge change?',
      choices: ['−e', 'It does not change', '+e'],
      correct: 2,
      explanation:
        'The change is 0 − (−e) = +e. Removing a negative contribution increases the charge.',
      feedback: [
        'That would be the change when adding an electron, rather than removing one.',
        'Removing a charged particle changes the charge relative to the reference.',
        'Correct.',
      ],
    },
  },
  tracks: {
    title: 'How a lead plate helped identify the positron',
    question: 'A curved track needs a direction before it tells us the charge.',
    introduction: [
      'A cloud chamber makes the paths of charged particles visible as tracks of droplets. In a magnetic field, those tracks curve. Carl Anderson observed tracks in 1932 that pointed to a light, positively charged particle: the positron.',
      'But a curved line alone is ambiguous. A positive particle going one way can trace the same sort of bend as a negative particle going the other way. Anderson needed to determine which way the particle travelled. A lead plate supplied an additional clue.',
    ],
    steps: [
      step(
        'Why the path curves',
        [
          'A magnetic field exerts a sideways force on a moving charge. Reversing the charge reverses that force; reversing the travel direction does so too. The visible bending sense therefore depends on both signs.',
          'In a uniform field, for motion perpendicular to it, the radius of curvature is momentum divided by charge magnitude and field strength. Higher momentum makes a broader bend. Lower momentum makes a tighter bend.',
        ],
        String.raw`r=\frac{p}{|q|B}`,
        [
          [String.raw`r`, 'The radius of the circular track.'],
          [String.raw`p`, 'The particle’s momentum.'],
          [String.raw`|q|`, 'The magnitude of its electric charge, ignoring the sign.'],
          [String.raw`B`, 'Magnetic-field strength.'],
        ],
      ),
      step(
        'Find the outgoing side of the plate',
        [
          'The particle loses momentum while passing through the lead. Its outgoing radius is therefore smaller than its incoming radius. In the schematic, the tighter-curving half identifies the side after the crossing.',
          'Select upward travel: the upper half is after the plate. Select downward travel: the lower half is after the plate. You can now infer the travel direction from the momentum-loss clue, rather than guessing it from the curve.',
        ],
        String.raw`p_{\rm after}<p_{\rm before}\quad\Rightarrow\quad r_{\rm after}<r_{\rm before}`,
      ),
      step(
        'Use direction and curvature together',
        [
          'Once the direction is known, the known magnetic field and bending sense determine the sign of the charge. That still does not establish the mass.',
          'The historical identification also used how the particle passed through matter to distinguish it from a proton. Its positive charge and electron-like mass were the important combination. The experiment supplied evidence for the antiparticle that the theory had suggested.',
        ],
        '',
      ),
    ],
    setup: [
      'The magnetic field points into the screen. Gold is the incoming part of the track; teal is the part after the lead plate. The directional arrow is shown so you can check your inference.',
    ],
    action:
      'Compare upward and downward travel. In each case, locate the smaller-radius arc before looking at the direction label.',
    observe:
      'The smaller radius is always on the outgoing side. Changing the charge reverses the bending direction without changing these two radius magnitudes.',
    legend:
      'An original schematic, not Anderson’s photograph. The grey horizontal strip is the lead plate. Crosses mark a magnetic field pointing into the page.',
    example: {
      title: 'Use a momentum loss to predict the bend',
      body: [
        'Suppose the momentum falls from 2 to 1.2 in our units while field strength and charge magnitude remain fixed at 1. The radius falls from 2 to 1.2 too. The tighter bend must be after the plate.',
      ],
      tex: String.raw`r_{\rm before}=2,\qquad r_{\rm after}=1.2`,
    },
    insight:
      'The lead plate helps establish direction; direction and curvature then establish charge. Additional evidence is needed for mass.',
    limits:
      'The sketch uses circular arcs with an abrupt momentum loss. Real tracks scatter and lose energy continuously. The radius alone cannot measure a particle’s mass. The actual historical photograph is linked under Sources.',
    challenge: {
      prompt:
        'The travel direction is unknown. Can a track’s curvature alone establish that the charge is positive?',
      choices: [
        'Yes, in every case',
        'No; a negative particle travelling the other way can imitate the bend',
        'Only when the track forms a full circle',
      ],
      correct: 1,
      explanation:
        'You need the direction as well as the bending sense. Momentum loss in the plate supplies a direction clue.',
      feedback: [
        'Reverse both the charge and travel direction: the bending clue is ambiguous.',
        'Correct.',
        'A full circle does not by itself reveal which way it was traversed.',
      ],
    },
  },
  time: {
    title: 'What does “backwards in time” mean here?',
    question: 'A diagram convention is not a particle sending signals into the past.',
    introduction: [
      'Experiments detect positrons with positive mass and positive energy. So the negative-energy solutions cannot simply mean that a detector sees particles carrying unlimited negative energy.',
      'A later interpretation, associated with Stueckelberg and Feynman, connects a reversed electron line with a forward-moving positron. We will separate three things: a sign in a wave’s phase, an arrow in a diagram, and what a detector measures.',
    ],
    steps: [
      step(
        'Draw time as an axis',
        [
          'In this diagram, upward means later time. Sideways means position in space. A line joins events at which the particle is at particular positions and times. Move the time control to highlight different events along that line.',
          'The small line arrow does not automatically show the direction in which the detector’s clock runs. For a positron line, the conventional fermion arrow is opposite to its forward-time motion. That is a notation for orientation in the calculation.',
        ],
        '',
      ),
      step(
        'See what a sign change does to a wave',
        [
          'Chapter 2 used a turning complex arrow to represent an amplitude. Its time-dependent factor can be written e^(−iEt/ℏ). A negative E reverses the direction of its phase rotation. Reversing the time parameter also reverses that rotation.',
          'The equality below makes this sign comparison explicit. It is a useful hint for the interpretation, not a complete proof that replacing time by −time turns an electron into a positron. The full theory must also account for the spinor and charge.',
        ],
        String.raw`e^{-i(-\varepsilon)t/\hbar}=e^{-i\varepsilon(-t)/\hbar}`,
        [
          [
            String.raw`\varepsilon`,
            'A positive energy magnitude; the minus sign is shown separately.',
          ],
        ],
      ),
      step(
        'What is physically detected?',
        [
          'In the modern quantum-field description, both electrons and positrons have positive energy. A field is described throughout space; particles correspond to particular changes in that field. The negative-frequency part of the field has a role in creating antiparticles. That interpretation removes the need for a literal sea of negative-energy material.',
          'Feynman diagrams organize calculations of interaction probabilities. Their arrows help track the oriented particle lines; they are not photographs of particles taking literal journeys into yesterday. The positron arriving in a detector is observed forward in laboratory time.',
        ],
        String.raw`\begin{aligned}E_{\rm electron}&>0\\E_{\rm positron}&>0\end{aligned}`,
        [],
        {
          body: 'This schematic writes one electron-removal term and one positron-creation term of the Dirac field. b removes an electron, d† creates a positron, and u and v are mode spinors. Momentum integrals and spin sums have been suppressed. It is optional notation for the interpretation described in words above.',
          tex: String.raw`\hat\Psi\sim\hat b\,u\,e^{-ip\cdot x/\hbar}+\hat d^\dagger v\,e^{+ip\cdot x/\hbar}`,
        },
      ),
    ],
    setup: [
      'Read the line upward to follow increasing coordinate time. The arrow on the line points the opposite way. The selector changes which description of the same oriented line is highlighted.',
    ],
    action: 'Move the time control from −2 to +2, then switch the description.',
    observe:
      'The highlighted event moves upward as time increases. Changing the description does not change the detector’s energy sign or create a second path through the diagram.',
    legend:
      'Vertical axis: coordinate time. Horizontal axis: position. Pink dot: selected event. Gold arrow: the fermion-line orientation convention.',
    example: {
      title: 'Two minus signs give the same phase',
      body: [
        'Set ε = ℏ = 1 and t = 1. The negative-energy time factor has exponent −i×(−1)×1 = +i. A positive energy with reversed parameter −t has the same exponent. This equality concerns a mathematical phase, not a clock reading in a detector.',
      ],
      tex: String.raw`-i(-1)(1)=-i(1)(-1)=+i`,
    },
    insight:
      'Negative-frequency solutions are part of the description of antiparticles. Observed positrons still have positive energy and progress forward in laboratory time.',
    limits:
      'This diagram explains an orientation convention. It does not derive a relativistic propagator or identify charge conjugation with a simple time reversal. The full field-theory calculation is optional further study.',
    challenge: {
      prompt:
        'A positron line’s arrow points against the increasing-time direction. What can we conclude?',
      choices: [
        'It is a diagram convention; the detected positron still has positive energy',
        'The particle can send a message into yesterday',
        'Its rest mass is negative',
      ],
      correct: 0,
      explanation:
        'The arrow describes the oriented fermion line in a calculation. It is not evidence of a negative-energy or backwards-signalling positron.',
      feedback: [
        'Correct.',
        'A reversed diagram arrow does not provide a mechanism for sending information to the past.',
        'A positron has the same positive rest mass as an electron.',
      ],
    },
  },
  universe: {
    title: 'Why is any matter left in the universe?',
    question: 'Explaining antiparticles leaves another question unanswered.',
    introduction: [
      'An electron and its antiparticle, a positron, can annihilate. The initial particles disappear and their energy and momentum are carried by the products. One important channel produces two photons, the particles of light.',
      'The universe contains much more matter than antimatter. The existence of antiparticles does not explain that imbalance. To see the distinction, first balance one electron–positron event, then count what happens when matched pairs disappear.',
    ],
    steps: [
      step(
        'Keep track of energy and momentum',
        [
          'The upper sketch considers an electron and positron with equal and opposite momenta. Their total momentum is zero. After annihilation, two photons can carry equal energies in opposite directions, keeping total momentum zero.',
          'At rest, the pair starts with total energy 2mc², so each photon in this two-photon channel carries mc². For an electron this is about 511 keV, a unit of energy. Adding opposite incoming momenta increases the energy each photon carries.',
        ],
        String.raw`e^-+e^+\longrightarrow\gamma+\gamma`,
        [
          [
            String.raw`e^-,\ e^+`,
            'An electron and a positron. The superscripts show the charge signs.',
          ],
          [String.raw`\gamma`, 'A photon, written with the Greek letter gamma.'],
        ],
      ),
      step(
        'Removing matched pairs preserves the difference',
        [
          'Imagine 100 matter particles and 100 antimatter particles, plus one extra matter particle. Remove 100 matched pairs. There is one matter particle left.',
          'Now start with exactly 100 of each and remove the same number of pairs. Nothing is left. Pair removal preserves the original difference because it subtracts the same number from both sides. It cannot generate an excess by itself.',
        ],
        String.raw`(N_m-n)-(N_a-n)=N_m-N_a`,
        [
          [String.raw`N_m,\ N_a`, 'The starting matter and antimatter counts.'],
          [String.raw`n`, 'The number of matched pairs removed.'],
        ],
      ),
      step(
        'The slider chooses an imbalance; it does not explain its origin',
        [
          'The lower experiment lets you choose an initial matter excess. It then shows what survives pair removal. This is accounting, not a physical explanation for creating that excess.',
          'The early-universe imbalance is often summarized as roughly one extra matter particle for a billion antiparticles. We enlarge it enormously here so that the surviving bar is visible. Explaining how the cosmic imbalance arose requires additional physics; the free Dirac equation and our counting experiment do not answer that question.',
        ],
        '',
      ),
    ],
    setup: [
      'The top sketch is a single electron–positron annihilation in a frame where their total momentum is zero. The lower bars are a separate counting example with 100 matched pairs and a chosen number of extra matter particles.',
    ],
    action:
      'Choose “Perfectly balanced population”. Then choose “A small excess survives”. In each case, move the pair-removal fraction from 0 to 1.',
    observe:
      'An initially balanced population leaves no excess. If you begin with one extra matter particle, that one remains after every available pair has been removed.',
    legend:
      'Upper: the two-photon annihilation channel. Lower teal: matter count. Lower pink: antimatter count. The displayed excess is much larger than the estimated cosmic imbalance.',
    example: {
      title: 'Count one survivor',
      body: [
        'Start with 101 matter particles and 100 antimatter particles. Removing 100 pairs leaves 1 and 0. The difference was 1 at the start and is still 1 at the end.',
      ],
      tex: String.raw`101-100=1,\qquad100-100=0`,
    },
    insight:
      'The theory explains why positrons belong in our description of nature. It does not by itself explain why the universe contains so much more matter than antimatter.',
    limits:
      'The upper model shows one annihilation channel, not every particle–antiparticle reaction. The inverse two-photon process can create a pair if the combined invariant energy is large enough. The lower count model does not include expansion, reaction rates or a mechanism for producing cosmic asymmetry.',
    challenge: {
      prompt:
        'Start with equal matter and antimatter counts and remove only matched pairs. Can this create a matter excess?',
      choices: [
        'Yes, if enough pairs disappear',
        'Yes, because antimatter has negative mass',
        'No; the difference stays zero',
      ],
      correct: 2,
      explanation:
        'Every removal subtracts one from each count. Starting from a difference of zero, the difference remains zero.',
      feedback: [
        'The number of removals does not change the difference between the counts.',
        'Antimatter does not have negative mass.',
        'Correct.',
      ],
    },
  },
};

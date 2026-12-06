import { solutions, type Solution } from './solutions';

export interface Stage {
  reviewQuestion: string;
  question: string;
  why: string;
  tasks: string[];
  sources: string[];
  check: string;
  solution: Solution;
}

export const stages: Record<string, Stage> = {
  planet: {
    reviewQuestion:
      'How does a brightness dip give a radius ratio and how do you turn it into a radius?',
    question: 'How large is the shadow?',
    why: 'A telescope can record a star getting dimmer even when it cannot resolve the planet crossing its face. Try to recover a size from that single measurement.',
    tasks: [
      'Draw a bright disk and shade a smaller disk inside it. Suppose every patch of the star gives off the same light per unit area. Half the disk covered would mean half the light lost. The same reasoning works for a much smaller shadow.',
      'Open Figure 2 of the paper. The dots are measurements grouped into five-minute intervals. The curves are predictions for different planet sizes. Cover the caption and predict which curve belongs to the largest planet. Then check the caption.',
      'During the rest of this block, read the abstract and compare the two nights in Figure 1. Sketch the dip from memory. Repeat the calculation with a fresh percentage.',
    ],
    sources: ['transit'],
    check:
      'Suppose the star’s estimated radius increases by 10% tomorrow. The brightness measurements stay the same. What changes?',
    solution: solutions.planet,
  },
  noise: {
    reviewQuestion: 'How can you test whether a choice of baseline changes your estimated depth?',
    question: 'Could the dip be a measurement effect?',
    why: 'Real stars flicker in telescope images even on a clear night. Comparing a target with nearby stars helps tell a dimming target from a change that affects the whole image.',
    tasks: [
      'Open NASA’s Beginner Tutorial with sample data. This is a separate observation for practicing the method. Follow one set of images through to a plot of brightness against time.',
      'On the resulting relative-brightness plot, pick several points outside transit and average them for your baseline. Average several near the flat bottom. Subtract the bottom from the baseline, then divide by the baseline. Compare your depth with the fitted result.',
      'Choose a different stretch outside the transit and repeat. Save your labelled plot, both baseline choices and the resulting depths. For practice, keep the bottom at 990 counts. With a baseline of 1,000 the depth is 10/1,000 = 1%. With a baseline of 1,002 the depth is 12/1,002, about 1.2%. Apply the same comparison to your measurements.',
    ],
    sources: ['lab'],
    check:
      'Can another reader reproduce your depth from the points you marked? Why might it differ from the fitted depth?',
    solution: solutions.noise,
  },
  sensitivity: {
    reviewQuestion: 'How does a 2% relative increase in transit depth affect the radius estimate?',
    question: 'Does a 2% error in the dip mean a 2% error in size?',
    why: 'The paper reports a radius with an uncertainty. To understand that uncertainty, first isolate the effect of one uncertain input. Keep the stellar size fixed.',
    tasks: [
      'Start with a depth of 1%. Increase it by 2% of itself. The new depth is 1.02%, or 0.0102 as a fraction. Compare the square roots of 0.01 and 0.0102 on a calculator.',
      'Call the depth d and the radius ratio r. From r = √d, the derivative is 1/(2√d). Multiply by a small change in d to estimate the change in r. Dividing by r gives the fractional change in radius, approximately half the fractional change in depth.',
      'For the small change, √0.0102 / √0.01 is about 1.00995. A radius estimate that was 100 units becomes about 101 units. Try a much larger change, from 1% depth to 4%. Compare the derivative prediction to the exact square roots. Use the MIT rate-of-change exercises if the approximation feels mysterious.',
    ],
    sources: ['calc'],
    check:
      'Give a calculator estimate and a derivative estimate for increasing the depth from 1% to 1.02%. State what you held fixed.',
    solution: solutions.sensitivity,
  },
  carbon: {
    reviewQuestion:
      'Which part of the mass spectrum supports the carbon count, and why could two shapes give that same result?',
    question: 'Can weighing a molecule tell you its shape?',
    why: 'A molecule with sixty carbon atoms might form a chain, a sheet or a closed cage. The question is how far the measurement lets us choose between those pictures.',
    tasks: [
      'Open Figure 3 on page 163 of Kroto and colleagues. The panels show carbon clusters made under different conditions. A mass spectrometer sorts charged clusters by mass per unit charge. For clusters with the same charge, heavier clusters appear at different positions. Peak height records the detected signal there.',
      'Find 60 carbon atoms on the horizontal axis. Compare the peak there in the bottom and top panels. Read the caption for what the team changed between runs. Write one sentence about what stands out under those conditions.',
      'Sketch two arrangements of the same sixty atoms. Both have the same mass. Read the proposed cage structure and identify the extra reasoning about carbon bonding that motivated it.',
    ],
    sources: ['cage'],
    check:
      'Annotate the figure. Which mark supports the atom count? What further observation would help distinguish structures with the same mass?',
    solution: solutions.carbon,
  },
  proof: {
    reviewQuestion: 'Why count corners, edges and faces to constrain the number of pentagons?',
    question: 'How many pentagons must a closed carbon cage have?',
    why: 'The chemists proposed a closed surface. Geometry lets us test a consequence of that proposal even before we know whether nature actually made it.',
    tasks: [
      'Draw a cube. Count its corners V, edges E and faces F. Check Euler’s relation V − E + F = 2 with 8 − 12 + 6. The cube lets you check exactly what each letter counts before using the same relation on a cage whose face count is unknown. We will use this theorem for a closed polyhedral surface with the topology of a sphere.',
      'Consider a cage with exactly three edges at each corner. Count edge ends two ways to get 3V = 2E. Call the numbers of pentagons and hexagons P and H. Counting face boundaries gives 5P + 6H = 2E because two faces share each edge. The total number of faces is P + H.',
      'Substitute V = 2E/3 and F = P + H into Euler’s relation. Multiply by six to get −2E + 6P + 6H = 12. Replace 2E with 5P + 6H. The left side becomes −5P − 6H + 6P + 6H, which is just P. So P = 12 exactly, regardless of how many hexagons there are. Now write a one-page assessment of the experimental and mathematical arguments together.',
    ],
    sources: ['cage'],
    check:
      'Derive the required pentagon count on a blank page. Which counting equation changes if you allow square faces?',
    solution: solutions.proof,
  },
  foundations: {
    reviewQuestion: 'How do you use two training readings to predict a third concentration?',
    question: 'Can you predict a concentration you have not measured?',
    why: 'A discharging capacitor loses voltage fastest when its voltage is high. A first-order reaction consumes a fixed fraction of the remaining reactant per unit time. Your electronics background gives you a way into chemical kinetics.',
    tasks: [
      'Work through functions, single-variable calculus and introductory probability alongside forces, energy and motion. Use MIT problems with solutions. Advance when you can solve a fresh problem unaided a week later.',
      'Give chemistry a sustained block on bonding, energy, equilibrium and reaction rates. In the MIT chemistry resource index, use the kinetics problem sets. Work from a concentration-versus-time table and reserve its last reading before fitting.',
      'For first-order decay, two readings separated by time t give the rate constant k = ln(initial concentration / later concentration) / t. Use it to predict the reserved reading by multiplying the initial concentration by exp(−k × elapsed time). Practice with 8 mmol/L initially and 4 mmol/L at 10 minutes. Then k = ln(2)/10 ≈ 0.0693 per minute. One more ten-minute interval should halve 4 to 2 mmol/L. Compare the prediction with the withheld measurement in your dataset.',
    ],
    sources: ['courses', 'chem'],
    check:
      'Could someone recover your rate and held-out prediction using the measurements and times you recorded?',
    solution: solutions.foundations,
  },
  spectrum: {
    reviewQuestion: 'How does absorption make a gas visible in a transit spectrum?',
    question: 'Why would one planet cast a deeper shadow at one wavelength?',
    why: 'An orbiting planet blocks some starlight. More starlight passes through the thin ring of gas around its edge. If molecules absorb light there, less of it reaches the telescope. Compare each wavelength with its own before-transit reading. In a practice example, 98 out of every 100 light units get through at one wavelength and 97 at the next. The fractions blocked are 2% and 3%. A transit spectrum plots these blocked fractions against wavelength, so extra absorption appears as a peak. A laboratory spectrum gives the wavelengths that a known gas absorbs. For WASP-39b the team saw a broad peak near 4.3 micrometres, where carbon dioxide absorbs infrared light. The matching position and shape are how the gas reveals itself in the telescope readings.',
    tasks: [
      'Study linear algebra, differential equations, waves, molecular vibrations and statistical inference. Return to the JWST paper and sketch its measured transit depth against wavelength. Locate the feature near 4.3 micrometres. Compare it with the predicted carbon dioxide signature and the measurement uncertainties.',
      'Write down the distinction between identifying a gas and estimating its abundance. Identify one assumption in the atmospheric model, and inspect how the paper tests the identification.',
      'Read Calkin and Wilf in parallel. Draw their fraction tree through three levels. For a fraction in lowest terms, try finding its parent by subtracting the smaller of numerator and denominator from the larger. Explain why repeatedly moving upward reaches 1/1 and why the parent is unique.',
    ],
    sources: ['webb', 'rationals', 'courses'],
    check:
      'Explain the spectral feature to a skeptical reader. Separately, prove why every positive rational in lowest terms occurs exactly once in the tree.',
    solution: solutions.spectrum,
  },
  dyson: {
    reviewQuestion:
      'What kind of infrared emission did the galaxy survey constrain, and why does temperature matter?',
    question: 'What would a search for waste heat actually rule out?',
    why: 'Dyson proposed looking for starlight absorbed and reradiated as heat. Dust does this naturally. An infrared excess is a reason to investigate an object, and its interpretation depends on which alternatives survive.',
    tasks: [
      'Study thermal radiation, optics, measurement uncertainty and model comparison. Read Dyson’s short proposal. Sketch how changing the temperature shifts the wavelengths at which waste heat would be brightest.',
      'Read the Griffith survey next. It searches on the scale of galaxies. In their sample of roughly 100,000 galaxies, the authors found none consistent with converting more than 85% of starlight into mid-infrared waste heat under their model. The 85% limit assumes the waste heat would show up in WISE’s mid-infrared bands. A warm surface at 300 kelvins radiates most strongly near 10 micrometres. A colder surface at 30 kelvins peaks near 97 micrometres, well beyond WISE’s longest band near 22 micrometres. The colder case needs longer-wavelength data to set a comparable limit. Trace one quantitative limit to the figure or table used to derive it.',
      'Write a two-page memo with that calculation, the systems the survey could detect, a natural explanation for excess emission and a follow-up observation that would help distinguish explanations. Ask a researcher or subject reading group to challenge it and revise the conclusion.',
    ],
    sources: ['dyson', 'wise'],
    check: 'If the hypothetical heat were much colder, would your chosen survey limit still apply?',
    solution: solutions.dyson,
  },
  beyond: {
    reviewQuestion:
      'How do you pick a course and find out if it helped you read a paper independently?',
    question: 'Which tools take you from observations to fundamental physics?',
    why: 'Circle a claim in your notes that you can repeat but cannot derive. Write down what you would need to predict to convince yourself you understand it. Choose the course whose exercises teach that missing step. After the transit paper, mine would be “Why does carbon dioxide absorb this wavelength?” That gives me a reason to study molecular energy levels. Predicting a different line before looking up its measured wavelength would tell me whether the course helped.',
    tasks: [
      'For fundamental physics, take advanced mechanics, electromagnetism, thermodynamics and statistical mechanics, quantum mechanics, then relativity and cosmology. Take one course at a time, including its problems and exams.',
      'For example, if a paper explains an absorption line using energy levels and you cannot predict the line’s wavelength, study quantum mechanics, then try predicting a second line unaided. Keep one paper beside each course. Choose a specific result at the outset, then return after the course to derive it, identify its assumptions and explain which observation could distinguish it from another model.',
      'After each course, try an unfamiliar paper without a guide. Give a short talk, invite objections, and record which changed your view. Apply the same cycle if your next specialty becomes pure mathematics or chemistry.',
    ],
    sources: ['courses'],
    check:
      'Can you identify a question from your own work that justifies spending the next several months on a course?',
    solution: solutions.beyond,
  },
};

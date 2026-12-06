// Each group answers a specific prompt. A formula is a separate, typeset line.
interface WorkedAnswer {
  parts: { question: string; steps: (string | { formula: string })[] }[];
  concepts: [name: string, explanation: string][];
}

export const solutions = {
  planet: {
    parts: [
      {
        question: 'What size gives the 1% dip?',
        steps: [
          'At the slider’s starting setting, the telescope receives 9,900 of its usual 10,000 light units. The planet has hidden 100 units. Dividing by the original 10,000 gives 0.01, or one hundredth of the star’s light.',
          'Picture a star with a radius of 10 squares on graph paper. Try a planet with a radius of 1 square. Its disk is one tenth as wide and one tenth as tall as the star’s disk. Its area is therefore one hundredth as large. That disk would produce exactly the measured dip.',
          'To work backward, let r be the planet’s radius divided by the star’s radius. We need the positive number that gives 0.01 when multiplied by itself.',
          { formula: String.raw`r^2=0.01 \quad\Rightarrow\quad r=\sqrt{0.01}=0.10` },
          'Answer: the planet’s radius is 10% of the star’s. Try 4% on the slider as a check. A radius one fifth as large covers one twenty-fifth of the area, and 1 ÷ 25 = 0.04.',
        ],
      },
      {
        question: 'Which curve is the largest planet? What do the two nights show?',
        steps: [
          'In Figure 2, look halfway through the transit. The lower dashed curve gives the lowest remaining brightness. The largest planet blocks the most light, so that curve belongs to it. The caption identifies it as 10% larger in radius than the best fit (solid curve).',
          'In Figure 1, follow each night from left to right. Both dip and recover. The second night has more scatter. The authors shifted the two series vertically so you can see them separately. Compare each dip with its own starting level.',
        ],
      },
      {
        question: 'If the estimated stellar radius grows by 10%, what changes?',
        steps: [
          'Keep the same 1% dip. To put numbers on it, suppose our original estimate for the stellar radius was 100,000 km. Multiplying by 0.10 gives a planet radius of 10,000 km. These are practice sizes.',
          'The revised stellar radius is 110,000 km. The same brightness data still give 0.10, so the revised planet radius is 11,000 km. The increase is 1,000 ÷ 10,000 = 10%. What changed was our estimate in kilometres. The measured dip and inferred radius ratio stayed the same.',
        ],
      },
    ],
    concepts: [
      [
        'A fraction needs a reference',
        'The missing light is compared with all the light we received before the crossing. That is why the denominator is 10,000.',
      ],
      [
        'Disk area and square roots',
        'Radius is the distance from the centre to the rim. A telescope sees the circular outline of each body. For a uniformly bright star and a planet fully in front of it, the light fraction equals the covered area fraction. Both areas use π times radius squared. Dividing cancels π, and taking the square root recovers the length ratio.',
      ],
      [
        'A ratio needs a scale',
        '“One tenth as large” fits many pairs of objects. Multiplying by a stellar radius measured in kilometres gives the corresponding planet radius in kilometres.',
      ],
    ],
  },
  noise: {
    parts: [
      {
        question: 'Which readings would I use, and what depth would I report?',
        steps: [
          'Here is a practice observation with all the readings supplied. Before the crossing, the detector records 998, 1,000 and 1,002 counts. At the bottom it records 989, 990 and 991. Three readings in each group let us average some of the scatter.',
          'Before: (998 + 1,000 + 1,002) ÷ 3 = 1,000. During: (989 + 990 + 991) ÷ 3 = 990. The missing 10 counts are 10 ÷ 1,000 = 0.01 of the original brightness. Report a 1.00% depth.',
          'Now use a second outside-transit window with readings 1,000, 1,002 and 1,004. Its mean is 1,002. Keep the same bottom. The depth becomes (1,002 − 990) ÷ 1,002 = 0.01198, or about 1.20%. Changing just the reference moved the estimate by about 0.20 percentage points.',
        ],
      },
      {
        question: 'What would count as agreement with the fitted curve?',
        steps: [
          'For example, a fit giving 1.1% would fall between our two hand estimates. That is a check on the scale of the answer. To judge agreement more precisely, compare the difference with the reported uncertainty. A fit uses observations throughout the crossing, including the partially covered star at entry and exit.',
          'For the NASA lab, report the actual times or rows you averaged, both means, the calculated depth, and the fit from that same observation. If a nearby comparison star dims at the same time, changing observing conditions are a plausible cause worth checking.',
        ],
      },
    ],
    concepts: [
      [
        'Baseline',
        'This is the normal reading for that star outside the crossing. A depth is the fraction missing relative to that reading. A different denominator and a different amount missing can both change the answer.',
      ],
      [
        'Mean and uncertainty',
        'A mean is the sum divided by the number of readings. Repeating the estimate with a different window tests sensitivity to your choice. Shared drift can persist even after averaging.',
      ],
    ],
  },
  sensitivity: {
    parts: [
      {
        question: 'How big is the change on a calculator?',
        steps: [
          'Hold the stellar radius fixed. A 2% relative increase in the depth means multiply the old depth by 1.02. Starting at 0.0100, we get 0.0102. Take each square root: the radius ratio changes from 0.100000 to about 0.100995.',
          'Subtract the old ratio to find the gain, then divide by the old ratio to express that gain as a fraction of the starting size. (0.100995 − 0.100000) ÷ 0.100000 × 100 ≈ 0.995%.',
        ],
      },
      {
        question: 'What does the derivative predict, and when does it miss?',
        steps: [
          'Let d be the fraction of light lost and r = √d the radius ratio. The derivative gives the local slope of r as d changes. At d = 0.01 that slope is 1 ÷ (2 × √0.01) = 5. Here the depth increased by 0.0102 − 0.0100 = 0.0002.',
          { formula: String.raw`\text{estimated gain in }r = 5 \times 0.0002 = 0.001` },
          'Relative to the starting r of 0.10, this is 0.001 ÷ 0.10 = 1%. That closely matches 0.995%.',
          'For a jump from 0.01 to 0.04, the same starting slope predicts r ≈ 0.10 + 5 × 0.03 = 0.25. The exact answer is √0.04 = 0.20. The square-root curve gets flatter as you move right, so extending its starting slope over the whole jump overestimates the gain.',
        ],
      },
    ],
    concepts: [
      [
        'Relative change',
        'Divide a gain by the starting value of the same quantity. The starting depth is 0.01, whereas the starting radius ratio is 0.10. Each percentage uses its own reference.',
      ],
      [
        'Derivative as local conversion',
        'The square-root power rule gives dr/dd = 1/(2√d). Multiplying this slope by a short input step estimates the output step. The slope changes along a curve, which is why the size of the step matters.',
      ],
    ],
  },
  carbon: {
    parts: [
      {
        question: 'How should I annotate Figure 3?',
        steps: [
          'On page 163, find 60 on the horizontal scale. Label the position “cluster containing 60 carbon atoms.” As a mass check, sixty carbon-12 atoms have a combined mass of roughly 60 × 12 = 720 atomic mass units. For equally charged carbon clusters, their masses tell us how many atoms they contain.',
          'Now label the height “signal from clusters at this mass.” In panel c the peak is one among several. In panel a the 60 peak towers over its neighbours. The caption describes the low helium density for c and conditions allowing more collisions and reactions for a. The striking observation is how strongly those conditions favour the 60-atom signal.',
        ],
      },
      {
        question: 'Why propose a cage, and how could we test it?',
        steps: [
          'Sketch an open chain of sixty dots; then imagine arranging those same dots on a closed surface. Moving the dots keeps the atom count and mass unchanged. So even a perfectly measured mass cannot choose between the sketches.',
          'A closed cage offers a reason for stability: each carbon can have three neighbours with no exposed edge of the network. The paper proposes a particular cage on that basis. My next measurement would be its infrared absorption spectrum. Different bonding patterns allow different vibrations. Peaks matching the cage prediction better than the chain prediction would provide independent evidence for the cage.',
        ],
      },
    ],
    concepts: [
      [
        'Mass per charge',
        'The detector separates ions by mass divided by charge. Comparing carbon clusters of equal charge makes position a usable guide to atom count. Peak height describes the detected signal at that position.',
      ],
      [
        'Evidence for structure',
        'Two structures can contain exactly the same atoms. A second measurement helps if the two proposed arrangements predict different outcomes for it.',
      ],
    ],
  },
  proof: {
    parts: [
      {
        question: 'Why must there be exactly twelve pentagons?',
        steps: [
          'Call the numbers of corners, edges and faces V, E and F. A cube has 8 corners, 12 edges and 6 faces, so 8 − 12 + 6 = 2. Euler’s theorem lets us use V − E + F = 2 for this closed, sphere-shaped cage too.',
          'Three edges meet at each corner. Counting edge ends by corners gives 3V. Counting the same ends by edges gives 2E, so V = 2E/3. Call the numbers of pentagons and hexagons P and H. Then F = P + H. Add their boundary lengths in edge units: 5P + 6H counts each shared edge twice, so it equals 2E.',
          'Put V = 2E/3 and F = P + H into V − E + F = 2. The two edge terms combine because 2E/3 − E = (2E − 3E)/3 = −E/3. Multiply the resulting equation by six to clear the fraction.',
          { formula: String.raw`-E/3 + P + H = 2` },
          { formula: String.raw`-2E + 6P + 6H = 12` },
          'Replace 2E by 5P + 6H. The left side becomes −5P − 6H + 6P + 6H = P. Therefore P = 12. No value of H entered the answer.',
        ],
      },
      {
        question: 'What changes when square faces are allowed?',
        steps: [
          'Call their number S. The face count becomes F = P + H + S. The boundary count becomes 2E = 5P + 6H + 4S. The corner count still holds because we kept three edges at every corner.',
          'Euler now gives −2E + 6P + 6H + 6S = 12. Substitute the new boundary count. Cancelling terms leaves P + 2S = 12. As a check, for the cube S = 6, so P = 0.',
          'My assessment of the chemistry paper: the mass peak supports sixty atoms. If those atoms make the proposed three-neighbour cage with only pentagonal and hexagonal faces, the proof requires twelve pentagons. The mass measurement alone does not establish those geometric assumptions.',
        ],
      },
    ],
    concepts: [
      [
        'Double counting',
        'Counting the same thing two valid ways gives equal totals. Counting each face boundary visits an edge twice because two faces meet there.',
      ],
      [
        'Euler’s relation',
        'For a closed polyhedral surface with the topology of a sphere, corners minus edges plus faces equals two. The cube checks our counting convention. The theorem supplies the general relation.',
      ],
    ],
  },
  foundations: {
    parts: [
      {
        question: 'How do two concentrations predict a third?',
        steps: [
          'Use the practice readings of 8 millimoles per litre at time zero and 4 at ten minutes. The fraction remaining after ten minutes is 4 ÷ 8 = ½. Assume the same fraction survives each equal time interval. At twenty minutes our prediction is half of 4, or 2 mmol/L.',
          'To express the decay as a rate per minute, write C(t) = C(0) exp(−kt). C(t) is the concentration at t minutes. Substitute the two measurements: 4/8 = exp(−10k). Taking natural logarithms on both sides gives ln(½) = −10k. Thus k = ln(2)/10 ≈ 0.0693 per minute.',
          'Check the prediction by the formula: 8 × exp(−20 × 0.0693) ≈ 2.00 mmol/L. Suppose the previously hidden reading in a practice dataset is 2.20. Observed minus predicted is +0.20 mmol/L. The model predicted a little too much decay.',
        ],
      },
    ],
    concepts: [
      [
        'First-order decay',
        'Each equal interval removes the same fraction of what remains when conditions and the rate constant stay fixed. This is why you may halve the concentration a second time. Two points fit the model; a third can challenge it.',
      ],
      [
        'Logarithm and units',
        'exp raises the number e to a power. Its inverse, the natural logarithm ln, recovers that power. Dividing the dimensionless ln(2) by ten minutes gives a rate in inverse minutes.',
      ],
      [
        'Held-out reading',
        'Set aside a measurement before fitting. Its difference from the prediction, called a residual, tells you something the two fitting points cannot. Compare several residuals with measurement uncertainty before judging the model.',
      ],
    ],
  },
  spectrum: {
    parts: [
      {
        question: 'Why does the peak implicate carbon dioxide? How much gas is there?',
        steps: [
          'Normalize each wavelength to its own brightness before transit. In the practice example 98 of every 100 units remain in one band, so 2% are blocked. In the next, only 97 remain, so 3% are blocked. A graph with wavelength across and fraction blocked upwards rises by one percentage point. These practice heights illustrate how to read the axes.',
          'On the actual JWST graph, look near 4.3 micrometres. The measured points rise across a band where carbon dioxide absorbs. Compare a model including CO₂ with one omitting its absorption: removing it loses the characteristic feature. Agreement across several wavelengths is stronger evidence than one unusually high point.',
          'The height alone cannot give a unique gas concentration. For example, clouds can hide some of the absorbing atmosphere. The team compared spectra calculated with independent atmospheric models, including clouds. A defensible conclusion is that the feature supports CO₂; a numerical abundance also depends on the model used.',
        ],
      },
      {
        question: 'How can every positive fraction occur exactly once?',
        steps: [
          'Start with 1/1. For a fraction a/b, form its left child a/(a+b) and its right child (a+b)/b. Level one is 1/1. Level two is 1/2, 2/1. Level three is 1/3, 3/2, 2/3, 3/1.',
          'Run the rule backward on 2/3. Its top is smaller, so it must be a left child. Subtract 2 from 3 to get its parent 2/1. That has a larger top, so subtract 1 from 2 to get 1/1. Reading the moves forward reproduces 2/3.',
          'For any unequal positive pair, only one number is larger, so only one parent is possible. Subtracting the smaller keeps both numbers positive and decreases their sum. This cannot continue forever. When the two numbers are equal, a fraction in lowest terms can only be 1/1. Why does it stay in lowest terms? Any number dividing both a and b also divides their difference, and any number dividing the difference and the smaller number also divides their sum, recovering the larger.',
          'Every reduced positive fraction therefore has a path back to 1/1, so reversing the path produces it. Each backward step was forced, so a second path to the same fraction is impossible.',
        ],
      },
    ],
    concepts: [
      [
        'Spectrum and error bars',
        'A spectrum records a measurement at many wavelengths. Different molecules absorb distinct patterns. Error bars show measurement uncertainty, which matters when deciding whether a pattern is distinguishable from scatter.',
      ],
      [
        'Existence and uniqueness',
        'To prove “exactly once,” show that a path exists and that there is only one. A decreasing positive whole-number sum guarantees termination. The larger entry tells you uniquely which move to undo.',
      ],
    ],
  },
  dyson: {
    parts: [
      {
        question: 'What did the survey constrain?',
        steps: [
          'Griffith and colleagues fitted each source’s brightness in several wavelength bands with a model including starlight and thermal emission. Read the column marked γ (gamma) in Table 8. It gives the fraction of stellar power the fit assigns to heat. The highest entry is 0.85 for NGC 4355. Arp 220 gives 0.79. Section VII.1 uses the maximum to set its upper limit. On the proposed starlight-powered model, that corresponds to 85 units of heat per 100 units of stellar power.',
          'As a separate count you can check, they report 50 galaxies above a fitted fraction of 0.5 among roughly 100,000 surveyed. Dividing gives about 0.0005, or 0.05% of the sample. This counts high-infrared sources. Dust heated by young stars can also produce strong infrared emission. Spectroscopy looking for dust features would help test that natural explanation.',
        ],
      },
      {
        question: 'Would the same limit hold for much colder heat?',
        steps: [
          'The answer for the cold example is no. The 85% limit relied on warm waste heat being bright enough in the WISE bands to register. It cannot be carried over unchanged to an emitter whose power lies mostly outside those bands. To see why, approximate the emitter as a blackbody. Its peak wavelength in micrometres is roughly 2,898 divided by temperature in kelvins. Pick 300 K and 30 K as practice temperatures.',
          'At 300 K the peak is 2,898 ÷ 300 ≈ 9.7 micrometres. At 30 K it is about 97 micrometres. On a wavelength plot, the colder peak moves ten times farther to the right. WISE’s longest band is centred near 22 micrometres. A 30 K source could radiate considerable power while delivering little of it there.',
          'My memo would restrict the claim to sufficiently bright sources in the observed bands and the temperatures in the fitted model. To constrain colder emitters, I would seek longer-wavelength measurements and calculate how bright a source the survey could have missed.',
        ],
      },
    ],
    concepts: [
      [
        'Thermal emission and Wien’s law',
        'Warm material sheds energy as light across a range of wavelengths. For an ideal thermal emitter, the peak of the power-per-wavelength curve shifts to longer wavelengths as temperature falls. Halving the temperature doubles that peak wavelength. This estimates where an instrument should look.',
      ],
      [
        'Survey limit',
        'A telescope samples certain wavelengths and has a faintest detectable signal. A missing detection constrains sources predicted to be detectable under those conditions. Assigning all the measured excess to waste heat gives an upper bound when dust could contribute too.',
      ],
    ],
  },
  beyond: {
    parts: [
      {
        question: 'What would a specific course choice and independent test look like?',
        steps: [
          'My question after the spectroscopy paper would be “Why can a molecule absorb one infrared wavelength much more strongly than its neighbours?” I can already calculate the transit depth. What I still need is a way to predict the molecule’s allowed energies and which transitions absorb light. That gives me a concrete reason to study quantum mechanics.',
          'First do a small check with a supplied energy gap. For practice, suppose two allowed levels are 0.25 electronvolts apart. A photon can supply that energy. Using photon energy in electronvolts ≈ 1.24 divided by wavelength in micrometres gives wavelength ≈ 1.24 ÷ 0.25 = 4.96 micrometres. For an allowed gap twice as large, the wavelength halves to 2.48 micrometres.',
          'My test after the course would be to take an unfamiliar molecule with published energy levels, predict an allowed line, then uncover the spectrum. I would show which two levels I used and what rule permits the transition. A mismatch would send me back to the level assignment, the selection rule and the measurement uncertainty. This gives a reader something specific to challenge in my explanation.',
        ],
      },
    ],
    concepts: [
      [
        'Energy levels and absorption',
        'A molecule has particular allowed energies. Absorbing a photon can move it between two levels when the photon supplies the gap and the transition is allowed. The gap alone predicts a candidate wavelength.',
      ],
      [
        'Energy and wavelength',
        'Photon energy equals Planck’s constant times the speed of light divided by wavelength. The product of those constants is about 1.24 when energy is expressed in electronvolts and wavelength in micrometres. This supplies the conversion used above.',
      ],
      [
        'Independent prediction',
        'Writing down a wavelength before looking at the spectrum makes it possible to discover a mistake. Matching a line you already saw is an easier task.',
      ],
    ],
  },
} satisfies Record<string, WorkedAnswer>;
export type Solution = WorkedAnswer;

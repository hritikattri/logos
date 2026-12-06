import type { StudyChapter } from '../../components/research/types';
import energy from './chapters/energy.mdx';
import waves from './chapters/waves.mdx';
import initial_data from './chapters/initial-data.mdx';
import linearize from './chapters/linearize.mdx';
import reflections from './chapters/reflections.mdx';
import uncertainty from './chapters/uncertainty.mdx';
import matrices from './chapters/matrices.mdx';
import spin from './chapters/spin.mdx';
import sea from './chapters/sea.mdx';
import tracks from './chapters/tracks.mdx';
import time from './chapters/time.mdx';
import universe from './chapters/universe.mdx';

export const readings: Record<
  string,
  Omit<StudyChapter, 'id' | 'act' | 'seconds' | 'scene' | 'controls' | 'presets' | 'measurements'>
> = {
  energy: {
    title: 'Why does the energy equation give two answers?',
    question:
      'Start with the problem Dirac was trying to solve: the energy equation returns two answers, and the usual reason for discarding one of them stops working.',
    setup: [
      'This graph exists to make one feature visible: the two branches never meet. Plot every energy the equation allows, and a band of width 2mc² is left empty. That emptiness is what lets relativity ignore the negative answer — and what quantum mechanics will take away.',
      'The horizontal axis is momentum. The vertical axis is total energy. Teal marks the positive answer; pink marks the negative answer. Gold shows the slow-motion approximation.',
      'To keep the numbers manageable, one energy unit is mc², the energy of the particle while stationary (its rest energy). A reading of 2 therefore means twice its rest energy. The momentum scale similarly uses mc as one unit. A slider value of 3 means momentum p = 3mc; it does not mean a speed of three times the speed of light.',
    ],
    action:
      'Select “Particle at rest”, then increase momentum to 3. Watch three things: the gap at p = 0, the momentum where gold leaves teal, and the shape teal settles into.',
    observe:
      'At rest the two curves give +1 and −1, so two rest energies separate them and nothing exists in between. As momentum grows both magnitudes grow, and teal straightens towards E = pc — at high momentum the mass stops mattering. Gold tracks teal only while p is small; where it peels away is where Newtonian mechanics stops being usable.',
    legend:
      'Teal: positive total energy. Pink: negative mathematical answer. Gold: rest energy plus the slow-motion kinetic-energy formula.',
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
    Reading: energy,
  },
  waves: {
    title: 'How can an electron be described by a wave?',
    question: 'We need to understand the object that the equation acts on.',
    setup: [
      'The upper plot shows the two components of one complex wave. The arrow below shows their combined value at position x = 0. The control k changes the spacing: larger k means shorter waves. The time control turns the arrow. Mass affects its turning rate. The readouts use ℏ, a constant that connects wave frequencies with particle energy and momentum; in these units it is 1. Neither plot is an electron’s path through space.',
    ],
    action: 'Keep the mass fixed and double k from 1 to 2. Then move the time control.',
    observe:
      'Doubling k halves the wavelength and makes the energy four times as large. Moving time rotates the arrow without changing its length.',
    legend:
      'Teal: horizontal component of ψ. Gold: vertical component. The circle shows that the amplitude’s length stays 1.',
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
    Reading: waves,
  },
  'initial-data': {
    title: 'Why did Dirac want only one time derivative?',
    question: 'A second derivative requires more starting information.',
    setup: [
      'The upper plot is about starting information. Gold and teal begin at the same position; change the velocity to give them different futures.',
      'The lower plot is about the sign problem. It combines amplitudes rotating in opposite directions; b sets the strength of the second contribution. Teal is the squared amplitude, which stays nonnegative. Pink is the signed conserved quantity, which can cross below zero. These are two different quantities.',
    ],
    action: 'First set the initial velocity to 1. Then increase b from 0 to 1.5.',
    observe:
      'The upper curves separate despite starting together. In the lower plot the pink value becomes 1 − 1.5² = −1.25; the squared amplitude does not become negative.',
    legend:
      'Upper: oscillator positions. Lower teal: |ψ|². Lower pink: the signed Klein–Gordon quantity, shown with a positive scale factor.',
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
    Reading: initial_data,
  },
  linearize: {
    title: 'Why ordinary numbers cannot do the job',
    question: 'Try to build an expression whose square is the energy relation.',
    setup: [
      'Teal shows the required value p² + 1. Gold shows the square of your proposed expression. The two dropdowns choose α and β.',
    ],
    action: 'Keep p = 1. Try all four combinations of the coefficient signs.',
    observe:
      'The target is 2. Your proposed square gives either 4 or 0. At p = 0 the curves happen to meet, but they separate again when p changes.',
    legend:
      'Teal: p² + 1. Gold: (αp + β)². The dots compare the two values at the selected momentum.',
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
    Reading: linearize,
  },
  reflections: {
    title: 'See why multiplication order can matter',
    question: 'Two reflections provide the cancellation we were missing.',
    setup: [
      'Pale grey is the starting arrow. Gold shows the first reflection. Teal shows the final arrow for the selected order. The pink dashed arrow shows the opposite order. Both axes use the same distance scale.',
    ],
    action:
      'Set the starting components to x = 1 and y = 2. Reveal the actions one at a time, then reverse their order.',
    observe:
      'The final endpoint changes from (2,−1) to (−2,1). Add these coordinate pairs: both coordinates cancel to zero.',
    legend:
      'Grey: starting arrow. Gold: after one reflection. Teal: after both. Pink dashed: the result of reversing the order.',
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
    Reading: reflections,
  },
  uncertainty: {
    title: 'Why a localized wave needs several wavelengths',
    question: 'The uncertainty principle is about spreads in possible results.',
    setup: [
      'The plots have different horizontal quantities: position on the left/top, momentum on the right/bottom. Each curve has total area 1. Change the width, not the area.',
    ],
    action: 'Set the position spread to 1, then to 0.5.',
    observe:
      'The momentum spread increases from 0.5 to 1. The narrower position curve accompanies the broader momentum curve.',
    legend:
      'Teal: position probability density. Gold: momentum probability density. These are Gaussian distributions, shown in units with ℏ = 1.',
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
    Reading: uncertainty,
  },
  matrices: {
    title: 'Build the four coefficients Dirac needed',
    question: 'The two-reflection example was only the beginning.',
    setup: [
      'A matrix is a table of numbers, and multiplication combines rows from the first table with columns from the second. The two top panels show your selected coefficients. The result panel adds the two possible product orders.',
    ],
    action:
      'Start with “2 × 2 attempt” and select a pair involving β. Then switch to “4 × 4 Dirac set” and check the other pairs.',
    observe:
      'The small attempt leaves nonzero entries. The 4×4 set gives a zero matrix for every distinct pair, and all four coefficients still square to identity.',
    legend:
      'The symbol i in an entry is the imaginary unit, with i² = −1. Open “AB and BA” to see the products before they are added.',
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
    Reading: matrices,
  },
  spin: {
    title: 'Why does the wave function now have four components?',
    question: 'The larger matrices change what the equation can describe.',
    setup: [
      'Choose an energy sign and a spin projection. The bars show the corresponding four-component solution, with momentum restricted to the z direction. The diagram at the right groups the two spin modes at each energy.',
    ],
    action: 'Start at rest. Flip the spin, then increase momentum to 2.',
    observe:
      'At rest, changing spin moves the weight to another component but leaves the energy unchanged. With motion, the weight is shared between components. The total weight remains 1.',
    legend:
      'The bars are component weights in one mathematical representation. They are not four particles or four places an electron might be.',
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
    Reading: spin,
  },
  sea: {
    title: 'How can a missing electron look positively charged?',
    question: 'Understand the historical “Dirac sea” as bookkeeping.',
    setup: [
      'Every negative-energy state shown begins occupied. The removal control makes one hole in the level at −1. Here e is the positive magnitude of the electron’s charge, so “+1e” means an increase of one such unit. The readouts count changes relative to the filled reference, not an infinite absolute energy or charge.',
    ],
    action: 'Switch from the filled reference to “Remove one electron”.',
    observe:
      'A hole appears. The relative charge changes by +e and the relative energy by +1. Switch back to fill it again.',
    legend:
      'Filled dots: occupied states. Empty circles: available states. The outlined hole is one missing negative-energy electron.',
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
    Reading: sea,
  },
  tracks: {
    title: 'How a lead plate helped identify the positron',
    question: 'A curved track needs a direction before it tells us the charge.',
    setup: [
      'The magnetic field points into the screen. Gold is the incoming part of the track; teal is the part after the lead plate. The directional arrow is shown so you can check your inference.',
    ],
    action:
      'Compare upward and downward travel. In each case, locate the smaller-radius arc before looking at the direction label.',
    observe:
      'The smaller radius is always on the outgoing side. Changing the charge reverses the bending direction without changing these two radius magnitudes.',
    legend:
      'An original schematic, not Anderson’s photograph. The grey horizontal strip is the lead plate. Crosses mark a magnetic field pointing into the page.',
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
    Reading: tracks,
  },
  time: {
    title: 'What does “backwards in time” mean here?',
    question: 'A diagram convention is not a particle sending signals into the past.',
    setup: [
      'Read the line upward to follow increasing coordinate time. The arrow on the line points the opposite way. The selector changes which description of the same oriented line is highlighted.',
    ],
    action: 'Move the time control from −2 to +2, then switch the description.',
    observe:
      'The highlighted event moves upward as time increases. Changing the description does not change the detector’s energy sign or create a second path through the diagram.',
    legend:
      'Vertical axis: coordinate time. Horizontal axis: position. Pink dot: selected event. Gold arrow: the fermion-line orientation convention.',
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
    Reading: time,
  },
  universe: {
    title: 'Why is any matter left in the universe?',
    question: 'Explaining antiparticles leaves another question unanswered.',
    setup: [
      'The top sketch is a single electron–positron annihilation in a frame where their total momentum is zero. The lower bars are a separate counting example with 100 matched pairs and a chosen number of extra matter particles.',
    ],
    action:
      'Choose “Perfectly balanced population”. Then choose “A small excess survives”. In each case, move the pair-removal fraction from 0 to 1.',
    observe:
      'An initially balanced population leaves no excess. If you begin with one extra matter particle, that one remains after every available pair has been removed.',
    legend:
      'Upper: the two-photon annihilation channel. Lower teal: matter count. Lower pink: antimatter count. The displayed excess is much larger than the estimated cosmic imbalance.',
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
    Reading: universe,
  },
};

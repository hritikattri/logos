import type { StudyChapter } from '../../components/research/types';
import circle from './chapters/circle.mdx';
import rate from './chapters/rate.mdx';
import kLambda from './chapters/k-lambda.mdx';
import omegaF from './chapters/omega-f.mdx';

export const readings: Record<
  string,
  Omit<StudyChapter, 'id' | 'act' | 'seconds' | 'scene' | 'controls' | 'presets' | 'measurements'>
> = {
  circle: {
    title: 'Is cosine the height, or the across?',
    question: 'Settle the vocabulary before building anything on top of it.',
    setup: [
      'The circle has radius 1. That single choice is what turns cosine from a ratio into a distance: adjacent ÷ hypotenuse becomes adjacent ÷ 1.',
      'The thick teal line is the across-distance — that is cos θ. Switch the second control on to show the height as well, which is sin θ.',
    ],
    action:
      'Drag θ a full turn. Watch which line is cos and which is sin, then switch on the height.',
    observe:
      'The across starts at its largest, shrinks to nothing a quarter turn in, goes fully negative at half a turn. The squared-sum readout stays at 1 the whole way round — that is Pythagoras, checked live.',
    legend: 'Teal: cos θ, the across. Pink: sin θ, the height. Gold: the point itself.',
    limits:
      'The radius is fixed at 1 so that cosine is a plain distance. For a circle of radius r the across-distance is r·cos θ, and every formula later carries that factor.',
    challenge: {
      prompt: 'At three-quarters of a turn (θ = 3π/2), what is cos θ?',
      choices: ['−1', '0', '+1'],
      correct: 1,
      explanation:
        'Three-quarters of a turn puts the point directly below the centre. It is as far down as it gets, but its across-distance is zero — so sin is −1 and cos is 0.',
      feedback: [
        'That is the half-turn position, where the point sits on the far left.',
        'Correct — directly below the centre means no across-distance at all.',
        'That is the starting position, on the far right.',
      ],
    },
    Reading: circle,
  },
  rate: {
    title: 'Why must the converter be a multiplication?',
    question: 'Units rule out adding. Something else rules out a changing multiplier.',
    setup: [
      'Three candidate rules for how angle accumulates as you walk: k·x, x², and k·x + φ. The upper plot shows the wave each one produces; the lower bars measure the distance from each crest to the next.',
      'A wave “has a wavelength” only if those bars are all the same height. That is the test being run.',
    ],
    action: 'Start on k·x. Switch to x² and watch the bars. Then try k·x + φ and move φ.',
    observe:
      'Under x² the gaps collapse — 2.507 m, then 1.038 m, then 0.797 m — so the ripples tighten as you walk and there is no single wavelength. Under both k·x and k·x + φ every bar is identical; φ only slides the start.',
    legend:
      'Gold dots: crest positions. Teal bars: equal gaps, so a genuine wavelength. Pink bars: shrinking gaps, so none.',
    limits:
      'x² is shown as a disqualified candidate, not a mistake. It describes a real signal — a chirp, used in radar and bat sonar. It simply is not a wave with one wavelength.',
    challenge: {
      prompt: 'Under the rule x², why does the wave have no wavelength?',
      choices: [
        'Because the crests get further apart without limit',
        'Because each successive metre adds more angle than the last, so the gaps keep shrinking',
        'Because squaring makes the height negative',
      ],
      correct: 1,
      explanation:
        'Wavelength means one repeat distance. Under x² the angle piles up faster the further you go, so every gap is smaller than the one before and no single distance describes the repeat.',
      feedback: [
        'The opposite happens — they get closer together.',
        'Correct.',
        'The height still runs between −1 and +1; it is the spacing that changes.',
      ],
    },
    Reading: rate,
  },
  'k-lambda': {
    title: 'Where does 2π⁄λ come from?',
    question: 'The coefficient is not chosen. It is solved for.',
    setup: [
      'A cosine repeats when its input climbs by 2π. One wavelength is the distance over which the pattern repeats. Those two statements describe the same event, which is why you can set them equal.',
      'The lower panel shows the same positions on two rulers: metres, and the angle the cosine has been handed.',
    ],
    action: 'Set the wavelength to 2 m, then walk exactly 1 m and read the angle.',
    observe:
      'At λ = 2 m the readout gives k = π radians per metre. Walking 1 m hands over π radians — half a turn — and the marker sits in a trough. A second metre completes 2π and returns it to a crest.',
    legend: 'Gold: where you are standing. Teal: the bracket spanning exactly one cycle.',
    limits:
      'Everything here is one frozen instant; time is not running. The same wave at a later moment is the subject of the next act.',
    challenge: {
      prompt: 'You halve the wavelength. What happens to k?',
      choices: ['It halves', 'It doubles', 'It is unchanged'],
      correct: 1,
      explanation:
        'k = 2π/λ. The same fixed 2π is now spent over half the distance, so you use twice as much angle per metre.',
      feedback: [
        'That would be true if k were proportional to λ, but λ is underneath.',
        'Correct — short waves accumulate angle faster.',
        'k depends directly on λ; changing one must change the other.',
      ],
    },
    Reading: kLambda,
  },
  'omega-f': {
    title: 'The same argument, on the time axis',
    question: 'Stand still and let time pass. How much angle per second?',
    setup: [
      'One cycle is still 2π of angle. In time, one cycle takes T seconds — the period — so the rate is 2π ÷ T radians per second.',
      'Frequency is the period upside down: f = 1/T. That turns 2π/T into 2πf.',
    ],
    action: 'Set the frequency to 3 Hz and run time forward by one second.',
    observe:
      'After one second the angle readout passes 18.85 radians, which is exactly three complete turns — matching 3 cycles at 2π each.',
    legend: 'Teal: the turning arm. Gold: the bobbing point and its trace on the time plot.',
    limits:
      'The point here only bobs; it does not travel. Travel needs both converters in the same bracket, which is the next act.',
    challenge: {
      prompt: 'A wave has a period of 0.25 s. What is ω?',
      choices: ['0.25 rad/s', '4 rad/s', '8π ≈ 25.1 rad/s'],
      correct: 2,
      explanation:
        'A 0.25 s period means f = 4 Hz. Each cycle costs 2π, so ω = 2π × 4 = 8π ≈ 25.1 radians per second.',
      feedback: [
        'That is the period itself, in seconds, not an angle rate.',
        'That is the frequency in hertz — cycles per second, not radians per second. It still needs the 2π.',
        'Correct.',
      ],
    },
    Reading: omegaF,
  },
};

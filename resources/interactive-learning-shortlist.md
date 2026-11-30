# Interactive learning candidates for Logos

Reviewed 2026-11-30, following the clarification that interactivity is a key selection criterion. The previous physics shortlist gave too much weight to well-written conventional books. Those remain supplementary references, not current primary recommendations.

## Selection rule

Prefer a resource where the learner's actions matter: constructing an object, manipulating a model, predicting an outcome, solving a challenge, or receiving feedback. Assess the explanation and the progression as well as the existence of a slider. A static textbook, a video catalogue, or a broad resource directory does not meet this preference by itself.

The review inspected public lessons, interaction instructions, source content where available, and research descriptions. There is no live browser-control tool in this session, so end-to-end gameplay and dynamic answer submission were not tested. Some JavaScript-only applications exposed little text, and some sites blocked direct retrieval; these limits are recorded below.

## Mathigon

**Role:** guided mathematical discovery. **Access:** free public courses and tools. **Fit:** the strongest candidate in this pass for a structured sequence built around interaction.

Try [The Bridges of Königsberg](https://mathigon.org/course/graph-theory/bridges) for a problem that motivates a new mathematical representation, or [Degrees and Radians](https://mathigon.org/course/circles/radians) for a foundational topic relevant to mechanics and waves. The course pages interleave explanation with activities and answer prompts. The [course source](https://github.com/mathigon/textbooks/blob/master/content/circles/content.md) includes geometric components, movable objects, and answer-bearing content.

The relevant appeal is moving from an attempted task to a mathematical idea, then using that idea in further tasks. This is a closer match to the desired learning experience than merely making textbook pages available online.

**Limit:** available topics are not a complete university mathematics curriculum. Some source content contains unfinished activities. Choose specific existing chapters rather than assuming every advertised subject is complete. The [public repository](https://github.com/mathigon/textbooks) had about 400 stars when inspected; that number is not a measure of its educational usefulness.

## Fourier analysis through interaction

### Jez Swanson's Interactive Introduction to Fourier Transforms

**Role:** an illuminating first encounter with one important idea. **Access:** free public [interactive explanation](https://www.jezzamon.com/fourier/).

Draw a waveform or shape, change the number of components used to reconstruct it, and relate those components to the result. The explanation also connects wave composition to sound. The central activity makes a mathematical representation something the learner can manipulate and investigate.

**Limit:** the author deliberately postpones equations. This supplies intuition about what the transform does, not technical mastery of Fourier analysis or an assessed course.

### Jack Schaedler's Circles, Sines and Signals

**Role:** a longer, ordered exploration from circles and trigonometry toward the discrete Fourier transform. **Access:** free [mini-curriculum](https://jackschaedler.github.io/circles-sines-signals/).

The [sine and cosine lesson](https://jackschaedler.github.io/circles-sines-signals/sincos.html) exposes frequency and amplitude controls. The [Fourier introduction](https://jackschaedler.github.io/circles-sines-signals/dft_introduction.html) lets the learner vary a chain of rotating components and inspect the resulting wave. The [repository](https://github.com/jackschaedler/circles-sines-signals) supplies source code and was shown with roughly 1,100 stars when checked.

**Limit:** the author describes the work as informal supplementary material. It is an ordered interactive explanation, not an adaptive exercise engine. A promising sequence is Swanson for the first intuition, followed by Schaedler when seeking more detail.

## Quantum Game and Virtual Lab by Quantum Flytrap

**Role:** guided puzzles followed by experiments in quantum optics. **Access:** free browser [Virtual Lab](https://quantumflytrap.com/), with the [game entry](https://quantumgame.io/) leading into its game mode.

Place optical components and investigate their effects on photons and detector outcomes. The creators' [research paper](https://arxiv.org/abs/2203.13300) describes a game mode intended to introduce the laboratory without prior quantum-mechanics knowledge, followed by a sandbox for composing experiments. This gives a meaningful progression from constrained tasks to independent construction.

The interaction is directly related to the physics being represented. It is particularly promising for developing questions about interference, measurement, and quantum states.

**Limit:** this is a bounded quantum-optics environment, not a full quantum-mechanics course. The current app requires JavaScript and could not be played through here. The site's linked older [source repository](https://github.com/stared/quantum-game) is explicitly an earlier version; it does not by itself verify current implementation details.

## Euclidea

**Role:** progressive geometry challenges. **Access:** browser game and mobile products; full current pricing and platform-specific unlock terms were not verified.

The [official site](https://www.euclidea.xyz/) describes a progression from basic straightedge-and-compass constructions toward difficult tasks, with automatic verification, hints, and exploration by moving the original points. Enter through the [web game](https://www.euclidea.xyz/en/game/).

The useful intellectual demand is to construct a valid solution, then improve its economy. Moving the base points can help distinguish a genuine construction from a diagram that only happened to look right.

**Limit:** geometric construction is a specific mathematical skill. Success does not automatically establish proof-writing ability or comprehensive geometry knowledge. The live game's controls and access restrictions were not exercised during this review.

## The Physics Classroom's interactive activities

**Role:** structured practice and feedback for introductory physics. **Access:** free activities; optional paid classroom tracking features.

Start in [1-D Kinematics](https://www.physicsclassroom.com/Physics-Interactives/1-D-Kinematics), selecting the HTML5 versions of Graph That Motion or Name That Motion. The learner connects an animated physical motion to a graphical or verbal representation. The site's [Concept Checker description](https://www.physicsclassroom.com/Concept-Checkers/About-Concept-Checkers) explains how activities can lead into questions that assess the concept, and distinguishes free use from stored classroom progress.

This is a practical candidate for building competence while the more exploratory resources develop intuition. Its [about page](https://www.physicsclassroom.com/about) documents immediate feedback and help directed at common conceptual misunderstandings.

**Limit:** the presentation is classroom-oriented, and introductory coverage is different from advanced mathematical physics. Direct retrieval of several current activity pages was blocked during this review. Avoid legacy Shockwave entries; use the current Physics Interactives area. No claim of live playtesting is made.

## Other promising interactions, kept outside the first set

- [Explained Visually: eigenvectors and eigenvalues](https://setosa.io/ev/eigenvectors-and-eigenvalues/) lets the learner drag a transformation and inspect its effect. Useful for a particular linear algebra question, with no full course or assessment attached.
- [LearnQM at Georgia Tech](https://learnqm.gatech.edu/) provides games and guided visualizations in quantum mechanics and semiconductor physics. Worth revisiting at that stage, especially given the electronics background. Homework and solutions may require contacting the educators.
- [QuVis](https://www.st-andrews.ac.uk/physics/quvis/) offers targeted quantum simulations. Select modern HTML5 activities and pair them with a concrete question.
- [TestTubeGames](https://www.testtubegames.com/games.html) has scientifically themed games and explainers. The current catalogue was discoverable, but several direct pages returned access errors, so compatibility could not be established. Not promoted ahead of the more accessible candidates.
- [A Slower Speed of Light](https://gamelab.mit.edu/a-slower-speed-of-light/) is a downloadable MIT prototype for experiencing relativistic visual effects. Interesting for perspective, but download compatibility and educational progression were not verified; it is not a first 100-hour study sequence.
- [PhET](https://phet.colorado.edu/en/about), Ciechanowski's essays, and Complexity Explorables remain relevant from the earlier research. Pair an open simulation with a prediction or task to give exploration direction.

## How this changes the starting choices

Mathigon is the first new candidate to sample for guided discovery. Schaedler's sequence is a particularly close match for a personally authored explanation with connected interactive steps. The Physics Classroom is the practical early-physics practice candidate. Quantum Game and Euclidea offer bounded challenge sequences in particular subjects.

The long-term preference remains depth as well as interaction. None of these alone provides a complete route from rusty high-school mathematics to advanced theoretical physics. Their value is in the specific sequence or concept they teach; sustained study can combine a small number of these experiences with appropriate problem solving and later technical references.

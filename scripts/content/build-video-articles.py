# STALE GENERATOR GUARD -- see scripts/content/README.md
# Running these overwrites hand-edited lesson JSON (measured: -6,940 lines across 86 files).
# The guard is skipped when this file is imported as helpers by build-video-articles.py.
if __name__ == '__main__':
    import os, sys
    if os.environ.get('LOGOS_ALLOW_STALE_REGEN') != '1':
        sys.exit('Refusing to run: stale generator would revert hand-edited lessons.\n'
                 'See scripts/content/README.md. Override with LOGOS_ALLOW_STALE_REGEN=1.')

import json,pathlib,runpy
ROOT=pathlib.Path.cwd()
AUDIT=ROOT/'outputs/source-audit'
AUDIT.mkdir(parents=True,exist_ok=True)
helpers=runpy.run_path(str(ROOT/'scripts/content/build-learning-library.py'),run_name='content_helpers')
section,question,lab=helpers['section'],helpers['question'],helpers['lab']
ARTICLES=[]
def experiment(kind,title,instructions,caption,mode='',**values):
    spec=lab(kind,mode,**values);spec.update(title=title,instructions=instructions,caption=caption);return spec
def article(id,video,title,subtitle,topic,sections,objectives,claims,concepts,prerequisites=(),official=None,transcript=None):
    metadata=json.loads((ROOT/f'scripts/content/source-audit/{video}.json').read_text())['videoDetails']
    sources=[dict(id='primary',title='Veritasium · '+metadata['title'],url='https://www.youtube.com/watch?v='+video,note='Primary teaching source. This is an original, expanded Logos article with worked examples and models; follow the linked video for its original demonstrations.')]
    if official:sources.append(dict(id='publisher',title='Veritasium · publisher notes and references',url=official,note='The creator’s accompanying description, acknowledgments, and bibliography.'))
    if transcript:sources.append(dict(id='transcript',title='Transcript access · '+metadata['title'],url=transcript,note='A third-party rendering of the source video’s speech, used for navigation and analysis. Automated captions can mishear names and equations. The original video remains the primary source.'))
    m=dict(schema_version=1,id=id,version=1,checkpoint_version=1,renderer='document',title=title,subtitle=subtitle,description=sections[0]['paragraphs'][0],subject='Mathematics' if topic=='Probability and computation' else 'Physics',topic=topic,collection='research',format='video',tags=['Veritasium','video article',topic.lower()],objectives=objectives,prerequisites=list(prerequisites),preparation=['Start with the opening picture. Mathematical prerequisites are linked, and the source video remains available throughout.'],outline=[dict(id=s['id'],title=s['title']) for s in sections],suggested_minutes=50,sources=sources,concepts=concepts,claims=[dict(id=c[0],text=c[1],kind=c[2],part=c[3],references=[dict(source_id='primary',locator=c[4],note='The worked examples and interactive models are original Logos additions.')],assumptions=c[5],corrections=c[6]) for c in claims],content_file=f'lessons/{id}/content.json')
    p=ROOT/'lessons'/id;p.mkdir(exist_ok=True);(p/'lesson.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n');(p/'content.json').write_text(json.dumps(dict(schema_version=1,sections=sections),ensure_ascii=False,indent=2)+'\n');ARTICLES.append(dict(id=id,video_id=video,title=metadata['title'],topic=topic,source_url=sources[0]['url']))

article('black-holes-white-holes','6akmv1bsz1M','Black holes, white holes, and the maps between them','Follow the light cones, then ask which parts of the mathematics describe our universe.','General relativity',[
 section('falling','Can you watch someone cross a horizon?',[
  'Imagine an astronaut falling toward a black hole while sending a light pulse every second. Far away, you receive the pulses increasingly slowly and redshifted. The astronaut’s own clock continues to tick normally along their fall.',
  'This is the opening puzzle of the video. A distant coordinate description appears to freeze the astronaut at the horizon, while the astronaut can cross it in finite proper time. Proper time means the time measured by a clock traveling with the object.',
  'The fading image is not a permanently visible museum of everything that fell in. Signals become redder, fainter, and more delayed; a realistic finite signal can cease to be detectable. We need to distinguish what a distant observer receives from what happens along the falling worldline.'
 ]),
 section('geometry','Gravity changes the geometry of possible motion',[
  'Newton describes gravity as a force between masses. General relativity describes a spacetime geometry related to matter and energy. Free-falling objects follow locally straight paths in that geometry, called geodesics.',
  'To reason about causality, draw one space direction horizontally and time vertically. A flash of light defines the boundary between events you could influence and events you cannot. These boundaries are light cones. The paths of massive objects remain inside their future cones.',
  'A coordinate map is a labeling system for events. Like a map of Earth, it can have misleading distortions or a failure at a location where the physical surface is regular. A divergent coordinate coefficient must therefore be investigated, rather than immediately treated as a physical catastrophe.'
 ],[r'ds^2=-c^2dt^2+dx^2\quad\text{(flat spacetime in one spatial dimension)}']),
 section('schwarzschild','A spherical solution and two very different singularities',[
  'Schwarzschild found the exterior geometry of an ideal spherical, nonrotating mass. Its horizon radius is rₛ=2GM/c². In Schwarzschild coordinates a coefficient diverges at that radius.',
  'Coordinates that cross the horizon smoothly remove that divergence. For a sufficiently large black hole, the horizon need not involve extreme local tidal effects. The central singularity at r=0 is different: curvature invariants diverge in this classical solution.',
  'The history in the video matters because intuition initially resisted the possibility of collapse. Electron degeneracy can support white dwarfs only within a mass range; neutron pressure also has limits. Those support mechanisms do not establish that every collapsing star must stop outside its horizon.'
 ],[r'r_s=\frac{2GM}{c^2}',r'ds^2=-\left(1-\frac{r_s}{r}\right)c^2dt^2+\left(1-\frac{r_s}{r}\right)^{-1}dr^2+r^2d\Omega^2']),
 section('experiment','A horizon is a causal boundary',[
  'A useful horizon-crossing coordinate system describes space as flowing inward. Outgoing light still moves locally at c, but its radial coordinate speed can decrease to zero at the horizon and become negative inside.',
  'Move the selected radius across r/rₛ=1. Explain the sign change without saying that light locally slows below c. A coordinate speed and a speed measured by a nearby freely falling observer answer different questions.'
 ],lab=experiment('horizon','Follow outward light across the horizon','Move the radius from outside to inside the marked horizon. Then change the mass and compare the normalized geometry with the horizon size in kilometers.','The exact radial null speed shown is for ingoing Painlevé–Gullstrand coordinates of an ideal Schwarzschild black hole. Rotation, charge, accretion, and quantum effects are absent.')),
 section('extensions','Why the complete mathematical map contains more regions',[
  'Kruskal–Szekeres coordinates extend the eternal Schwarzschild solution across its coordinate horizon. A Penrose diagram additionally compresses infinite distances and times while retaining the light-cone structure.',
  'The maximal eternal solution contains an exterior region like ours, a black-hole interior, a second exterior, and a white-hole region. A white hole is the time-reversed causal behavior: future-directed paths can emerge from its interior but cannot enter it from outside.',
  'These regions belong to a particular complete mathematical solution. A black hole formed by a collapsing star has a different global history; it does not automatically include the eternal solution’s second exterior and past white hole. Solving the equations is only part of choosing a physical model.'
 ]),
 section('bridges','A bridge on a spatial slice is not a usable route',[
  'The Einstein–Rosen bridge connects the two exteriors on certain spatial slices of the eternal geometry. A tempting picture suggests a tunnel you could cross. But a connected spatial picture does not guarantee a future-directed timelike or lightlike path.',
  'Following the causal diagram shows that the Schwarzschild bridge is not traversable from one exterior to the other. Inside the black-hole region, the future leads toward the singularity, not out into the second exterior.',
  'The video then explores ideal rotating, or Kerr, extensions. Their extra horizons and mathematical regions are more elaborate, but inner-horizon instability makes the naive travel interpretation physically precarious. A vacuum exact solution can be unstable to small realistic disturbances.'
 ]),
 section('worked','Put a scale on the horizon',[
  'For one solar mass, rₛ is approximately 2.95 km. For ten solar masses it is about 29.5 km. Doubling the mass doubles the radius; this simple scaling does not require solving the full field equations again.',
  'At r=2rₛ, a clock held static ticks at √(1−1/2)=1/√2 times the rate of a static clock far away. This is a comparison between specified static observers, not the complete observed pulse pattern of a falling astronaut. At or inside the horizon there is no static observer of this type.'
 ],[r'r_s(10M_\odot)\approx29.5\text{ km},\qquad \frac{d\tau}{dt}=\sqrt{1-\frac{r_s}{r}}\quad(r>r_s)']),
 section('check','Separate a coordinate failure from a physical claim',[
  'Before using an evocative diagram as evidence for a new universe, identify the assumptions of the solution and whether the path you want is causally permitted.'
 ],question=question('What does the maximal eternal Schwarzschild solution establish about white holes?',['They occur as regions of that ideal mathematical extension.','They have been observed in collapsing stars.','Every astrophysical black hole contains a traversable exit.'],0,'The extension contains a white-hole region. That does not establish its formation or observation in our universe.')),
 section('status','What is established, and what remains speculative',[
  'Black holes are supported by observations including orbital dynamics, gravitational waves, and horizon-scale imaging. These observations do not establish white holes, traversable wormholes, or access to another universe.',
  'The video ends by weighing reasons for skepticism: eternal idealizations, instability, and the conditions needed for traversability. Exotic stress-energy constructions and quantum-gravity proposals are questions for further research, not consequences demonstrated by our slider.',
  'The transferable skill is to read a spacetime diagram as a map of possible causal paths, while checking the model’s global history. The word “solution” is the beginning of the interpretation, not its completion.'
 ])
],['Distinguish proper time, coordinate time, and received signals','Read horizons causally and separate ideal extensions from observed objects'],[
 ('regular-horizon','The Schwarzschild horizon is a coordinate singularity removable in horizon-crossing coordinates.','established','schwarzschild','Schwarzschild coordinates and the transition to horizon-crossing maps',['Ideal Schwarzschild exterior and its extension'],[]),
 ('eternal-extension','The maximal eternal Schwarzschild solution includes a white-hole region and a second exterior.','model','extensions','Kruskal–Szekeres and Penrose diagrams',['Eternal, nonrotating vacuum solution'],['Collapse does not automatically realize the entire eternal extension.']),
 ('traversability','The Schwarzschild Einstein–Rosen bridge is not traversable by causal travelers.','established','bridges','Einstein–Rosen bridge and the causal diagram',['Classical eternal Schwarzschild geometry'],[]),
 ('white-hole-status','The video does not establish that white holes or traversable inter-universe routes exist physically.','open','status','Closing discussion of formation, instability, and exotic matter',['Mathematical possibilities must be separated from observational evidence'],[])
],['relativity','general-relativity','evidence'],['de-pdes'],official='https://www.veritasium.com/videos/2024/6/19/something-strange-happens-when-you-follow-einsteins-math',transcript='https://pickscribe.com/v/6akmv1bsz1M')

article('markov-chains-prediction','KZeIEiBrT_w','Markov chains: prediction with a carefully chosen state','From a mistaken argument about free will to random walks, search, and language.','Probability and computation',[
 section('feud','A mathematical result cannot be read backward for free',[
  'The video begins with a dispute between Andrei Markov and Pavel Nekrasov. A law of large numbers says that under suitable assumptions, averages settle near an expected value. Nekrasov tried to infer independence—and then free will—from regularity in social statistics.',
  'That inference reverses the logic. Even if independence can imply a convergence result, observing convergence does not establish independence. Markov sought a concrete counterexample built from dependent events.',
  'Letters in a poem supply the idea. The chance that the next letter is a vowel can depend on whether the current letter is a vowel or a consonant. Yet a sufficiently well-behaved process of such dependent transitions can still have stable long-run averages.'
 ]),
 section('state','A state summarizes what the next step needs',[
  'A Markov chain has a set of states and probabilities for moving between them. Its defining property is conditional: once the present state is known, the remaining earlier history adds no further information about the next state.',
  'This does not say consecutive outcomes are independent. Tomorrow can depend strongly on today. It says today’s chosen state carries all the history needed by the model’s transition rule.',
  'Choosing that state is often the real modeling work. A single letter may be insufficient for realistic language prediction. A longer context, or a richer state, can preserve more relevant information.'
 ],[r'P(X_{t+1}=j\mid X_t=i,X_{t-1},\ldots)=P(X_{t+1}=j\mid X_t=i)']),
 section('experiment','Turn local transitions into a population forecast',[
  'Let state A represent one category and B the other. The slider a is the chance of moving A→B; b is the chance of B→A. We update the probability of occupying A rather than generating a single random trajectory.',
  'Try a=b=1. The state alternates forever. A stationary distribution exists at equal weights, but a nonstationary starting distribution does not converge to it. This is why convergence needs conditions.'
 ],lab=experiment('markov','A two-state transition machine','Change both transition probabilities and the initial state distribution. Find a chain that converges, one that alternates, and one that never changes.','This is a finite, time-homogeneous two-state chain. Iteration is exact arithmetic up to floating-point rounding. Irreducibility and aperiodicity govern convergence; they are not assumed by the sliders.')),
 section('stationary','Stationarity balances probability flow',[
  'If p is the probability of A, the next step retains p(1−a) from A and gains (1−p)b from B. A stationary value p* remains unchanged by this update.',
  'Solving gives p*=b/(a+b) when a+b>0. This is a balance of flows: p*a=(1−p*)b. In a general finite irreducible chain a unique stationary distribution exists; convergence from every starting distribution also needs aperiodicity.'
 ],[r'p_{t+1}=p_t(1-a)+(1-p_t)b',r'p_*a=(1-p_*)b\quad\Longrightarrow\quad p_*=\frac{b}{a+b}']),
 section('monte-carlo','Monte Carlo: simulate a distribution, then estimate a quantity',[
  'The video follows Stanislaw Ulam from solitaire to simulation of complicated physical histories. When enumerating every possible outcome is impractical, sample many representative histories and summarize the outcomes.',
  'A neutron-transport model might track a particle’s current position, direction, and energy, then sample its next interaction. The state must include the variables that determine the next-step distribution. This article does not model a weapon or compute a critical mass.',
  'Monte Carlo is broader than Markov chains: independent random samples also qualify. Markov chain Monte Carlo deliberately uses dependence to sample a target distribution. Correlation affects the effective information in the resulting sample and must be assessed.'
 ]),
 section('pagerank','PageRank: importance becomes a long-run visit frequency',[
  'Imagine a browser following links at random. A page gets substantial long-run attention when other frequently visited pages send probability toward it. Counting incoming links alone misses this recursive structure.',
  'The original PageRank model includes random teleportation: a fraction of steps jump to a page chosen from a prescribed distribution. This helps prevent trapping in disconnected components or closed loops. Pages with no outgoing links need an explicit dangling-page rule.',
  'For the common uniform-teleportation version, the update mixes link-following with a uniform restart. With positive restart probability and appropriate dangling-page handling, the finite chain has a unique attracting stationary distribution. This historical model is not a claim about every signal in modern search ranking.'
 ],[r'\boldsymbol\pi=\alpha P^T\boldsymbol\pi+(1-\alpha)\mathbf u,\qquad0<\alpha<1']),
 section('language','Language prediction and the limits of the analogy',[
  'Claude Shannon explored text generation by preserving progressively longer contexts. Character pairs can produce fragments resembling words; word contexts can produce locally plausible phrases. The model’s state determines which dependencies it can represent.',
  'Modern transformer language models use far richer context-dependent computations than a small fixed transition table. Describing token generation as conditional next-step prediction does not make a two-state Markov chain an adequate description of their mechanism.',
  'Likewise, feedback does not categorically forbid Markov modeling. A feedback system may be Markovian with a sufficiently rich state, or need nonstationary dynamics. The difficulty is capturing the relevant variables and how their transition law changes.'
 ]),
 section('worked','Calculate a forecast and a stationary fraction',[
  'Let a=0.2 and b=0.3, starting entirely in A. The first probability is 0.8. The second is 0.8·0.8+0.2·0.3=0.70. The stationary A fraction is 0.3/(0.2+0.3)=0.6.',
  'Subtracting 0.6 from the recurrence shows each remaining deviation is multiplied by 0.5. Thus pₜ=0.6+0.4·0.5ᵗ. We can predict a distribution reliably while remaining uncertain about an individual next outcome.'
 ],[r'p_t=0.6+0.4(0.5)^t']),
 section('check','Memoryless does not mean independent',[
  'Card shuffling is another chain on a very large state space. The familiar “seven riffles” result concerns a particular random-riffle model and a chosen closeness-to-uniform measure. It does not certify that any seven physical shuffles are perfectly random.'
 ],question=question('A process is Markovian. Must consecutive states be independent?',['No; the next state may depend on the present state.','Yes; all history including the present is irrelevant.','Yes, whenever a stationary distribution exists.'],0,'The Markov property discards additional earlier history after conditioning on the current state. It retains dependence on that current state.'))
],['Build and iterate a transition model','Separate dependence, stationarity, convergence, and prediction'],[
 ('dependence','Dependent chains can exhibit stable long-run averages under suitable conditions.','established','feud','Markov’s counterexample using vowels and consonants',['The relevant ergodic or law-of-large-numbers conditions hold'],[]),
 ('stationary','A stationary distribution need not attract every initial distribution.','model','stationary','Transition probabilities and long-run proportions',['Time-homogeneous finite-state chain'],['The periodic alternating chain is a counterexample to unconditional convergence.']),
 ('memory','Feedback does not by itself rule out a Markov representation.','model','language','27:10 · memorylessness and the discussion of feedback',['The state may need additional variables and a changing transition rule'],['A small fixed transition table can be inadequate even when a richer Markov model is possible.'])
],['probability','matrices','evidence'],['pr-bayes-theorem','la-matrix-multiplication'],official='https://www.veritasium.com/videos/2025/12/25/the-strange-math-that-predicts-almost-anything',transcript='https://www.usetranscribe.io/yt/KZeIEiBrT_w/strange-math-predicts')

article('entropy-energy-time','DxL2HoqLbyA','Entropy: why useful differences disappear','Count possibilities, build a heat engine, and follow Earth’s energy budget.','Thermodynamics',[
 section('sun','If Earth sends energy back out, what does sunlight provide?',[
  'The video opens with an unexpectedly difficult question: what does Earth get from the Sun? Energy is a useful first answer, but Earth also emits energy into space. In an approximate steady state the outgoing and incoming powers balance.',
  'What matters is the quality and distribution of that energy. Sunlight arrives from a hot source and Earth radiates at a much lower temperature. The flow supports processes that consume useful differences while producing entropy.',
  'A living planet can therefore maintain local structure while the combined environment gains entropy. Earth is an open system. “Everything must become locally messier” is not the second law.'
 ]),
 section('engine','A heat engine needs both a hot side and a cold side',[
  'A cyclic engine absorbs heat Qh from a hot reservoir, converts part into work W, and rejects the remaining Qc into a colder reservoir. Energy conservation says W=Qh−Qc.',
  'Carnot’s ideal reversible engine puts a limit on efficiency depending only on the reservoir temperatures. A reversible cycle can be run backward without leaving net changes elsewhere; a real engine introduces additional irreversibility.',
  'Temperatures in this formula are absolute kelvin values. Even a frictionless cyclic engine cannot turn all the heat taken from one finite-temperature reservoir into work while leaving no other effect.'
 ],[r'\eta=\frac W{Q_h}=1-\frac{Q_c}{Q_h}\le1-\frac{T_c}{T_h}']),
 section('counting','Macrostates hide many microscopic arrangements',[
  'A macrostate records coarse features such as how much energy is in each part of a system. A microstate specifies a detailed arrangement compatible with those features. Many microstates can look identical at the coarse scale.',
  'A balanced distribution often corresponds to vastly more microstates than an extreme imbalance. Typical evolution therefore leads toward the larger collection, assuming dynamics that explore the accessible possibilities appropriately.',
  'Boltzmann entropy relates entropy to multiplicity: S=kB ln Ω. The logarithm makes independent multiplicities additive. This counting explanation is more precise than treating entropy as a visual messiness score.'
 ],[r'S=k_B\ln\Omega']),
 section('experiment','Watch multiplicity overwhelm an extreme arrangement',[
  'As a simpler counting model, let each of N particles occupy the left or right half independently with equal probability. The macrostate is the number in the left half; its multiplicity is a binomial coefficient.',
  'Increase N. Compare the number of balanced arrangements with the single all-left arrangement. The same panel separately calculates an ideal engine efficiency and an entropy change for heat transfer; these are related ideas, not one shared molecular simulation.'
 ],lab=experiment('entropy','Count arrangements and compare temperature differences','Increase the particle count, then vary the two reservoir temperatures. Explain why the total number of arrangements grows even when the most likely fraction stays near one half.','The spatial counting model assigns independent left/right positions. It does not simulate the video’s energy-packet solid. Reservoir formulas use ideal fixed temperatures in kelvin and a transfer of 1 joule.')),
 section('heat','Why spontaneous heat flow produces entropy',[
  'For a small reversible heat transfer, dS=dQrev/T. If an amount Q flows from a hot reservoir to a cold one, the hot side loses Q/Th and the cold side gains Q/Tc.',
  'Since Tc<Th, the gain exceeds the loss. Energy is conserved, but the total entropy increases. Reversing that transfer requires another effect, such as work input to a refrigerator.',
  'Statistical fluctuations can lower entropy in small systems for a time. The second law is overwhelmingly reliable at macroscopic scales, rather than a claim that every microscopic trajectory has strictly increasing coarse-grained entropy.'
 ],[r'\Delta S_{\rm total}=\frac Q{T_c}-\frac Q{T_h}>0\qquad(T_h>T_c)']),
 section('life','Life uses a flow through the system',[
  'A refrigerator maintains a cold interior by consuming work and releasing more heat outside. Living systems similarly maintain local organization by exchanging energy and matter with their surroundings.',
  'For thermal radiation, the entropy flux depends on the temperature of the radiation source, not merely the energy flux. In a blackbody approximation its ratio to power is 4/(3T). Low-temperature outgoing radiation therefore carries more entropy per unit energy than incoming high-temperature sunlight.',
  'Real Earth radiation, reflected sunlight, atmosphere, and temporary energy storage complicate the accounting. The conceptual point survives: a near-balanced energy budget can coexist with substantial entropy production.'
 ],[r'\dot S_{\rm blackbody}=\frac{4P}{3T}']),
 section('past','Why an arrow of time needs an unusual past',[
  'Microscopic reversibility alone does not explain why we see entropy rising toward what we call the future. A low-entropy past boundary condition is an essential part of the usual statistical explanation.',
  'The early universe’s smoothness needs care. For matter interacting mainly through short-range forces, smoothness often suggests equilibrium. With gravity, a nearly uniform distribution can have low gravitational entropy compared with collapsed structures such as black holes.',
  'The video reaches black-hole entropy and the long-term cosmic picture. Black-hole thermodynamics associates entropy with horizon area. Its implications for ultimate equilibrium depend on cosmology and quantum gravity; our counting slider establishes none of those distant forecasts.'
 ]),
 section('worked','A 600 K source and a 300 K sink',[
  'An ideal reversible engine between 600 K and 300 K has maximum efficiency 1−300/600=0.5. If it takes 100 J from the source, at most 50 J becomes work and 50 J must be rejected in that reversible cycle.',
  'For a separate direct transfer of 1 J from 600 K to 300 K, the total reservoir entropy gain is 1/300−1/600=1/600 J/K. Energy still totals the same amount. Entropy tracks a different aspect of the process.'
 ],[r'\eta_{\max}=\frac12,\qquad\Delta S_{\rm direct}=\frac1{600}\text{ J/K}']),
 section('check','Local order does not settle the entropy budget',[
  'To assess a claim about the second law, draw the system boundary first. Identify heat, work, and matter crossing it before comparing entropies.'
 ],question=question('Does a plant growing in sunlight violate the second law because it creates local structure?',['No; include sunlight and entropy exported to the environment.','Yes; the second law forbids all structure.','No; living things have no entropy.'],0,'The plant is an open system. Local organization can increase while the total entropy of the process and environment increases.'))
],['Relate multiplicity to entropy','Separate energy conservation, usable work, and entropy production'],[
 ('carnot','A reversible cyclic heat engine has efficiency 1−Tc/Th.','established','engine','Ideal engine and the Carnot limit',['Ideal reservoirs at absolute temperatures and a reversible cycle'],[]),
 ('multiplicity','High-multiplicity macrostates dominate the illustrative counting model.','model','counting','Energy spreading and microstate counting',['Equiprobable accessible microstates and appropriate coarse-graining'],['The left/right slider is a different toy model from the source’s vibrating solids.']),
 ('past-hypothesis','A low-entropy past condition is part of the statistical account of time’s arrow.','interpretation','past','The Past Hypothesis and cosmological entropy',['A coarse-grained statistical description of the universe'],['The deeper origin of that boundary condition remains open.'])
],['entropy','energy','probability','evidence'],['pr-binomial-distributions'],official='https://www.veritasium.com/videos/2023/7/18/the-most-misunderstood-concept-in-physics',transcript='https://pickscribe.com/v/DxL2HoqLbyA')

article('electricity-fields-energy','bHIhgxav9LY','Electricity: follow the fields carrying the energy','Separate charge motion, signal propagation, and power delivered to a load.','Electromagnetism',[
 section('puzzle','A bulb nearby, with wires stretching toward the Moon',[
  'The video asks you to imagine a battery and a bulb one meter apart, connected by an enormous loop of wire. The wire is so long that light takes a substantial fraction of a second to travel along it. After closing the switch, when does the bulb respond?',
  'This question deliberately exposes a familiar picture: electrons carrying packets of battery energy all the way around the wire. That picture confuses the motion of charge carriers with the propagation of an electromagnetic disturbance.',
  'There is another distinction to keep in view. The earliest nonzero influence at a load, enough power to produce visible light, and eventual steady operation need not occur at the same time. The wire geometry and the meaning of “lights up” matter.'
 ]),
 section('electrons','Charge motion is part of the circuit, not its delivery timetable',[
  'In a metal, conduction electrons respond to local electric fields. Their average drift speed can be tiny compared with electromagnetic signal speeds. In alternating current they can oscillate near their original locations while energy travels over large distances.',
  'A transformer provides a useful clue: energy crosses between coils without electrons crossing the insulating gap. The electromagnetic field supplies the connection.',
  'This does not make charges irrelevant. Surface-charge distributions, currents, conductor shape, and materials help establish the fields and their boundary conditions. A field account explains how the circuit works, rather than removing the circuit from the story.'
 ]),
 section('poynting','The Poynting vector points along electromagnetic energy flow',[
  'Electric and magnetic fields contain energy. In vacuum, the vector S=(E×B)/μ₀ gives electromagnetic energy flux: energy per unit area per unit time, with a direction.',
  'The cross product makes S perpendicular to both fields. Around an ordinary resistive circuit, energy can leave the source into the surrounding field and enter the load through its surface. For a resistive wire itself, some field energy enters the conductor and becomes heat.',
  'This is local bookkeeping. Poynting’s theorem relates changing field energy, outward field flux, and work done on matter. It replaces the misleading idea that we must track one electron from the power station to the toaster.'
 ],[r'\mathbf S=\frac1{\mu_0}\mathbf E\times\mathbf B',r'\frac{\partial u}{\partial t}+\nabla\cdot\mathbf S=-\mathbf J\cdot\mathbf E']),
 section('experiment','A schematic field picture with explicit limits',[
  'The diagram represents an ideal two-conductor transmission line supplying a resistive load. It shows the field and energy directions, while the readouts compare circuit power with two different travel distances.',
  'Vary voltage and resistance to verify the steady-power relationship. Then compare the direct vacuum separation with the long wire length. The short travel bound permits an early influence; it does not calculate how much power that coupling delivers.'
 ],lab=experiment('electricity','Follow energy alongside two conductors','Double the voltage and predict the power before reading it. Compare the direct-separation delay with the wire-length delay, and say which question each answers.','This is an ideal matched-line schematic plus elementary steady-state circuit accounting. It does not solve Maxwell’s equations for the giant loop, calculate transient coupling amplitude, or model a real bulb’s thermal response.')),
 section('ac','Alternating current can still deliver net forward power',[
  'For a matched resistive line, voltage and current reverse together. The associated electric and magnetic fields reverse together too, so their cross product retains the forward direction.',
  'A real AC load can also store energy temporarily in inductive or capacitive fields and return some of it. Reactive power and reflections therefore require more detail than the claim that energy always flows forward at every point and instant.',
  'The useful lesson is that average charge displacement does not set the range of energy transfer. Time-dependent fields can carry energy even when a charge carrier does not migrate from source to destination.'
 ],[r'P(t)=V(t)I(t),\qquad\langle P\rangle=V_{\rm rms}I_{\rm rms}\cos\phi']),
 section('transients','Return to the giant loop carefully',[
  'Closing the switch launches an electromagnetic disturbance. No influence reaches a point faster than the relevant causal propagation permits. A load only one meter away can receive an early field disturbance through space without waiting for a signal to follow the entire wire route.',
  'Its amplitude depends on the complete geometry, distributed capacitance and inductance, source and load impedances, and subsequent reflections. The source video itself notes that the bulb does not immediately receive the full battery voltage.',
  'An ideal load with no response threshold can register a tiny early signal. A visible incandescent bulb needs enough energy deposited over time to heat its filament. Thus “roughly one meter divided by c” is an onset scale under idealizations, not a universal full-brightness prediction.'
 ]),
 section('worked','Compare a nanosecond onset scale with wattage',[
  'Across one meter of vacuum, the causal travel time is about 3.34 ns. Along 300,000 km at c, the travel time is about one second. Real guided signals often propagate slower than c depending on the line’s dielectric and structure.',
  'Separately, a settled 12 V source across a 6 Ω resistor produces current 2 A and power 24 W. This steady-state calculation says nothing by itself about the first few nanoseconds of the giant-loop transient.'
 ],[r'\frac{1\text{ m}}c\approx3.34\text{ ns},\qquad I=V/R=2\text{ A},\qquad P=VI=24\text{ W}']),
 section('check','Which event have you actually timed?',[
  'When reading an electricity demonstration, identify whether it measures first signal arrival, a threshold voltage, a visible response, or an established steady state. Those measurements can all be legitimate while giving different times.'
 ],question=question('Does an early electromagnetic signal at the bulb imply immediate full steady-state power?',['No; amplitude and settling depend on the circuit.','Yes; causality fixes the full voltage.','Yes; electrons instantly traverse the whole loop.'],0,'A causal onset is only the earliest influence. Power requires a field amplitude and a load response, determined by the full transient problem.'))
],['Calculate and interpret electromagnetic energy flux','Distinguish carrier drift, onset delay, and settled power'],[
 ('field-energy','Poynting’s theorem accounts locally for electromagnetic energy transport and work on matter.','established','poynting','The Poynting vector and energy flow around the circuit',['Vacuum form S=E×B/μ₀ in the displayed explanation'],[]),
 ('early-onset','Direct field coupling can produce an early load response before a disturbance traverses an entire giant wire loop.','model','transients','The giant circuit answer and the note about partial initial voltage',['The ideal geometry supports coupling and an ideal load detects the response'],['A first response is not immediate full brightness or full power.']),
 ('ac-example','Simultaneously reversing E and B preserves their cross-product direction in the matched resistive example.','model','ac','Alternating current and field reversal',['Matched resistive load with in-phase fields'],['Reactive loads and reflections can exchange energy back toward the source.'])
],['energy','electromagnetism','vectors','evidence'],['la-cross-products'],official='https://www.veritasium.com/videos/2021/11/19/the-big-misconception-about-electricity',transcript='https://pickscribe.com/v/bHIhgxav9LY')

article('synchronization-coupled-oscillators','t-_VPRCtiUg','Synchronization: how separate rhythms lock together','Start with a clock, add a connection, and watch collective behavior emerge.','Dynamical systems',[
 section('bridge','A crowd and a bridge become one feedback system',[
  'London’s Millennium Bridge began swaying sideways as people crossed it. Pedestrians adjusted to the movement, and their forces fed back into the bridge. Understanding a single pedestrian or a single beam was not enough.',
  'The video connects this event to clocks, metronomes, fireflies, orbital resonances, chemical reactions, and the heart. These systems differ physically, but share interactions between repeating processes.',
  'The organizing question is: can a weak connection change relative timing until independent rhythms become coordinated? Coordination can be beneficial, harmless, or dangerous depending on the system.'
 ]),
 section('clocks','Huygens’ clocks reveal the importance of coupling',[
  'Christiaan Huygens noticed that pendulum clocks on a shared support could settle into a stable timing relationship. Disturbing them did not necessarily destroy that relationship permanently.',
  'The support transmits small mechanical influences. A pendulum slightly ahead or behind can gain or lose energy at a phase-dependent moment, altering its timing. The clocks can lock in opposite phase, rather than all pointing the same way.',
  'Metronomes on a moving base provide another demonstration. The base is an active part of the coupled system. Fixing it rigidly changes the interaction and can remove the synchronizing mechanism.'
 ]),
 section('phase','Describe timing with a point on a circle',[
  'An oscillator’s phase specifies where it is in its cycle. One full turn represents one full cycle. Its natural angular frequency is how quickly that phase advances without coupling.',
  'Equal frequency does not mean equal phase: two clocks can run at the same speed while remaining half a cycle apart. Frequency locking means their relative phase stops drifting; in-phase synchronization is the more specific case of nearly equal phases.',
  'The Kuramoto model discards many amplitude details and retains phase, natural frequency, and a sinusoidal coupling rule. It is a deliberately simplified way to study collective timing.'
 ],[r'\dot\theta_i=\omega_i+\frac K N\sum_{j=1}^N\sin(\theta_j-\theta_i)']),
 section('experiment','A population with no master clock',[
  'Every point is an oscillator phase on the unit circle. Their natural frequencies differ. Increase coupling and see whether the moving phases cluster despite that difference.',
  'The mean arrow is an order parameter. Its length r is close to one when the phases align and close to zero when they spread around the circle. It measures phase coherence; it is not a direct measurement of thermodynamic entropy.'
 ],lab=experiment('synchronization','Couple sixteen different rhythms','Begin with coupling zero, then increase it. Increase the frequency spread and find out whether the previous coupling still produces alignment. Compare the same elapsed time after each change.','A deterministic finite-N, all-to-all Kuramoto model with 16 oscillators is stepped using explicit Euler with Δt=0.025. Natural frequencies are fixed across the comparison. Finite-time coherence is not a proof of a sharp infinite-population transition.')),
 section('locking','A two-oscillator calculation makes the mechanism concrete',[
  'For two reciprocally coupled oscillators, let their phase difference be δ. Under the convention θ₁′=ω₁+k sin(θ₂−θ₁) and θ₂′=ω₂+k sin(θ₁−θ₂), the difference evolves as δ′=Δω−2k sin δ.',
  'A locked state needs sin δ=Δω/(2k). It can only exist when the frequency mismatch is no larger than 2|k|. For positive coupling, the branch with positive cos δ is stable.',
  'This small calculation explains why interaction must compete with frequency differences. It also shows that locked oscillators can have a persistent nonzero phase offset.'
 ],[r'\dot\delta=\Delta\omega-2k\sin\delta,\qquad |\Delta\omega|\le2|k|\ \text{for a fixed phase difference}']),
 section('examples','Similar mathematics does not make the mechanisms identical',[
  'Fireflies can adjust their timing in response to nearby flashes, producing collective waves. Local pulse interactions differ from the all-to-all sinusoidal coupling in our experiment.',
  'Tidal locking involves gravitational deformation and dissipation; orbital resonances involve integer relationships between orbital periods. They share timing structure but are not simply identical phase models.',
  'The Belousov–Zhabotinsky reaction produces waves of chemical concentration. Cardiac tissue produces waves of electrical excitation. Spiral waves can be useful analogies across these systems, while quantitative conclusions require the correct reaction or tissue model.'
 ]),
 section('entropy','Why organized rhythms do not violate thermodynamics',[
  'Many of these oscillators are driven and dissipative: metronomes need stored energy, organisms metabolize, and chemical oscillators consume available chemical free energy. Their local pattern is maintained through exchanges and dissipation.',
  'The bridge problem also involves feedback between people and structure, rather than a universal rule that crowds always synchronize. Adding damping changed that coupled dynamics and reduced the unwanted motion.',
  'The broader lesson of the video is to study interactions when putting parts together. Emergent collective behavior can be compatible with ordinary physical laws while being difficult to infer from isolated components.'
 ]),
 section('worked','Calculate a stable phase offset',[
  'Let the two natural angular frequencies differ by 0.4 and let each reciprocal coupling have k=0.5. Then sin δ=0.4/(2·0.5)=0.4, giving a stable offset about 0.412 radians, or 23.6°.',
  'If the mismatch rises to 1.2 while k stays 0.5, the required sine would be 1.2. No fixed phase difference exists in this two-oscillator model; the phases slip.'
 ],[r'\delta_* = \arcsin(0.4)\approx0.412\text{ rad}']),
 section('check','Distinguish locking from exact agreement',[
  'A coherent final picture can hide several different relationships. Ask whether the quantities agree in phase, share a frequency with an offset, or exhibit a ratio of frequencies.'
 ],question=question('Can two oscillators be frequency-locked while remaining out of phase?',['Yes; a constant nonzero phase difference is possible.','No; locking always means identical phase.','Only if they stop oscillating.'],0,'Equal average frequency makes their phase difference constant. That constant need not be zero.'))
],['Explain phase, coupling, and frequency locking','Relate collective examples while preserving their different mechanisms'],[
 ('coupling','A shared support can couple mechanical clocks and metronomes.','established','clocks','Huygens’ clocks and metronomes on a moving base',['Mechanical energy exchange through the support'],[]),
 ('kuramoto','The displayed Kuramoto model can develop phase coherence when coupling overcomes frequency spread.','model','experiment','Phase circles and the Kuramoto model',['Sixteen all-to-all sinusoidally coupled phase oscillators'],['This finite simulation does not establish a universal threshold.']),
 ('thermo','Local rhythmic order does not imply a decrease of total thermodynamic entropy.','established','entropy','Spontaneous order and examples of driven systems',['The environment and driving are included in the system accounting'],[])
],['differential-equations','waves','entropy','evidence'],['de-differential-equations'],official='https://www.veritasium.com/videos/2021/3/31/the-secret-of-synchronization',transcript='https://pickscribe.com/v/t-_VPRCtiUg')

article('many-worlds-measurement','kTXTPe3wahc','Many-worlds: what happens if the wave function never collapses?','Follow entanglement into a measuring device, then separate the calculation from its interpretation.','Quantum foundations',[
 section('two-rules','One equation for motion, another rule for measurement',[
  'The video starts with a tension in textbook quantum mechanics. Between measurements the wave function evolves continuously through the Schrödinger equation. During measurement, a separate rule assigns a definite outcome with probabilities from the Born rule.',
  'What exactly counts as a measurement? A detector is made of the same kinds of atoms as the object it measures. If those atoms follow quantum dynamics, why should a special boundary suddenly trigger a different process?',
  'This is a version of the measurement problem. Many-worlds is one proposed answer: apply the same unitary quantum evolution to the system, detector, environment, and observer, with no fundamental collapse.'
 ],[r'i\hbar\frac{d}{dt}|\psi\rangle=H|\psi\rangle']),
 section('superposition','Superposition is not simply ignorance about a hidden label',[
  'A coherent superposition combines amplitudes. If two alternatives are recombined, their relative phase can change the outcome probabilities through interference. Merely not knowing which of two ordinary alternatives occurred does not produce that phase effect.',
  'The Born rule converts amplitudes into probabilities through squared magnitudes. It is not a license to add probabilities first when the alternatives remain coherent.',
  'Schrödinger’s cat magnifies the question. A microscopic alternative is coupled to a detector and then to a macroscopic record. The thought experiment asks how definite experience fits into the state description; it is not an experimental recipe for handling animals.'
 ]),
 section('entanglement','Let the detector obey the same linear dynamics',[
  'An ideal detector maps one input state to a record labeled 0 and another to a record labeled 1. Linearity then says a superposed input evolves into a sum of correlated system–detector states.',
  'The detector does not have its own independent pure state in this joint description. It is entangled with the system. Including an observer adds another correlation, rather than changing the basic algebra.',
  'The many-worlds reading treats these differently recorded components as physically real parts of one universal state. A collapse theory changes the dynamical story; an interpretive comparison must specify which claims are dynamical and which concern what the state represents.'
 ],[r'(\alpha|0\rangle+\beta|1\rangle)|D_{\rm ready}\rangle\longrightarrow\alpha|0\rangle|D_0\rangle+\beta|1\rangle|D_1\rangle']),
 section('decoherence','The environment carries away the relative-phase information',[
  'A macroscopic detector interacts with photons, air molecules, and surrounding material. Different detector records become correlated with different environment states. If those environment states are nearly distinguishable, local interference is suppressed.',
  'Mathematically, the interference term for the accessible system is multiplied by the overlap between its associated environment states. Ignoring the environment gives a reduced density matrix that looks approximately like a classical mixture for the relevant measurements.',
  'That does not by itself select one global outcome. Decoherence explains the suppression of local interference and the stability of records; how to interpret the remaining joint state is the disputed step.'
 ],[r'\rho_{01}^{\rm reduced}\propto\alpha\beta^*\langle E_1|E_0\rangle']),
 section('experiment','Suppress interference without pretending to count worlds',[
  'The coherence slider represents the magnitude of the environment overlap in a balanced two-alternative interference model. Lower it and see fringes lose contrast. At zero overlap the local interference term vanishes.',
  'The same reduced interference curve can arise in different interpretations. The plot contains no measurement that decides whether branches are all real, one outcome collapses, or another account is appropriate.'
 ],lab=experiment('quantum','From coherent alternatives to lost fringes','Change the relative phase with full coherence, then lower the overlap. Which effect of phase becomes inaccessible? Explain what the graph does and does not establish.','The curve is a normalized two-alternative measurement probability with real nonnegative environment overlap. The additional finite path readout is a separate illustrative phasor calculation, not a branch count.','many-worlds')),
 section('objections','What the conversation with Sean Carroll is addressing',[
  'The source discusses energy conservation, how often branching occurs, and whether “everything possible” must happen. In a time-independent closed quantum model, unitary evolution preserves the energy expectation of the full normalized state. Branch talk does not require inventing an independent full-energy copy by hand.',
  'The count of worlds is not an exact primitive integer supplied by the usual decoherence calculation. Branches are an approximate description of effectively separate records. Treating them as equal-weight lottery tickets ignores their amplitudes.',
  'Nor does the interpretation imply every imaginable event occurs. The dynamics and conservation laws constrain the allowed state. A story with zero amplitude does not become permitted just because someone can describe it.'
 ]),
 section('weights','Outcome weights remain an essential question',[
  'For amplitudes α and β, the Born weights are |α|² and |β|². A simple count of two branches does not replace those unequal weights with 50–50 probabilities.',
  'Everettian accounts offer arguments for how to interpret probability and recover the Born rule when all components remain in the universal state. Those arguments and their assumptions are debated. Saying “the equation keeps evolving” does not, on its own, settle that issue.',
  'There is also no ordinary mechanism here for sending messages between decohered macroscopic branches. The video’s parallel universes belong to a quantum-interpretation discussion, distinct from the second exterior in an eternal black-hole spacetime.'
 ]),
 section('worked','Two unequal amplitudes',[
  'Take a normalized state with amplitudes √3/2 for 0 and 1/2 for 1. Squaring gives weights 3/4 and 1/4. After ideal measurement, the joint state retains those coefficients on the corresponding records.',
  'If environment states become orthogonal, the accessible interference term disappears. The record probabilities remain 3/4 and 1/4 under the Born rule; the presence of two terms does not make them equal.'
 ],[r'|\Psi\rangle=\frac{\sqrt3}{2}|0,D_0,E_0\rangle+\frac12|1,D_1,E_1\rangle',r'\langle E_1|E_0\rangle=0\quad\Rightarrow\quad P(0)=3/4,\ P(1)=1/4']),
 section('check','A compelling interpretation is still an interpretation',[
  'Superposition, interference, and environmental decoherence have strong experimental foundations. The further assertion that all decohered branches are equally real is an interpretation of that framework, not an additional result proved by our diagram or the video title.'
 ],question=question('Does observing decoherence alone establish the many-worlds interpretation uniquely?',['No; multiple accounts can reproduce local decoherence.','Yes; vanished fringes are photographs of other worlds.','Yes; every branch must have equal probability.'],0,'Decoherence suppresses interference in a subsystem. The ontology of the full state and probability interpretation require additional arguments.'))
],['Follow measurement as entanglement with records','Distinguish decoherence, Born weights, and interpretive claims'],[
 ('decoherence','Environment entanglement can suppress interference in an accessible subsystem.','established','decoherence','Environment interactions and decoherence',['Subsystem observables and environment states are specified'],[]),
 ('everett','Many-worlds applies unitary evolution universally and treats decohered components as real.','interpretation','entanglement','Discarding collapse and the conversation with Sean Carroll',['Everettian interpretation and effective branch structure'],['Decoherence alone does not select this interpretation uniquely.']),
 ('weights','A count of differently recorded components does not substitute for Born weights.','established','weights','Probability and the interpretation of branches',['Normalized amplitudes and the Born rule'],['Branching is not an equal-weight lottery over a well-defined number of worlds.'])
],['quantum-states','probability','complex-numbers','evidence'],['la-abstract-vector-spaces','pr-bayes-theorem'],transcript='https://sum.video/en/www.youtube.com/watch?v=kTXTPe3wahc')

article('one-way-speed-of-light','pTn6Ewhb27k','The one-way speed of light: where the clock convention enters','Follow a pulse out and back, then inspect the assumption hidden in distant timestamps.','Relativity and measurement',[
 section('measurement','Speed looks simple until the clocks are far apart',[
  'To measure a speed, divide distance by travel time. For a light pulse traveling from A to B, the departure and arrival occur at different places. Measuring that one-way time requires clocks at both places whose readings can be compared.',
  'The video’s title is a provocation: the speed of light is extremely well established operationally, and c has an exact SI value of 299,792,458 m/s. The subtle question is how to split a measured outward-and-return travel time into two separate one-way times.',
  'A single clock at A can time a pulse sent to a mirror at B and reflected back. It does not require synchronizing a distant clock. The two-way measurement is therefore our clean starting point.'
 ],[r'c_{\rm round\ trip}=\frac{2L}{t_{\rm return}-t_{\rm send}}']),
 section('attempts','Why obvious fixes bring a timing assumption with them',[
  'You could connect a finish-line detector to the starting clock with a cable, but then the signal in the cable has a return propagation time to calibrate. You could send a clock from A to B, but transporting it introduces assumptions about clock behavior and synchronization.',
  'Slow transport is consistent with Einstein synchronization in standard special-relativistic coordinates. It does not give an entirely convention-free comparison if you simultaneously change the distant-time convention and transform the clock description consistently.',
  'The video walks through proposed workarounds because the trap is often hidden in the auxiliary signal. A high-speed camera, reflected pulse, or synchronization message can quietly turn a purported one-way measurement into a round trip.'
 ]),
 section('einstein','Einstein synchronization assigns the midpoint',[
  'Let a pulse leave A at local time t₁, reflect at B, and return at t₃. Einstein synchronization assigns the distant reflection the time (t₁+t₃)/2. That sets equal coordinate travel times in the two directions.',
  'This is a useful, symmetric convention in an inertial frame. Calling it a convention does not weaken the observed round-trip regularity or mean that clocks can be set arbitrarily while every other formula stays unchanged.',
  'A different consistent assignment changes the coordinate description of simultaneity and associated one-way coordinate speeds. When all quantities are transformed together, the local observations remain the same.'
 ],[r't_B=\frac{t_1+t_3}{2}']),
 section('experiment','Change the assignment while keeping the return event',[
  'Write the assigned outward fraction of the round-trip time as ε. The remaining fraction 1−ε belongs to the return leg. The standard midpoint choice is ε=1/2.',
  'Move ε and watch the reflection event move horizontally in the coordinate diagram while the measured return event stays fixed. You are changing distant timestamps, not sending a physical signal to alter light.'
 ],lab=experiment('clocks','Split one round trip into two coordinate times','Compare ε=0.5 with ε=0.25 and ε=0.75. Identify which events have readings on the same local clock and which one requires a distant-time assignment.','This one-dimensional resynchronization model uses 0<ε<1 and a fixed measured round-trip c. It illustrates coordinate freedom; a full multidirectional convention must be applied consistently to clocks and dynamics.')),
 section('formula','Two coordinate speeds can share one round-trip result',[
  'If the one-way distance is L and the measured round trip lasts 2L/c, the assigned outward time is 2εL/c. Dividing distance by that time gives c/(2ε). The return speed similarly becomes c/[2(1−ε)].',
  'Their reciprocal travel times always add back to 2L/c. At ε=1/4 the assigned speeds are 2c and 2c/3. The first is a coordinate speed, not a locally measured signal outrunning the invariant light cone.',
  'The video discusses an extreme one-instantaneous-direction description. That is a limiting, unusual coordinate assignment; our controls stay away from ε=0 and 1 to keep both assigned times finite.'
 ],[r'c_{\to}=\frac c{2\varepsilon},\qquad c_{\leftarrow}=\frac c{2(1-\varepsilon)}',r'\frac L{c_{\to}}+\frac L{c_{\leftarrow}}=\frac{2L}{c}']),
 section('mars','The Mars conversation exposes what can actually be observed',[
  'Imagine sending a message to Mars and receiving an immediate reply after 20 minutes on Earth’s clock. The usual symmetric convention assigns ten minutes to each leg, excluding any response delay.',
  'An alternate synchronized coordinate description can assign unequal outbound and inbound times while preserving the same locally measured 20-minute interval. The astronaut’s assigned distant clock reading changes with that description.',
  'This does not establish a hidden preferred direction of nature, a failure of relativity, or an experimental loophole for instant messaging. A genuine physical anisotropy would require an operationally distinct prediction, not merely relabeling distant time.'
 ]),
 section('worked','Check the arithmetic with a 2-microsecond round trip',[
  'Let the measured round trip be 2 μs, so L is about 299.8 m. Einstein synchronization assigns 1 μs to each leg. Choosing ε=1/4 assigns 0.5 μs outward and 1.5 μs back.',
  'Both descriptions predict the same pulse returning to the same clock after 2 μs. The measured event pair has not changed. Only the assigned remote reflection time has changed.'
 ],[r't_{\to}=0.5\,\mu\mathrm s,\quad t_{\leftarrow}=1.5\,\mu\mathrm s,\quad t_{\to}+t_{\leftarrow}=2\,\mu\mathrm s']),
 section('check','An operational distinction, not a denial of measured c',[
  'The lasting lesson is to locate every clock and every signal path in a measurement. A synchronization convention and a physical hypothesis can look similar in words while having different observable content.'
 ],question=question('Changing ε in this model does what?',['Changes assigned distant times and one-way coordinate speeds, preserving the measured round trip.','Changes the locally measured speed of light through a physical mechanism.','Makes round-trip measurements unreliable.'],0,'The same local send-and-return events are retained. The remote time assignment and coordinate one-way speeds change together.'))
],['Locate the synchronization assumption in one-way timing','Distinguish coordinate conventions from measurable physical anisotropy'],[
 ('round-trip','A single local clock can measure an outward-and-return travel interval.','established','measurement','The mirror experiment and historical speed measurements',['The path length and local elapsed time are specified'],[]),
 ('synchronization','Einstein synchronization assigns the remote reflection the midpoint of local send and return times.','model','einstein','Einstein’s synchronization convention',['An inertial-frame synchronization procedure'],[]),
 ('coordinate-freedom','Consistent resynchronization changes coordinate one-way speeds without changing the same local round-trip observations.','established','formula','Unequal outward and return speeds and the Mars example',['Clock readings and dynamics are transformed consistently'],['This is not evidence for physical preferred-direction propagation or usable faster-than-light signaling.'])
],['relativity','evidence'],transcript='https://sum.video/en/www.youtube.com/watch?v=pTn6Ewhb27k')

article('quantum-paths-action','qJZ1Ez28C-A','Quantum paths and action: how classical motion emerges','Add phase arrows before squaring, and see why stationary paths survive.','Quantum mechanics',[
 section('beach','A shortest path is not always the fastest path',[
  'Imagine rescuing someone in water when you can run faster than you can swim. The straight route is shortest in distance, but a longer route with more running can take less time. Changing the crossing point changes the total travel time.',
  'Light refraction has a related stationary-travel-time description. The deeper physics story in the video concerns action: a quantity built from a system’s motion whose stationary variation produces classical equations.',
  'The word stationary matters. The relevant first-order change vanishes around the classical path; a minimum is a common example, not a universal guarantee. The system does not need to know its destination and consciously choose a route.'
 ]),
 section('blackbody','Quantization enters through a constant with units of action',[
  'The video traces quantum ideas through thermal radiation. Classical equipartition applied to infinitely many short-wavelength cavity modes leads to a high-frequency divergence, often called the ultraviolet catastrophe.',
  'Planck’s radiation formula uses energy quanta proportional to frequency, E=hf. High-frequency excitations then require larger energy packets and are statistically suppressed at a given temperature.',
  'The historical sequence is subtler than a single failed prediction suddenly forcing a fully formed theory. The source’s references include discussion of that historical nuance. What we need for the later argument is h: a constant with units of energy times time, the units of action.'
 ],[r'E=hf,\qquad [h]=\text{joule}\cdot\text{second},\qquad\hbar=\frac h{2\pi}']),
 section('matter','Matter waves bring phase into particle motion',[
  'Einstein applied the quantum idea to light, and de Broglie proposed a wavelength associated with matter momentum: λ=h/p. A particle description and a wave description can therefore be connected by phase.',
  'In a two-slit experiment, the probability at a detector depends on adding the amplitudes associated with alternatives and then taking the squared magnitude. Adding the separate probabilities misses the interference term.',
  'Which-path records change the situation. When the alternatives are correlated with distinguishable environmental states, their local interference is suppressed. The amplitude calculation must include what is actually measured and recorded.'
 ],[r'\lambda=\frac hp,\qquad P\propto|A_1+A_2|^2=|A_1|^2+|A_2|^2+2\operatorname{Re}(A_1A_2^*)']),
 section('paths','Feynman’s move: sum amplitudes over histories',[
  'The path-integral formulation replaces a single guessed trajectory with an amplitude sum over possible histories connecting specified endpoints. In the elementary nonrelativistic picture, a path contributes a phase related to its action S.',
  'For a particle with kinetic energy T and potential energy V, the Lagrangian is L=T−V and the action is its time integral. The phase factor is exp(iS/ℏ), a unit arrow in the complex plane.',
  'Saying the particle “takes every path” is an evocative description of this mathematical sum. The experimentally supported object is the resulting amplitude prediction. It does not amount to observing a set of simultaneous ordinary hidden trajectories.'
 ],[r'S[x]=\int_{t_i}^{t_f}L(x,\dot x,t)\,dt,\qquad L=T-V',r'K(x_f,t_f;x_i,t_i)=\int\mathcal D x\ e^{iS[x]/\hbar}']),
 section('experiment','A bend costs action, and action rotates an arrow',[
  'Take a unit-mass free particle that starts and ends at x=0 over a time interval of length 1. Explore the family x(t)=a sin(πt). The straight stationary path is a=0.',
  'Increasing the bend increases the kinetic action. Increasing the action-to-phase scale makes small changes rotate the phase more rapidly. The finite path readout adds a sample of these arrows, illustrating cancellation without pretending to evaluate the full path integral.'
 ],lab=experiment('action','Compare a trial path with the stationary path','Move the bend through zero and watch its action. Then increase the action-to-phase scale. Explain why nearby alternatives away from stationarity acquire rapidly changing phases.','The action difference is evaluated exactly for x(t)=a sin(πt) with mass and duration set to 1. The finite equal-weight phasor sum samples only this one-parameter family and omits a propagator’s normalization and path measure.')),
 section('stationary','Why large-scale motion concentrates around classical paths',[
  'For most histories, a small change of the path changes S to first order. When those action changes are large compared with ℏ, nearby phase arrows point in many different directions and tend to cancel in the sum.',
  'At a stationary path, the first variation δS is zero. Nearby paths have more similar phases to first order and can reinforce one another. This is the stationary-phase connection to classical mechanics.',
  'More than one stationary contribution can matter, and quantum effects can remain important when relevant action differences are comparable with ℏ. This is an approximation regime, not a rule that every nonclassical contribution is exactly zero.'
 ],[r'\delta S=0\quad\Longrightarrow\quad\frac{d}{dt}\frac{\partial L}{\partial\dot x}-\frac{\partial L}{\partial x}=0']),
 section('grating','The foil demonstration changes which phases cancel',[
  'The source’s striking optical demonstration blocks selected strips of a reflecting surface. An ordinary mirror gives strong reflection near the stationary optical path because contributions elsewhere largely cancel.',
  'A patterned surface changes the amplitude sum by removing selected contributions. Directions that were suppressed by cancellation can then receive detectable light. This is the logic of diffraction and grating design.',
  'Blocking part of the light can therefore increase intensity at a previously dark location, while reducing or redistributing the total transmitted or reflected power. It does not create energy. A full calculation must include wavelength, geometry, aperture, and material response.'
 ]),
 section('worked','Calculate a phase cancellation and a trial action',[
  'Two equal unit amplitudes with phases 0 and π add to zero. Block the second contribution and the remaining amplitude has squared magnitude 1 at that selected detector location. This small example captures the cancellation idea, not the complete grating field.',
  'For x(t)=a sin(πt), the velocity is aπ cos(πt). Integrating kinetic energy over t from 0 to 1 gives S=a²π²/4 for unit mass. It is stationary at a=0, and its first derivative with respect to a vanishes there.'
 ],[r'|1+e^{i\pi}|^2=0,\qquad|1|^2=1',r'S(a)=\frac12\int_0^1a^2\pi^2\cos^2(\pi t)\,dt=\frac{a^2\pi^2}{4}']),
 section('everything','A common framework still needs the right laws',[
  'Action methods organize classical mechanics, electromagnetism, and quantum field theory. But writing an integral over histories does not determine the correct Lagrangian, resolve quantum gravity, or select a unique theory of everything.',
  'That is the point to carry into our larger journey: a powerful framework tells you how a proposed model generates predictions. Experiments and consistency still constrain which model describes nature.'
 ],question=question('Why do stationary paths matter in the classical limit?',['Nearby action phases vary less to first order and can reinforce.','Nature measures every route and chooses the shortest distance.','All other paths have exactly zero amplitude individually.'],0,'Stationary phase concerns the sum of complex contributions. It does not assign zero amplitude to each alternative or require a conscious optimization.'))
],['Connect action, phase, interference, and stationary variation','Interpret the optical demonstration without turning a formalism into an observed hidden trajectory'],[
 ('amplitudes','Coherent alternatives combine by adding amplitudes before taking a squared magnitude.','established','matter','15:16 · the double slit and adding alternatives',['Alternatives are coherent and no distinguishing record is retained'],[]),
 ('stationary-phase','Stationary action underlies the classical stationary-phase approximation.','established','stationary','20:00 onward · Feynman phases and classical paths',['Appropriate semiclassical regime and a well-defined amplitude calculation'],['Stationary is more general than a global minimum.']),
 ('grating','A patterned aperture or reflector can remove cancelling contributions and redirect intensity.','established','grating','25:01 · mirror and patterned-foil demonstration',['Wave interference with a specified optical geometry'],['This redistributes power and does not establish directly observed classical trajectories.']),
 ('framework','A path-integral framework does not by itself supply a complete theory of everything.','open','everything','31:16 · Lagrangians and the theory-of-everything discussion',['The dynamics and relevant degrees of freedom still need to be specified'],[])
],['quantum-states','complex-numbers','energy','waves','evidence'],['de-eulers-formula-dynamically','integration'],official='https://www.veritasium.com/videos/2025/12/25/something-strange-happens-when-you-trust-quantum-mechanics',transcript='https://pickscribe.com/v/qJZ1Ez28C-A')

assert len(ARTICLES)==8,len(ARTICLES)
(AUDIT/'authored-articles.json').write_text(json.dumps(ARTICLES,indent=2)+'\n')
print('Authored',len(ARTICLES),'video articles')

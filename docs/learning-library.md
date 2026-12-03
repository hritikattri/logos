# Source-led learning library

The December 2026 expansion adds **35 mathematics lessons and eight video articles**, initially bringing the catalogue to **57 explorations**. Open Logos, choose **Learn**, and select a topic card. The eight articles appear under **Research**, with subject/topic filters. All content and experiments work offline after building; source links open the original publishers online.

## Courses

The inventory follows the publisher's actual topic membership, including short supplementary chapters and video-only lessons. Course position follows the publisher's order; prerequisite links describe actual dependencies and do not gate access.

| Course | Entries | IDs | Source |
| --- | ---: | --- | --- |
| Linear algebra | 16 | `la-*` | [3Blue1Brown collection](https://www.3blue1brown.com/?topic=linear-algebra) |
| Differential equations | 10 | `de-*` | [3Blue1Brown collection](https://www.3blue1brown.com/?topic=differential-equations) |
| Probability | 9 | `pr-*` | [3Blue1Brown collection](https://www.3blue1brown.com/?topic=probability) |

Each lesson has an opening picture, a relevant interactive model, a derivation, an explicitly calculated example, a question with an explanation, and limitations. The source title and original video remain linked even when the Logos title differs. The sources' wording, drawings, thumbnails, audio, and animation assets are not redistributed.

The experiments cover basis images, composition, determinants, 3D maps, duality, cross products, polynomial differentiation, pendulum phase space, heat modes, Fourier sums, complex flow, finite-window Laplace probes, Bayesian conditioning, binomial masses, beta densities, Gaussian area, and convolution. Reused models share a mathematical mechanism; each lesson supplies its own question and account. A fixed oblique 3D view is labeled as a projection, and numerical approximations identify their method and domain.

## Video articles

| Article | Catalogue ID | Original video |
| --- | --- | --- |
| Black holes, white holes, and causal maps | `black-holes-white-holes` | [Veritasium](https://www.youtube.com/watch?v=6akmv1bsz1M) |
| Markov chains and prediction | `markov-chains-prediction` | [Veritasium](https://www.youtube.com/watch?v=KZeIEiBrT_w) |
| Entropy, energy, and time | `entropy-energy-time` | [Veritasium](https://www.youtube.com/watch?v=DxL2HoqLbyA) |
| Electricity and field energy | `electricity-fields-energy` | [Veritasium](https://www.youtube.com/watch?v=bHIhgxav9LY) |
| Coupled-oscillator synchronization | `synchronization-coupled-oscillators` | [Veritasium](https://www.youtube.com/watch?v=t-_VPRCtiUg) |
| Many-worlds and measurement | `many-worlds-measurement` | [Veritasium](https://www.youtube.com/watch?v=kTXTPe3wahc) |
| One-way light speed and clocks | `one-way-speed-of-light` | [Veritasium](https://www.youtube.com/watch?v=pTn6Ewhb27k) |
| Quantum paths and action | `quantum-paths-action` | [Veritasium](https://www.youtube.com/watch?v=qJZ1Ez28C-A) |

These are original articles following the source explanations, with added definitions, derivations, examples, and one relevant model each. Their claim disclosures distinguish established results, model assumptions, interpretations, and open questions. None of the new entries is presented as an original research paper.

In particular: a maximal eternal spacetime extension does not establish an astrophysical white hole; an early electrical influence does not establish immediate full bulb power; feedback does not categorically forbid a Markov model; decoherence does not uniquely establish many-worlds; and changed one-way coordinate speeds are not a physical faster-than-light signal. Finite phasor sums illustrate interference without pretending to compute a complete quantum propagator.

## Source audit

[The source ledger](sources/learning-library.json) maps every requested source to exactly one new catalogue entry. It records the topic snapshot, original video IDs, publisher repository tree hashes, and 78 source texts with SHA-256 hashes. Public publisher MDX and English captions are preferred. Third-party transcript viewers supply video speech where the official YouTube caption endpoint returned empty responses, including the three newer Laplace chapters and the eight Veritasium videos. Mirror provenance remains explicit; the video is the teaching source. No claim of having visually inspected every frame is made.

Downloaded raw sources live only in the ignored `outputs/source-audit/` editorial cache. They do not ship in the binary or a lesson pack. To verify the captured snapshot:

```bash
python3 scripts/fetch-learning-sources.py --verify
```

On another checkout, omit `--verify` to retrieve the listed public sources. `--refresh` downloads them again and reports differences without silently approving changed source material. Dynamic HTML can change even when a transcript does not, so differences require editorial inspection. The collection inventory is a dated snapshot; fetching its sources does not automatically publish new lessons.

## Authoring and compatibility

Content documents now accept an optional `lab` block. Its kind selects a built-in mathematical model; title, instructions, assumptions, and bounded slider controls are authored in `content.json`. Models and restoration live in `web/src/components/explorations/`. Checkpoints keep each section's controls in the existing `experiments` state, with normal autosaving, backups, conflicts, and recovery.

Manifests can declare `series: { id, title, position, total }`. Course labels and stable position sorting are independent of prerequisite order. Series positions must be positive and within the declared length. The source inventory test checks every position in each of these three complete collections.

Packs requiring the new labs or series metadata declare **content API 2**. Older reading/vector packs continue to use API 1, which remains supported. A new lab falsely labeled API 1 is rejected. The API bump prevents an older application from advertising support for content it cannot render. New mathematical model kinds still require a compatible application build.

Verification covers every new formula, every model at its initial settings and individual control bounds, independent mathematical identities, source coverage, and real browser journeys through all 43 new entries. Numerical limits and approximation caveats are part of the content, not proof that a model describes an unstated physical system.

The visual-learning rollout brings the current total to **61** with local linearity, partial derivatives, pendulum models, and harmonic waves. The previously curated source collections retain their original lesson identities and ordering. New 3D and sketch activities appear within their relevant lessons, and existing reading-section links remain usable.

# The calculus collection

Run `./logos` for the searchable library. Lessons appear after their prerequisites; each lesson’s **Before you begin** section links back to those foundations. You can also use `./logos open <id>`.

The three earlier explorations remain: `geometric-derivatives`, `combining-functions`, and `eulers-number`.

| Lesson ID | Experiments |
| --- | --- |
| `implicit-differentiation` | Move on a circle, inspect horizontal and vertical tangents, then link endpoint rates of a rigid rod. |
| `limits` | Move an isolated point without changing its limit; contrast jumps and oscillation using exact witness sequences. |
| `epsilon-delta` | Certify a whole quadratic input interval with an error bound; let an adversary defeat a jump for every proposed radius. |
| `l-hopitals-rule` | Compare first- and second-order vanishing, test an invalid form, and see a convergent ratio with a nonconvergent derivative ratio. |
| `integration` | Refine signed velocity rectangles; compare displacement and total distance; inspect an exact moving-endpoint strip. |
| `area-and-slope` | Flatten signed area into an average height and read the same number as an antiderivative secant slope. |
| `higher-order-derivatives` | Follow position, velocity, acceleration, and jerk; normalize a change of changes by h². |
| `taylor-series` | Match cosine derivatives at a movable center, inspect a remainder bound, and probe a geometric series inside and outside its convergence radius. |
| `taylor-series-geometric-view` | Identify a rectangle, signed triangle, and curved remainder; generate factorials through repeated integration. |
| `derivatives-and-transforms` | Watch normalized neighborhoods stretch, reverse, or collapse; test attraction and repulsion of logistic fixed points. |

Each of these ten lessons has two experiments, three explanation stages per experiment, a prediction for each, two transfer decisions, and a numerical exercise. The numerical field accepts a decimal or a simple fraction. Experiments, exercise attempts, and reflections save independently for each lesson.

The lesson sources link to the corresponding 3Blue1Brown references. The implemented examples, diagrams, prose, and exercises are original. Some examples deliberately differ from the source to test transfer rather than recall.

The collection states domain and theorem conditions explicitly. In particular, L’Hôpital’s rule is conditional, signed integrals need not be distances, a zero derivative is only a zero first-order response, and a Taylor polynomial does not promise convergence everywhere. Graphs and tables illustrate these claims; analytic identities, bounds, and witnesses justify them where provided.

The shared workbench and numerical models live in `web/src/lessons/calculus-kit`; individual definitions live under their lesson IDs. `./scripts/check` validates the code, authored mathematics, models, metadata, and storage/API behavior. `./scripts/check --browser` adds the full interactive journey, using only generated test records under `outputs/`.

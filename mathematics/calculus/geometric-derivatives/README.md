# Five derivatives through geometry

Open [index.html](index.html) in a browser. The lesson works directly from a local file, without a server, package installation, or network connection. Keep its directory structure intact so it can load the shared, bundled KaTeX renderer and fonts from `assets/vendor/katex/`.

Choose an example, change the input and finite change sliders, and follow the four stages from the changing shape to its derivative. The prediction questions give explanatory feedback. The cube can be separated into its component pieces; the sine lesson includes a geometric justification of the small-angle limit.

| Function | Geometric viewpoint | Derivative |
| --- | --- | --- |
| x² | Added strips and corner of a growing square | 2x |
| x³ | Added face slabs, edge prisms, and corner of a growing cube | 3x² |
| √x | Area becomes the input; side length becomes the output | 1/(2√x), x > 0 |
| 1/x | Added and removed strips of a fixed-area rectangle | −1/x², x ≠ 0 |
| sin x | Exact chord displacement and its vertical projection on a unit circle | cos x, with x in radians |

The displayed finite-change identities are exact. Decimal readouts are rounded. The animation stops at a small positive change; it does not simulate reaching zero. The lesson distinguishes this finite experiment from the mathematical limit, and records where its positive-length illustrations cover only part of a function's domain.

Original SVG diagrams and lesson text for Logos, inspired by [3Blue1Brown's Derivative formulas through geometry](https://www.3blue1brown.com/lessons/derivatives-power-rule/). No video assets or artwork were copied.

Equations are authored in LaTeX and rendered by the locally bundled KaTeX 0.19.1. Display equations use proper fractions, radicals, limits, aligned equalities, and the same colors as the diagrams. Inline mathematical notation is typeset too. KaTeX emits accessible MathML alongside its visual HTML. Repeated formulas are cached so slider animations do not repeatedly typeset the same expressions.

Run `node verify.cjs` from this folder to check finite-change identities, geometric accounting, limit behavior, LaTeX parsing, accessible math output, caching, and controls using a lightweight DOM harness. The harness is not a browser layout or rendering test. It writes diagram snapshots to the ignored `outputs/` folder for optional inspection.

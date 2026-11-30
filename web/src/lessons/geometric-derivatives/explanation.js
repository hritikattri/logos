// Authored explanations are static per stage. Interactive readouts live in React.
import { math, inlineMath } from '../../lib/math';
import { squeezeDiagram } from './geometry';
const tex = String.raw;
function equations(lines) {
  return lines
    .map(
      ([label, body]) =>
        `<div class="formula-label">${label}</div><div class="equation">${math(body, true)}</div>`,
    )
    .join('');
}
export function story(id, stage) {
  let title = '',
    body = '',
    eqs = [],
    note = '';
  if (id === 'square') {
    const titles = [
      'Start with what x² actually measures.',
      'Two rectangles, and one small square.',
      'Compare area change with side change.',
      'Only the first-order contribution remains.',
    ];
    title = titles[stage];
    if (stage === 0) {
      body = tex`Let the side of a square grow from $x$ to $x+h$. Its area grows from $x^2$ to $(x+h)^2$. The colored border is the actual output change $\Delta A$. Move the sliders before counting it.`;
      eqs = [['Input → output', tex`\text{side }x\;\longmapsto\;\text{area }x^2`]];
    }
    if (stage === 1) {
      body = tex`Each teal strip is $x$ long and $h$ wide, so each has area $xh$. Their meeting point is a pink square of area $h^2$. All three pieces matter for a finite $h$.`;
      eqs = [
        [
          'Exact area accounting',
          tex`\Delta A=\textcolor{#087e8b}{xh+xh}+\textcolor{#b34b70}{h^2}`,
        ],
        ['The same fact, algebraically', tex`(x+h)^2-x^2=2xh+h^2`],
      ];
    }
    if (stage >= 2) {
      body =
        stage === 2
          ? tex`Divide every piece’s area by the side increase $h$. The two strips contribute $x$ each. The corner contributes $h$. Notice: $h^2$ becomes $h$ after division; it is not yet zero.`
          : tex`Now let $h$ approach zero. The corner’s contribution to $\frac{\Delta A}{h}$ approaches zero, while the two strips contribute $2x$. This limit is the derivative.`;
      eqs = [
        [
          'Exact finite-change rate',
          tex`\frac{\Delta A}{h}=\textcolor{#087e8b}{2x}+\textcolor{#b34b70}{h}`,
        ],
      ];
      if (stage === 3)
        eqs.push([
          'Take the limit',
          tex`\begin{aligned}\frac{d}{dx}x^2&=\lim_{h\to0}(2x+h)\\&=\textcolor{#087e8b}{2x}\end{aligned}`,
        ]);
      note =
        'We discard no area in the exact equation. The corner disappears from the limiting rate, not from the finite shape.';
    }
  }
  if (id === 'cube') {
    title = [
      'Start with a volume.',
      'Account for seven new pieces.',
      'Divide every volume by h.',
      'Why the exponent 3 becomes a coefficient.',
    ][stage];
    if (stage === 0) {
      body = tex`Increase all three side lengths of a cube from $x$ to $x+h$. The added material forms a shell around the original cube. Separate or reassemble the pieces to inspect how they fit together.`;
      eqs = [['Input → output', tex`\text{side }x\;\longmapsto\;\text{volume }x^3`]];
    }
    if (stage === 1) {
      body = tex`There are three face slabs of size $x\times x\times h$, three edge prisms of size $x\times h\times h$, and one corner cube of size $h\times h\times h$. This partition is exact.`;
      eqs = [
        [
          'Exact volume accounting',
          tex`\Delta V=\textcolor{#087e8b}{3x^2h}+\textcolor{#b66a10}{3xh^2}+\textcolor{#b34b70}{h^3}`,
        ],
      ];
    }
    if (stage >= 2) {
      body =
        stage === 2
          ? tex`After division, the face slabs contribute $3x^2$, the edges contribute $3xh$, and the corner contributes $h^2$. The table shows the complete finite rate.`
          : tex`The edge and corner contributions tend to zero after division by $h$. The three faces supply the surviving coefficient: one $x^2$ contribution for each growing dimension.`;
      eqs = [
        [
          'Exact finite-change rate',
          tex`\frac{\Delta V}{h}=\textcolor{#087e8b}{3x^2}+\textcolor{#b66a10}{3xh}+\textcolor{#b34b70}{h^2}`,
        ],
      ];
      if (stage === 3)
        eqs.push([
          'Take the limit',
          tex`\begin{aligned}\frac{d}{dx}x^3&=\lim_{h\to0}(3x^2+3xh+h^2)\\&=\textcolor{#087e8b}{3x^2}\end{aligned}`,
        ]);
      note = tex`A tiny volume by itself proves nothing about a derivative. Check its size after division by $h$.`;
    }
  }
  if (id === 'root') {
    title = [
      'Swap the input and output.',
      'Name the side increase Δs.',
      'Solve for side change per area change.',
      'A longer edge means a smaller response.',
    ][stage];
    if (stage === 0) {
      body = tex`A square has area $x$, so its side is $s=\sqrt{x}$. Add area $h$. The new side is $t=\sqrt{x+h}$. We want the side increase per unit of added area. This is the square picture with its roles reversed.`;
      eqs = [
        ['Input → output', tex`\text{area }x\;\longmapsto\;\text{side }\sqrt{x}`],
        ['Actual side change', tex`\Delta s=t-s=\sqrt{x+h}-\sqrt{x}`],
      ];
    }
    if (stage === 1) {
      body = tex`Two strips contribute $s\,\Delta s$ each. The corner contributes $(\Delta s)^2$. Together they must equal the input area increase $h$. Because $t=s+\Delta s$, we can also factor this area as $(s+t)\Delta s$.`;
      eqs = [
        [
          'Exact area accounting',
          tex`h=\textcolor{#087e8b}{2s\,\Delta s}+\textcolor{#b34b70}{(\Delta s)^2}`,
        ],
        ['Factor the same pieces', tex`h=(s+t)\Delta s`],
      ];
    }
    if (stage >= 2) {
      body =
        stage === 2
          ? tex`Divide by $h$ and solve for the ratio we need. This exact equation avoids having to guess how $\Delta s$ compares with $h$.`
          : tex`As $h$ approaches zero, $t$ approaches $s$. The denominator therefore approaches $2s=2\sqrt{x}$. The same added area causes less side growth when the square starts larger.`;
      eqs = [
        [
          'Exact finite-change rate',
          tex`\begin{aligned}\frac{\Delta s}{h}&=\frac{1}{s+t}\\&=\frac{1}{\sqrt{x}+\sqrt{x+h}}\end{aligned}`,
        ],
      ];
      if (stage === 3)
        eqs.push([
          'Take the limit',
          tex`\frac{d}{dx}\sqrt{x}=\textcolor{#087e8b}{\frac{1}{2\sqrt{x}}}`,
        ]);
      note = tex`The input change $h$ has units of area; the output change $\Delta s$ has units of length. They are different quantities.`;
    }
  }
  if (id === 'reciprocal') {
    title = [
      'The area stays equal to one.',
      'Balance the added and removed strips.',
      'The minus sign comes from the falling height.',
      'Follow the exact denominator to its limit.',
    ][stage];
    if (stage === 0) {
      body = tex`Let the width be $x$ and the height $y=\frac1x$. Widen the rectangle to $x+h$. To preserve its area, the new height must be $y+\Delta y=\frac{1}{x+h}$. The height change $\Delta y$ is negative.`;
      eqs = [
        ['Fixed-area condition', tex`\begin{aligned}xy&=1\\(x+h)(y+\Delta y)&=1\end{aligned}`],
      ];
    }
    if (stage === 1) {
      body = tex`The lost top strip has width $x$ and positive height $-\Delta y$. The added right strip has width $h$ and the new height $y+\Delta y$. Their areas are exactly equal.`;
      eqs = [
        [
          'Exact strip balance',
          tex`\textcolor{#b34b70}{x(-\Delta y)}=\textcolor{#087e8b}{h(y+\Delta y)}`,
        ],
        [
          'Rearrange',
          tex`\begin{aligned}-x\Delta y&=hy+h\Delta y\\-(x+h)\Delta y&=hy\end{aligned}`,
        ],
      ];
    }
    if (stage >= 2) {
      body =
        stage === 2
          ? tex`Divide the rearranged balance by $h(x+h)$. Substitute $y=\frac1x$. Every step is exact for the two rectangles shown.`
          : tex`As $h$ approaches zero, $x+h$ approaches $x$. The derivative is negative because increasing the width requires decreasing the height.`;
      eqs = [
        [
          'Exact finite-change rate',
          tex`\begin{aligned}\frac{\Delta y}{h}&=-\frac{y}{x+h}\\&=-\frac{1}{x(x+h)}\end{aligned}`,
        ],
      ];
      if (stage === 3)
        eqs.push([
          'Take the limit',
          tex`\frac{d}{dx}\!\left(\frac1x\right)=\textcolor{#087e8b}{-\frac{1}{x^2}}`,
        ]);
      note = 'The equal-area strips explain the equation. The shrinking height explains its sign.';
    }
  }
  if (id === 'sine') {
    title = [
      'Sine is the height of a point.',
      'Use the chord for an exact finite change.',
      'Compare vertical change with angular change.',
      'Arc and chord agree to first order.',
    ][stage];
    if (stage === 0) {
      body = tex`On a unit circle, a point at angle $x$ has height $\sin x$. Increase the angle by $h$ radians. The arc length is exactly $h$, and the height change is $\Delta y=\sin(x+h)-\sin x$. The dashed pink segment follows the starting tangent; it is only an approximation to the motion.`;
      eqs = [['Input → output', tex`\text{angle }x\;\longmapsto\;\text{height }\sin x`]];
    }
    if (stage === 1) {
      body = tex`Bisect the angle between the two radii. The resulting right triangle gives half the chord as $\sin\!\left(\frac h2\right)$, so the whole chord has length $2\sin\!\left(\frac h2\right)$. The chord is perpendicular to the middle radius at angle $x+\frac h2$. Its vertical component is its length times $\cos\!\left(x+\frac h2\right)$.`;
      eqs = [
        ['Exact chord geometry', tex`\text{chord length}=2\sin\!\left(\frac h2\right)`],
        [
          'Exact vertical projection',
          tex`\Delta y=2\sin\!\left(\frac h2\right)\cos\!\left(x+\frac h2\right)`,
        ],
      ];
    }
    if (stage >= 2) {
      body =
        stage === 2
          ? tex`Divide the exact vertical displacement by the angle change $h$. The first factor measures how closely the chord length matches the arc length. The second gives the chord’s vertical direction.`
          : tex`For a shrinking positive angle $u$, $\frac{\sin u}{u}$ approaches $1$: unit-circle area comparisons give $\cos u\le\frac{\sin u}{u}\le1$ for $0<u<\frac\pi2$. Also $\cos\!\left(x+\frac h2\right)$ approaches $\cos x$. Their product therefore approaches $\cos x$.`;
      eqs = [
        [
          'Exact finite-change rate',
          tex`\frac{\Delta y}{h}=\frac{\sin(h/2)}{h/2}\,\cos\!\left(x+\frac h2\right)`,
        ],
      ];
      if (stage === 3)
        eqs.push([
          'Take the limit',
          tex`\frac{d}{dx}\sin x=1\cdot\cos x=\textcolor{#087e8b}{\cos x}`,
        ]);
      note = tex`Radians matter. If the input is in degrees, an additional factor $\frac\pi{180}$ appears. The tangent picture suggests the answer; the chord equation and limit justify it.`;
    }
  }
  let html = `<h3>${title}</h3><p>${inlineMath(body)}</p>${equations(eqs)}`;
  if (note) html += `<p class="important">${inlineMath(note)}</p>`;
  if (id === 'sine' && stage === 3)
    html += `<details><summary>${inlineMath(tex`See why $\frac{\sin u}{u}$ approaches $1$`)}</summary><p>${inlineMath(tex`For $0<u<\frac\pi2$, compare a triangle inside the unit-circle sector with the triangle formed by the tangent at A. In the sketch $u$ is fixed at $0.55$ radians so the areas are visible.`)}</p>${squeezeDiagram()}${equations(
      [
        ['Compare the three areas', tex`\frac12\sin u\le\frac12u\le\frac12\tan u`],
        ['Rearrange for positive u', tex`\cos u\le\frac{\sin u}{u}\le1`],
        ['Squeeze as u → 0', tex`\cos u\to1\quad\Longrightarrow\quad\frac{\sin u}{u}\to1`],
      ],
    )}<p>The same quotient is even in u, so this also gives the limit from negative u.</p></details>`;

  return html;
}

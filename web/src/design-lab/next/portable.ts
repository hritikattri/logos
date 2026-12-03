import type { LessonSpec } from './math';
// The portable runtime has no imports or external assets. Keep its dependencies inside the function.
function portableRuntime() {
  const spec = JSON.parse(document.getElementById('lesson-spec')!.textContent!),
    svg = document.getElementById('plot')!,
    x = document.getElementById('point') as HTMLInputElement,
    h = document.getElementById('separation') as HTMLInputElement;
  const draw = () => {
    const a = spec.a,
      px = x.valueAsNumber,
      ph = h.valueAsNumber,
      top = Math.max(6, a * 10),
      p = (u: number, v: number) => [
        44 + ((u + 2.5) / 5.5) * 552,
        316 - ((v + 1) / (top + 1)) * 272,
      ],
      line = (m: number, b: number, color: string, dash = '') => {
        const q = p(-2.5, -2.5 * m + b),
          r = p(3, 3 * m + b);
        return `<path d="M${q[0]} ${q[1]}L${r[0]} ${r[1]}" stroke="${color}" stroke-width="2.5" stroke-dasharray="${dash}" fill="none"/>`;
      };
    let curve = '';
    for (let i = 0; i <= 240; i++) {
      const u = -2.5 + (5.5 * i) / 240,
        q = p(u, a * u * u);
      curve += `${i ? 'L' : 'M'}${q[0]} ${q[1]}`;
    }
    const m = a * (2 * px + ph),
      t = 2 * a * px,
      one = p(px, a * px * px),
      two = p(px + ph, a * (px + ph) ** 2),
      zero = p(0, 0);
    svg.innerHTML = `<defs><clipPath id="clip"><rect x="44" y="44" width="552" height="272"/></clipPath></defs><path d="M44 ${zero[1]}H596M${zero[0]} 44V316" stroke="#becabc"/><g clip-path="url(#clip)"><path d="${curve}" stroke="var(--accent)" stroke-width="3" fill="none"/>${line(m, a * px * px - m * px, '#a65d19')}${line(t, -a * px * px, '#a63866', '7 5')}<circle cx="${one[0]}" cy="${one[1]}" r="6" fill="var(--accent)"/><circle cx="${two[0]}" cy="${two[1]}" r="6" fill="#a65d19"/></g><text x="44" y="344">−2.5</text><text x="585" y="344">3</text><text x="20" y="45">${top}</text>`;
    document.getElementById('x-value')!.textContent = px.toFixed(2);
    document.getElementById('h-value')!.textContent = ph.toFixed(2);
    document.getElementById('secant')!.textContent = m.toFixed(3);
    document.getElementById('tangent')!.textContent = t.toFixed(3);
    document.getElementById('error')!.textContent = (a * ph).toFixed(3);
  };
  x.addEventListener('input', draw);
  h.addEventListener('input', draw);
  document.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) =>
    button.addEventListener('click', () => {
      document
        .querySelectorAll('[data-step]')
        .forEach((b) => b.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');
      const step = Number(button.dataset.step);
      document.getElementById('narration')!.textContent = spec.steps[step];
      if (step === 2) h.value = '.08';
      draw();
    }),
  );
  draw();
}
export function lessonHtml(spec: LessonSpec) {
  const escape = (text: string) =>
      text.replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
      ),
    palette = { green: '#26776e', rose: '#a63866', blue: '#4169a4' };
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(spec.title)} · Logos</title><style>
  *{box-sizing:border-box}body{margin:0;background:#f6f4ed;color:#253e38;font:18px/1.7 system-ui,sans-serif;--accent:${palette[spec.accent]}}main{max-width:1040px;padding:40px 24px;margin:auto}header{border-bottom:1px solid #cfd7ca;padding-bottom:20px}h1{font:clamp(36px,6vw,60px)/1.1 Georgia,serif;max-width:820px}h2{font:28px Georgia,serif}button{font:inherit;cursor:pointer;padding:10px 18px;background:#fffdf6;border:1px solid #c3cec0;border-radius:8px;color:inherit}button[aria-pressed=true]{background:var(--accent);color:white}button:focus-visible,input:focus-visible{outline:3px solid #4169a4;outline-offset:4px}nav{display:flex;gap:12px;flex-wrap:wrap;margin:25px 0}section{background:#fffdf6;border:1px solid #d5dccf;border-radius:16px;padding:24px;margin:24px 0}svg{display:block;width:100%;height:auto}svg text{font:15px system-ui;fill:#435c50}.controls{display:grid;grid-template-columns:1fr 1fr;gap:24px}label{display:block}input{width:100%;accent-color:var(--accent)}output{float:right}.metrics{display:flex;gap:32px;flex-wrap:wrap}.metrics strong{display:block;font:32px Georgia,serif}math{font-size:26px}footer{font-size:14px}@media(max-width:500px){.controls{grid-template-columns:1fr}main{padding:24px 16px}}
  </style><main><header>logos / a portable lesson</header><h1>${escape(spec.title)}</h1><p>${escape(spec.intro)}</p><math display="block"><mrow><mi>f</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mn>${spec.a}</mn><msup><mi>x</mi><mn>2</mn></msup><mo>,</mo><mspace width="1em"/><msub><mi>m</mi><mtext>tangent</mtext></msub><mo>=</mo><mn>${2 * spec.a}</mn><mi>x</mi></mrow></math><nav aria-label="Explanation steps">${spec.steps.map((_, i) => `<button data-step="${i}" aria-pressed="${i === 0}">Step ${i + 1}</button>`).join('')}</nav><p id="narration">${escape(spec.steps[0])}</p><section><svg id="plot" viewBox="0 0 640 360" role="img" aria-label="Interactive parabola, secant and tangent"></svg><div class="controls"><label for="point">First point · x <output id="x-value"></output><input id="point" type="range" min="-1.5" max="1.5" step="0.01" value="1"></label><label for="separation">Point separation · h <output id="h-value"></output><input id="separation" type="range" min="0.03" max="1.2" step="0.01" value="0.9"></label></div></section><section class="metrics"><div>Secant slope<strong id="secant"></strong></div><div>Tangent slope<strong id="tangent"></strong></div><div>Difference = ah<strong id="error"></strong></div></section><footer>Exported from the Logos lesson studio. This file includes its interactive model and runs without a connection.</footer></main><script type="application/json" id="lesson-spec">${JSON.stringify(spec).replace(/</g, '\\u003c')}</script><script>(${portableRuntime.toString()})();</script></html>`;
}

// Pure SVG geometry, migrated from the verified standalone lesson.
// Only authored numeric model values enter this markup; user text never does.
import { model, fmt } from './model';
const COLORS = {
  old: '#dce5e1',
  teal: '#36a8ac',
  pink: '#d889a3',
  gold: '#dfb15c',
  ink: '#21343b',
  muted: '#687e82',
  blue: '#779bbe',
};
function line(x1, y1, x2, y2, color = COLORS.ink, width = 1.5, dash = '') {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}
function text(x, y, label, cls = '', anchor = 'middle') {
  return `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${label}</text>`;
}
function rect(x, y, w, h, fill) {
  return `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${fill}" stroke="${COLORS.ink}" stroke-opacity=".3" stroke-width="1"/>`;
}
function dim(x1, y1, x2, y2, label, color = COLORS.ink) {
  const dx = x2 - x1,
    dy = y2 - y1,
    len = Math.hypot(dx, dy) || 1,
    nx = (-dy / len) * 4,
    ny = (dx / len) * 4;
  return (
    line(x1, y1, x2, y2, color) +
    line(x1 - nx, y1 - ny, x1 + nx, y1 + ny, color) +
    line(x2 - nx, y2 - ny, x2 + nx, y2 + ny, color) +
    text((x1 + x2) / 2, (y1 + y2) / 2 + 19, label, 'math')
  );
}
function drawSquare(root, x, h) {
  const m = model(root ? 'root' : 'square', x, h),
    s = root ? m.s : x,
    k = root ? m.k : h,
    total = s + k,
    scale = 265 / total,
    ox = 130,
    by = 324,
    a = s * scale,
    b = k * scale;
  let out =
    rect(ox, by - a, a, a, COLORS.old) +
    rect(ox + a, by - a, b, a, COLORS.teal) +
    rect(ox, by - a - b, a, b, COLORS.teal) +
    rect(ox + a, by - a - b, b, b, COLORS.pink);
  out += dim(ox, by + 24, ox + a, by + 24, root ? 's = √x' : 'x');
  out += dim(ox + a, by + 24, ox + a + b, by + 24, root ? 'Δs' : 'h', COLORS.teal);
  out += text(ox + a / 2, by - a / 2, root ? 'area = x' : 'area = x²', 'math');
  if (b > 22) {
    out += text(ox + a + b / 2, by - a / 2, root ? 's·Δs' : 'xh', 'small');
    out += text(ox + a / 2, by - a - b / 2 + 4, root ? 's·Δs' : 'xh', 'small');
  }
  out += text(ox + a + b + 14, by - a - b / 2 + 4, root ? '(Δs)²' : 'h²', 'small', 'start');
  if (b < 22)
    out += line(ox + a + b / 2, by - a - b / 2, ox + a + b + 10, by - a - b / 2, COLORS.pink);
  out += text(
    300,
    378,
    root
      ? `Added area h = ${fmt(h)} · side increase Δs = ${fmt(m.k)}`
      : `Added area ΔA = ${fmt(m.delta)} · side increase h = ${fmt(h)}`,
    'small',
  );
  return out;
}
function drawCube(x, h, exploded) {
  const total = x + h,
    scale = 95 / total,
    origin = [245, 238],
    gap = exploded ? 0.35 * total : 0;
  const p = (a, b, c) => [
    origin[0] + scale * (a - b) * 1.1,
    origin[1] + scale * (0.49 * (a + b) - 1.55 * c),
  ];
  const polygon = (pts, fill, opacity = 1) =>
    `<polygon points="${pts.map((v) => v.join(',')).join(' ')}" fill="${fill}" fill-opacity="${opacity}" stroke="#21343b" stroke-opacity=".45" stroke-width="1"/>`;
  const boxes = [];
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) boxes.push({ i, j, k, n: i + j + k });
  boxes.sort((a, b) => a.i + a.j + 0.65 * a.k - (b.i + b.j + 0.65 * b.k));
  let out = '';
  for (const q of boxes) {
    const a = q.i ? x + gap : 0,
      b = q.j ? x + gap : 0,
      c = q.k ? x + gap : 0,
      dx = q.i ? h : x,
      dy = q.j ? h : x,
      dz = q.k ? h : x,
      fill = [COLORS.old, COLORS.teal, COLORS.gold, COLORS.pink][q.n];
    out += polygon(
      [p(a, b, c + dz), p(a + dx, b, c + dz), p(a + dx, b + dy, c + dz), p(a, b + dy, c + dz)],
      fill,
      0.96,
    );
    out += polygon(
      [p(a, b + dy, c), p(a + dx, b + dy, c), p(a + dx, b + dy, c + dz), p(a, b + dy, c + dz)],
      fill,
      0.82,
    );
    out += polygon(
      [p(a + dx, b, c), p(a + dx, b + dy, c), p(a + dx, b + dy, c + dz), p(a + dx, b, c + dz)],
      fill,
      0.68,
    );
  }
  const categories = [
    ['teal', '3 × x²h', 3 * x * x * h],
    ['gold', '3 × xh²', 3 * x * h * h],
    ['pink', 'h³', h * h * h],
  ];
  categories.forEach((v, i) => {
    out +=
      `<rect x="438" y="${139 + i * 53}" width="9" height="9" fill="${COLORS[v[0]]}"/>` +
      text(455, 148 + i * 53, v[1], 'math', 'start') +
      text(455, 168 + i * 53, fmt(v[2]), 'small', 'start');
  });
  out += text(245, 385, `Every side: x = ${fmt(x)} → x + h = ${fmt(x + h)}`, 'small');
  if (exploded) out += text(300, 19, 'Pieces separated; gaps are not part of the volume.', 'small');
  return out;
}
function drawReciprocal(x, h) {
  const m = model('reciprocal', x, h),
    scale = Math.min(360 / (x + h), 230 / m.y),
    ox = 115,
    by = 320,
    w = x * scale,
    extra = h * scale,
    old = m.y * scale,
    now = m.z * scale,
    drop = old - now;
  let out =
    rect(ox, by - now, w, now, COLORS.old) +
    rect(ox, by - old, w, drop, COLORS.pink) +
    rect(ox + w, by - now, extra, now, COLORS.teal);
  out += `<rect x="${ox}" y="${by - old}" width="${w}" height="${old}" fill="none" stroke="${COLORS.pink}" stroke-width="2" stroke-dasharray="5 4"/>`;
  out += `<rect x="${ox}" y="${by - now}" width="${w + extra}" height="${now}" fill="none" stroke="${COLORS.teal}" stroke-width="2"/>`;
  out +=
    dim(ox, by + 24, ox + w, by + 24, 'x') +
    dim(ox + w, by + 24, ox + w + extra, by + 24, 'h', COLORS.teal);
  out += text(ox - 13, by - old / 2, 'y = 1/x', 'small', 'end');
  out += text(ox + w + extra + 12, by - now / 2, 'y + Δy', 'small', 'start');
  out += text(300, 53, `Area removed = area added = ${fmt(h * m.z)}`, 'small');
  out += text(300, 379, `Δy = ${fmt(m.delta)} · the height decreases`, 'small');
  return out;
}
function drawSine(x, h, stage) {
  const ox = 277,
    oy = 205,
    r = 145,
    point = (t) => [ox + r * Math.cos(t), oy - r * Math.sin(t)],
    P = point(x),
    Q = point(x + h),
    M = point(x + h / 2),
    m = model('sine', x, h);
  let out = line(65, oy, 509, oy, '#b9c9c5') + line(ox, 35, ox, 369, '#b9c9c5');
  out += `<circle cx="${ox}" cy="${oy}" r="${r}" fill="none" stroke="#c1cfca" stroke-width="1.5"/>`;
  out +=
    line(ox, oy, ...P, COLORS.ink) +
    line(ox, oy, ...Q, '#a3b8b0') +
    line(ox, oy, ...M, '#bdc9c4', 1, '4 4');
  const arc = [];
  for (let i = 0; i <= 45; i++) arc.push(point(x + (h * i) / 45));
  out += `<polyline points="${arc.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${COLORS.gold}" stroke-width="7" stroke-linecap="round"/>`;
  out += line(...P, ...Q, COLORS.teal, 3);
  out +=
    line(P[0], P[1], Q[0], P[1], COLORS.blue, 1, '4 3') +
    line(Q[0], P[1], Q[0], Q[1], COLORS.blue, 4);
  const T = [P[0] - r * h * Math.sin(x), P[1] - r * h * Math.cos(x)];
  out += line(...P, ...T, COLORS.pink, 2, '5 4');
  out += `<circle cx="${P[0]}" cy="${P[1]}" r="4" fill="${COLORS.ink}"/><circle cx="${Q[0]}" cy="${Q[1]}" r="4" fill="${COLORS.teal}"/>`;
  out +=
    text(P[0] + 14, P[1] + 17, 'P', 'math') +
    text(Q[0] + 14, Q[1] - 12, 'Q', 'math') +
    text(ox + 13, oy + 20, 'O', 'math');
  const label = point(x + h / 2);
  out += text(
    label[0] + 25 * Math.cos(x + h / 2),
    label[1] - 25 * Math.sin(x + h / 2),
    'arc h',
    'small',
  );
  if (stage >= 1 && h > 0.08) {
    const C = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
    out += `<circle cx="${C[0]}" cy="${C[1]}" r="3" fill="${COLORS.ink}"/>`;
    out += text(C[0] - 12, C[1] - 10, 'C', 'small');
    const a = x + h / 4;
    out += text(ox + 52 * Math.cos(a), oy - 52 * Math.sin(a), 'h/2', 'small');
  }
  out += text(
    300,
    379,
    `Δy = ${fmt(m.delta)} · arc h = ${fmt(h)} · chord = ${fmt(m.chord)}`,
    'small',
  );
  out += text(83, 58, `x = ${fmt(x, 3)} rad`, 'small', 'start');
  return out;
}
export function squeezeDiagram() {
  const u = 0.55,
    r = 135,
    ox = 75,
    oy = 145,
    A = [ox + r, oy],
    B = [ox + r * Math.cos(u), oy - r * Math.sin(u)],
    T = [ox + r, oy - r * Math.tan(u)];
  return `<svg viewBox="0 0 360 180" role="img" aria-label="Unit-circle sector between an inner triangle and an outer tangent triangle, showing sin u less than u less than tan u" style="aspect-ratio:2"><polygon points="${ox},${oy} ${A.join(',')} ${T.join(',')}" fill="#f1dfbc"/><path d="M ${ox} ${oy} L ${A.join(' ')} A ${r} ${r} 0 0 0 ${B.join(' ')} Z" fill="#c1e2db"/><polygon points="${ox},${oy} ${A.join(',')} ${B.join(',')}" fill="#79bbc0"/>${line(ox, oy, ...A)}${line(ox, oy, ...T)}${line(...A, ...T, COLORS.pink, 2)}${line(...A, ...B)}${text(ox - 12, oy + 3, 'O', 'math')}${text(A[0] + 8, A[1] + 18, 'A', 'math')}${text(B[0] - 14, B[1] - 7, 'B', 'math')}${text(T[0] + 14, T[1], 'T', 'math')}${text(ox + 47, oy - 8, 'u', 'math')}${text(289, 73, 'inner triangle', 'small')}${text(289, 96, 'circle sector', 'small')}${text(289, 119, 'outer triangle', 'small')}</svg>`;
}

export function diagram(id, x, h, stage = 0, exploded = false) {
  if (id === 'square' || id === 'root') return drawSquare(id === 'root', x, h);
  if (id === 'cube') return drawCube(x, h, exploded);
  if (id === 'reciprocal') return drawReciprocal(x, h);
  return drawSine(x, h, stage);
}

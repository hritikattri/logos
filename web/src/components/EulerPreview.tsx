export function EulerPreview() {
  const curve = Array.from({ length: 81 }, (_, i) => {
    const t = (2 * i) / 80;
    return `${85 + t * 150},${278 - 29 * Math.exp(t)}`;
  }).join(' ');
  const x = 235,
    y = 278 - 29 * Math.E;
  return (
    <svg className="lesson-preview" viewBox="0 0 480 340" aria-hidden="true">
      <defs>
        <pattern id="euler-dots" width="19" height="19" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".8" fill="#243c36" opacity=".13" />
        </pattern>
      </defs>
      <rect width="480" height="340" fill="url(#euler-dots)" />
      <path d="M85 48V278H405" stroke="#a5b695" fill="none" />
      <polyline points={curve} stroke="#168183" strokeWidth="3" fill="none" />
      <path
        d={`M${x - 70} ${y + (70 * 29 * Math.E) / 150} L${x + 70} ${y - (70 * 29 * Math.E) / 150}`}
        stroke="#af496b"
        strokeWidth="2"
        strokeDasharray="6 5"
      />
      <path d={`M${x} ${y}V278`} stroke="#7f9e6a" fill="none" strokeDasharray="3 5" />
      <circle cx={x} cy={y} r="5" fill="#168183" />
      <g fontFamily="Georgia,serif" fontStyle="italic" fill="#42643b">
        <text x="119" y="81" fontSize="38">
          eᵗ
        </text>
        <text x="274" y="218" fontSize="15">
          rate = amount
        </text>
        <text x="239" y="311" textAnchor="middle" fontSize="17">
          The clock with no extra factor.
        </text>
      </g>
    </svg>
  );
}

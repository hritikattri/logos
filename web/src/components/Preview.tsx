export function Preview({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 480 340"
      className={compact ? 'lesson-preview compact' : 'lesson-preview'}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={compact ? 'dots-small' : 'dots'}
          width="19"
          height="19"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".8" fill="#243c36" opacity=".13" />
        </pattern>
      </defs>
      <rect width="480" height="340" fill={`url(#${compact ? 'dots-small' : 'dots'})`} />
      <g transform="translate(123 52)">
        <rect y="43" width="181" height="181" fill="#d8e5db" />
        <rect x="181" y="43" width="43" height="181" fill="#49a7a1" />
        <rect width="181" height="43" fill="#49a7a1" />
        <rect x="181" width="43" height="43" fill="#d697a5" />
        <path d="M0 0H224V224H0ZM181 0V224M0 43H224" stroke="#24433c" fill="none" opacity=".5" />
        <text x="90" y="147" textAnchor="middle" className="preview-variable">
          x²
        </text>
        <text x="203" y="143" textAnchor="middle" className="preview-small">
          xh
        </text>
        <text x="90" y="28" textAnchor="middle" className="preview-small">
          xh
        </text>
        <text x="203" y="28" textAnchor="middle" className="preview-small">
          h²
        </text>
        <path d="M0 242H181m-181-4v8m181-8v8m10-4h33m0-4v8" stroke="#44665c" />
        <text x="90" y="266" textAnchor="middle" className="preview-small">
          x
        </text>
        <text x="206" y="266" textAnchor="middle" className="preview-small">
          h
        </text>
      </g>
      <path
        d="M372 110q35 39 11 77"
        stroke="#9d7364"
        strokeWidth="1.3"
        fill="none"
        strokeDasharray="3 4"
      />
      <path d="m378 179 5 8 8-4" stroke="#9d7364" fill="none" />
      <text x="377" y="94" className="preview-hand">
        a little more
      </text>
    </svg>
  );
}

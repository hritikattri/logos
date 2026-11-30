export function CombiningPreview() {
  return (
    <svg className="lesson-preview" viewBox="0 0 480 340" aria-hidden="true">
      <defs>
        <pattern id="combining-dots" width="19" height="19" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".8" fill="#243c36" opacity=".13" />
        </pattern>
      </defs>
      <rect width="480" height="340" fill="url(#combining-dots)" />
      <g stroke="#b7c5a9" fill="none">
        <path d="M83 95h314M83 170h314M83 245h314" />
        <path d="M161 110c0 20 57 20 57 44M218 185c0 20 94 20 94 44" strokeDasharray="3 5" />
      </g>
      <g fill="#34543c" fontFamily="Georgia,serif" fontStyle="italic" fontSize="20">
        <text x="44" y="100">
          x
        </text>
        <text x="44" y="175">
          u
        </text>
        <text x="44" y="250">
          y
        </text>
      </g>
      <g strokeWidth="5" strokeLinecap="round">
        <path d="M161 95h31" stroke="#34543c" />
        <path d="M218 170h62" stroke="#17878a" />
        <path d="M312 245h-49" stroke="#946510" />
      </g>
      <g fill="#34543c">
        <circle cx="161" cy="95" r="5" />
        <circle cx="218" cy="170" r="5" />
        <circle cx="312" cy="245" r="5" />
      </g>
      <g fill="#61724e" fontFamily="Georgia,serif" fontSize="14" fontStyle="italic">
        <text x="290" y="135">
          square the input
        </text>
        <text x="121" y="213">
          then take its sine
        </text>
      </g>
      <text
        x="248"
        y="299"
        textAnchor="middle"
        fill="#42603b"
        fontFamily="Georgia,serif"
        fontSize="19"
      >
        One change. Two transformations.
      </text>
    </svg>
  );
}

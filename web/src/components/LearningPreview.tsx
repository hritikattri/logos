export function LearningPreview({
  kind,
}: {
  kind: 'surface' | 'microscope' | 'pendulum' | 'harmonics' | 'cross';
}) {
  return (
    <svg className="lesson-preview learning-preview" viewBox="0 0 520 255" aria-hidden="true">
      <defs>
        <pattern
          id={`learning-preview-${kind}`}
          width="30"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <path d="M30 0H0V30" fill="none" stroke="#dce3d4" />
        </pattern>
      </defs>
      <rect width="520" height="255" fill="#edf1e7" />
      <rect width="520" height="255" fill={`url(#learning-preview-${kind})`} />
      {kind === 'surface' ? (
        <g>
          <path
            d="M100 145Q160 40 250 128T420 138L365 195Q280 230 215 146T100 145Z"
            fill="#acc7c3"
            fillOpacity=".7"
            stroke="#648f8d"
          />
          <path d="M240 52L330 81V216L240 185Z" fill="#d9bc94" fillOpacity=".55" stroke="#a66d33" />
          <path d="M180 156Q260 81 365 177" stroke="#a66d33" strokeWidth="3" fill="none" />
          <circle cx="283" cy="131" r="6" fill="#a63866" />
        </g>
      ) : kind === 'pendulum' ? (
        <g>
          <path d="M180 38H340M260 38V220" stroke="#9faf9b" strokeDasharray="5 5" />
          <path d="M260 38L345 173" stroke="#2c4d40" strokeWidth="3" />
          <circle cx="345" cy="173" r="19" fill="#26776e" />
          <path
            d="M260 200A165 165 0 0 0 356 171"
            fill="none"
            stroke="#a63866"
            strokeDasharray="5 5"
          />
        </g>
      ) : kind === 'harmonics' ? (
        <g>
          <path
            d="M35 135C65 35 78 185 110 110S150 185 180 110S215 185 245 135S278 35 310 110"
            stroke="#26776e"
            strokeWidth="3"
            fill="none"
          />
          <circle cx="365" cy="110" r="45" stroke="#9bb7a5" fill="none" />
          <path d="M365 110L397 78L420 94" stroke="#a65d19" strokeWidth="3" fill="none" />
          <path d="M350 218V165M385 218V190M420 218V201" stroke="#a63866" strokeWidth="14" />
        </g>
      ) : kind === 'cross' ? (
        <g transform="translate(235 163)">
          <path d="M-120 20L150 -30M0 55V-125M-95 -60L110 60" fill="none" stroke="#a7baaa" />
          <path d="M0 0L105 31L157 -25L52 -56Z" fill="#81b7a9" fillOpacity=".4" />
          <path d="M0 0L105 31M0 0L52 -56" stroke="#a65d19" strokeWidth="5" />
          <path d="M0 0L-25 -113" stroke="#a63866" strokeWidth="5" />
        </g>
      ) : (
        <g>
          <path d="M55 190H455M260 30V220" stroke="#aabda9" />
          <path d="M65 185Q230 10 455 165" stroke="#26776e" strokeWidth="3" fill="none" />
          <path d="M165 173L395 70" stroke="#a63866" strokeWidth="2" strokeDasharray="6 5" />
          <circle cx="275" cy="123" r="29" stroke="#a65d19" fill="#e8d6b0" fillOpacity=".3" />
          <path d="M300 109L383 47" stroke="#a65d19" />
          <circle cx="410" cy="35" r="27" stroke="#a65d19" fill="#fffdf6" />
          <path d="M390 43L430 27" stroke="#26776e" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}

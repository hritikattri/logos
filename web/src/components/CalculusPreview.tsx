export function CalculusPreview({ kind }: { kind: string }) {
  const base = (
    <>
      <path d="M94 55V260H397" fill="none" stroke="#a4b895" />
      <path d="M95 211Q210 230 370 76" fill="none" stroke="#21878a" strokeWidth="3" />
    </>
  );
  let art;
  if (kind === 'implicit-differentiation')
    art = (
      <>
        <circle cx="240" cy="163" r="85" fill="none" stroke="#21878a" strokeWidth="2" />
        <path d="M240 163L300 103M255 58L345 148" stroke="#9b6b14" strokeWidth="2" />
        <circle cx="300" cy="103" r="5" fill="#aa4568" />
      </>
    );
  else if (kind === 'limits' || kind === 'epsilon-delta')
    art = (
      <>
        {base}
        <rect x="220" y="55" width="55" height="205" fill="#21878a" opacity=".12" />
        <rect x="94" y="139" width="303" height="40" fill="#b9923c" opacity=".2" />
        <circle cx="245" cy="160" r="7" fill="#edf0e1" stroke="#21878a" strokeWidth="2" />
        {kind === 'limits' && <circle cx="245" cy="90" r="5" fill="#aa4568" />}
      </>
    );
  else if (kind === 'integration' || kind === 'area-and-slope')
    art = (
      <>
        {Array.from({ length: 7 }, (_, i) => (
          <rect
            key={i}
            x={105 + i * 38}
            y={224 - 11 * i - 2 * i * i}
            width="37"
            height={36 + 11 * i + 2 * i * i}
            fill={i % 2 ? '#d1dfc1' : '#adcabc'}
            stroke="#79a58a"
            strokeWidth=".8"
          />
        ))}
        {base}
        {kind === 'area-and-slope' && (
          <path d="M105 169H371V260H105Z" fill="#d7b769" fillOpacity=".2" stroke="#a77a24" />
        )}
      </>
    );
  else if (kind === 'higher-order-derivatives')
    art = (
      <>
        <path d="M90 100H395M90 180H395M90 260H395" stroke="#afc39c" />
        <path d="M95 107C160 19 257 191 390 70" fill="none" stroke="#21878a" strokeWidth="3" />
        <path d="M95 159Q245 252 390 142" fill="none" stroke="#9b6b14" strokeWidth="3" />
        <path d="M95 288 390 223" fill="none" stroke="#aa4568" strokeWidth="3" />
        <path d="M243 50V292" stroke="#8cae76" strokeDasharray="4 5" />
      </>
    );
  else if (kind === 'derivatives-and-transforms')
    art = (
      <>
        <path d="M90 100H390M90 240H390" stroke="#9db38e" />
        {[-2, -1, 0, 1, 2].map((u, i) => (
          <g key={u}>
            <path
              d={`M${240 + 20 * u} 100Q${240 + 20 * u} 165 ${240 - 55 * u} 240`}
              fill="none"
              stroke={i % 2 ? '#a77a24' : '#21878a'}
              opacity=".65"
            />
            <circle cx={240 + 20 * u} cy="100" r="5" fill="#21878a" />
            <circle cx={240 - 55 * u} cy="240" r="5" fill="#a77a24" />
          </g>
        ))}
      </>
    );
  else if (kind === 'taylor-series-geometric-view')
    art = (
      <>
        {base}
        <rect x="135" y="205" width="190" height="55" fill="#adcabc" opacity=".55" />
        <path d="M135 205H325V122Z" fill="#d7b769" opacity=".55" />
      </>
    );
  else if (kind === 'l-hopitals-rule')
    art = (
      <>
        <path d="M90 244H395M241 57V277" stroke="#afc39c" />
        <path d="m105 284 278-198m-128 182 112-209" stroke="#21878a" strokeWidth="3" />
        <path d="m130 278 211-168" stroke="#a77a24" strokeWidth="3" />
        <circle cx="241" cy="244" r="6" fill="#edf0e1" stroke="#aa4568" strokeWidth="2" />
      </>
    );
  else
    art = (
      <>
        {base}
        <path
          d="M104 239Q212 222 362 74M104 209Q251 191 362 127"
          fill="none"
          stroke="#b18a35"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <path d="M225 58V270" stroke="#9db38e" strokeDasharray="4 5" />
      </>
    );
  return (
    <svg className="lesson-preview" viewBox="0 0 480 340" aria-hidden="true">
      {art}
    </svg>
  );
}

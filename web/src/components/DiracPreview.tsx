export function DiracPreview() {
  const curve = (sign: number) =>
    Array.from({ length: 121 }, (_, i) => {
      const p = -3 + i / 20;
      return `${i ? 'L' : 'M'}${310 + 65 * p},${180 - sign * 44 * Math.hypot(1, p)}`;
    }).join(' ');
  return (
    <svg className="lesson-preview" viewBox="0 0 620 360" fill="none" aria-hidden="true">
      <path d="M75 180H550M310 25V330" stroke="#b9cbb0" />
      {[-2, -1, 1, 2].map((i) => (
        <path key={i} d={`M${310 + 65 * i} 35V325M85 ${180 + 44 * i}H535`} stroke="#dce6d4" />
      ))}
      <path d={curve(1)} stroke="#2b8580" strokeWidth="3" />
      <path d={curve(-1)} stroke="#b2637d" strokeWidth="3" />
      <path d="M389 180V111" stroke="#ab864b" strokeDasharray="4 5" />
      <circle cx="389" cy="111" r="6" fill="#ab864b" />
      <circle cx="389" cy="249" r="6" stroke="#b2637d" strokeWidth="2" />
      <text x="95" y="43" fill="#507144" fontSize="11" letterSpacing="2">
        A NEW KIND OF POSSIBILITY
      </text>
      <text x="410" y="83" fill="#2b7770" fontSize="16" fontFamily="Georgia,serif">
        +E
      </text>
      <text x="410" y="285" fill="#a55873" fontSize="16" fontFamily="Georgia,serif">
        −E
      </text>
      <text x="530" y="200" fill="#5d7751" fontSize="12">
        p
      </text>
      <path
        d="M160 122h-14v112h14m300-112h14v112h-14"
        stroke="#aebf9f"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />
    </svg>
  );
}

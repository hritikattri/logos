export function Mark({ small = false }: { small?: boolean }) {
  return (
    <svg
      className={small ? 'logos-mark small' : 'logos-mark'}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
    >
      <path d="M7 35 22 8l15 27H7Z" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M14.5 21.5h15M22 8v27M7 35l22.5-13.5M37 35 14.5 21.5"
        stroke="currentColor"
        strokeWidth="1"
        opacity=".6"
      />
      <circle cx="22" cy="26" r="3" fill="currentColor" />
    </svg>
  );
}

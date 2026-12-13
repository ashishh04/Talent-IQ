/** Talent-IQ mark: a "T" whose stem lands on a verified dot. */
export default function Logo({ size = 28, dark }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill={dark ? '#4F46E5' : '#4F46E5'} />
      <path d="M9 10.5h14M16 10.5v12" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="23.2" cy="22" r="2.7" fill="#A5B4FC" />
    </svg>
  )
}

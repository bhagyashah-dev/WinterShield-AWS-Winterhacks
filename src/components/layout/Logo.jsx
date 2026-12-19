export function LogoMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" fill="#1E3A5F" />
      <path d="M16 5l9 3.5v7c0 5.6-3.8 9.9-9 11.5-5.2-1.6-9-5.9-9-11.5v-7z" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M11 13.5h10M11 17h10M12.5 20.5h7" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

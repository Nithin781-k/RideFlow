export function BikeIllustration({ className = '', size = 56 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="56" height="48" rx="14" fill="#EFF6FF" />
      <path d="M12 46H52" stroke="#BFDBFE" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="20" cy="41" r="7" stroke="#2563EB" strokeWidth="3" fill="#FFFFFF" />
      <circle cx="20" cy="41" r="2.2" fill="#2563EB" />
      <circle cx="44" cy="41" r="7" stroke="#2563EB" strokeWidth="3" fill="#FFFFFF" />
      <circle cx="44" cy="41" r="2.2" fill="#2563EB" />
      <path
        d="M20 41L27 29H36L44 41M30 29L33 22H39"
        stroke="#1D4ED8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M23 28H31" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function CabIllustration({ className = '', size = 56 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="56" height="48" rx="14" fill="#FFF7ED" />
      <path d="M10 46H54" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M14 37C14 33.8 16.5 31.5 19.6 31.5H44.4C47.5 31.5 50 33.8 50 37V41.5C50 42.6 49.1 43.5 48 43.5H16C14.9 43.5 14 42.6 14 41.5V37Z"
        fill="#F59E0B"
      />
      <path
        d="M20 31.5L23.5 22.8C24.1 21.4 25.4 20.5 26.9 20.5H37.1C38.6 20.5 39.9 21.4 40.5 22.8L44 31.5H20Z"
        fill="#FBBF24"
      />
      <rect x="24" y="23.5" width="16" height="6" rx="2" fill="#FFFBEB" />
      <rect x="29" y="16.5" width="6" height="3.2" rx="1" fill="#D97706" />
      <circle cx="21" cy="43" r="4.5" fill="#172033" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="43" cy="43" r="4.5" fill="#172033" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}

export function BusIllustration({ className = '', size = 56 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="56" height="48" rx="14" fill="#F0FDF4" />
      <path d="M10 47H54" stroke="#BBF7D0" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="13" y="18" width="38" height="23" rx="5" fill="#16A34A" />
      <rect x="16.5" y="21.5" width="9" height="7" rx="1.5" fill="#DCFCE7" />
      <rect x="27.5" y="21.5" width="9" height="7" rx="1.5" fill="#DCFCE7" />
      <rect x="38.5" y="21.5" width="9" height="7" rx="1.5" fill="#DCFCE7" />
      <path d="M16 34.5H48" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" />
      <circle cx="22" cy="43" r="4.5" fill="#172033" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="42" cy="43" r="4.5" fill="#172033" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}

import { useId } from 'react';

/**
 * Original vector brand mark uniting Bike (blue), Cab (orange), and Bus (green)
 * along a single continuous road-flow ribbon.
 */
export function RideFlowLogo({
  variant = 'compact',
  size = 'md',
  showSubtitle = false,
  className = '',
}) {
  const uid = useId();
  const dimensions = {
    sm: 32,
    md: 38,
    lg: 46,
  };
  const iconPx = dimensions[size] || dimensions.md;

  return (
    <span className={`rf-logo rf-logo--${size} ${className}`.trim()}>
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="rf-logo-mark"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-road`} x1="12" y1="46" x2="52" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="52%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
        </defs>

        <rect x="2" y="2" width="60" height="60" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="6" y="6" width="52" height="52" rx="13" fill="#EFF6FF" />

        {/* Unified flowing road ribbon */}
        <path
          d="M11 46C18 46 21 36 29.5 36C38 36 40 22 49 22H53"
          stroke="#172033"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M11 46C18 46 21 36 29.5 36C38 36 40 22 49 22H53"
          stroke={`url(#${uid}-road)`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Bike crest — origin wave (Blue) */}
        <circle cx="15" cy="43.5" r="4.2" fill="#2563EB" />
        <circle cx="15" cy="43.5" r="1.7" fill="#FFFFFF" />
        <path
          d="M15 39.2L18.8 34H23.2"
          stroke="#2563EB"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Cab roof cabin — mid-route curve (Orange) */}
        <path
          d="M23.8 34.2C24.8 29.4 28 27 32.2 27C35.8 27 38.2 29.3 39.2 33L23.8 34.2Z"
          fill="#F59E0B"
        />
        <path
          d="M28 31.3H34.8"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
        />

        {/* Bus coach — highway crest (Green) */}
        <rect x="38" y="13" width="15" height="10.5" rx="3" fill="#16A34A" />
        <rect x="40.3" y="15.4" width="4.4" height="3.6" rx="0.9" fill="#F0FDF4" />
        <rect x="46.3" y="15.4" width="4.4" height="3.6" rx="0.9" fill="#F0FDF4" />

        {/* Destination route node */}
        <circle cx="51.5" cy="14" r="3.4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>

      {variant !== 'mark' && (
        <span className="rf-logo-text-group">
          <span className="rf-wordmark">
            Ride<span className="rf-wordmark-accent">Flow</span>
          </span>
          {(showSubtitle || variant === 'full') && (
            <span className="rf-wordmark-sub">Bike &middot; Cab &middot; Bus</span>
          )}
        </span>
      )}
    </span>
  );
}

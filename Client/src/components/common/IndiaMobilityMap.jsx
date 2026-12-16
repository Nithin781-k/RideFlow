import { useId } from 'react';

/**
 * Lightweight, static SVG illustration inspired by an Indian transport map.
 * Displays illustrative sample corridors (e.g., Nellore -> Chennai) across Bike, Cab, and Bus modes.
 * Decorative preview only — not a live map tile or navigation feed.
 */
export function IndiaMobilityMap({ compact = false }) {
  const uid = useId();

  return (
    <div className={`rf-map-card ${compact ? 'rf-map-card--compact' : ''}`}>
      <div className="rf-map-header">
        <span className="rf-map-tag">India Mobility Network</span>
        <span className="rf-map-note">Illustrative sample route preview</span>
      </div>

      <div className="rf-map-canvas">
        <svg
          viewBox="0 0 420 440"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="rf-map-svg"
          role="img"
          aria-label="Stylized map of India showing sample Bike, Cab, and Bus route from Nellore to Chennai"
        >
          <defs>
            <linearGradient id={`${uid}-corridor`} x1="168" y1="268" x2="210" y2="342" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
            <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#CBD5E1" opacity="0.55" />
            </pattern>
          </defs>

          {/* Light grid backdrop */}
          <rect width="420" height="440" fill="#F8FBFF" />
          <rect width="420" height="440" fill={`url(#${uid}-grid)`} />

          {/* Stylized silhouette of India */}
          <path
            d="M150 20L184 18L204 38L186 58L202 82L236 112L264 124L276 114L292 124L322 114L358 100L378 122L358 152L350 182L332 190L328 166L302 166L294 196L282 214L266 244L236 276L216 302L204 334L202 368L184 402L164 426L148 402L134 366L122 320L110 278L108 242L94 226L72 224L56 206L74 192L54 182L78 166L96 138L84 114L110 92L126 60L122 38L150 20Z"
            fill="#EFF6FF"
            stroke="#93C5FD"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Subtle national multimodal corridor threads */}
          <path
            d="M148 118C128 164 114 208 114 252C114 292 140 318 166 340"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M148 118C194 152 246 176 286 204"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M186 272C212 246 250 226 286 204"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Reference hub nodes */}
          <g>
            <circle cx="148" cy="118" r="4.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
            <text x="157" y="122" fill="#475569" fontSize="11" fontWeight="600" fontFamily="sans-serif">
              Delhi
            </text>
          </g>
          <g>
            <circle cx="114" cy="252" r="4.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
            <text x="58" y="256" fill="#475569" fontSize="11" fontWeight="600" fontFamily="sans-serif">
              Mumbai
            </text>
          </g>
          <g>
            <circle cx="286" cy="204" r="4.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
            <text x="295" y="208" fill="#475569" fontSize="11" fontWeight="600" fontFamily="sans-serif">
              Kolkata
            </text>
          </g>
          <g>
            <circle cx="164" cy="338" r="4.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
            <text x="86" y="343" fill="#475569" fontSize="11" fontWeight="600" fontFamily="sans-serif">
              Bengaluru
            </text>
          </g>

          {/* Active Sample Corridor: Nellore -> Chennai */}
          <path
            d="M210 294C238 308 234 334 203 346"
            stroke={`url(#${uid}-corridor)`}
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Route Mode Badges along corridor */}
          <g transform="translate(226, 286)">
            <rect x="0" y="0" width="44" height="19" rx="9.5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.2" />
            <text x="22" y="13" textAnchor="middle" fill="#1D4ED8" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
              BIKE
            </text>
          </g>
          <g transform="translate(240, 314)">
            <rect x="0" y="0" width="42" height="19" rx="9.5" fill="#FFF7ED" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="21" y="13" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
              CAB
            </text>
          </g>
          <g transform="translate(226, 344)">
            <rect x="0" y="0" width="42" height="19" rx="9.5" fill="#F0FDF4" stroke="#16A34A" strokeWidth="1.2" />
            <text x="21" y="13" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
              BUS
            </text>
          </g>

          {/* Source Pin: Nellore */}
          <circle cx="210" cy="294" r="9" fill="#2563EB" fillOpacity="0.18" />
          <circle cx="210" cy="294" r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="132" y="274" width="66" height="22" rx="6" fill="#FFFFFF" stroke="#BFDBFE" />
          <text x="165" y="289" textAnchor="middle" fill="#172033" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            Nellore
          </text>

          {/* Destination Pin: Chennai */}
          <circle cx="203" cy="346" r="9" fill="#16A34A" fillOpacity="0.18" />
          <circle cx="203" cy="346" r="5.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="198" y="366" width="70" height="22" rx="6" fill="#FFFFFF" stroke="#BBF7D0" />
          <text x="233" y="381" textAnchor="middle" fill="#172033" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            Chennai
          </text>

          {/* Bottom-left info pill inside map */}
          <g transform="translate(18, 378)">
            <rect x="0" y="0" width="150" height="44" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
            <text x="12" y="18" fill="#64748B" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">
              SAMPLE CORRIDOR
            </text>
            <text x="12" y="34" fill="#172033" fontSize="12" fontWeight="700" fontFamily="sans-serif">
              Nellore &#8594; Chennai
            </text>
          </g>
        </svg>
      </div>

      <div className="rf-map-legend">
        <div className="rf-map-legend-items">
          <span className="rf-legend-item">
            <span className="rf-dot rf-dot--blue" /> Bike
          </span>
          <span className="rf-legend-item">
            <span className="rf-dot rf-dot--orange" /> Cab
          </span>
          <span className="rf-legend-item">
            <span className="rf-dot rf-dot--green" /> Bus
          </span>
        </div>
        <span>One account for city &amp; intercity travel</span>
      </div>
    </div>
  );
}

export default function MediSlotLogo({ size = 38, showTagline = false }) {
  return (
    <span className="medislot-logo">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="msGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f4c81" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#msGrad)" />
        <rect
          x="3.5"
          y="3.5"
          width="41"
          height="41"
          rx="11.5"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.5"
        />
        <path
          d="M21 12H27V21H36V27H27V36H21V27H12V21H21V12Z"
          fill="white"
          fillOpacity="0.96"
        />
        <path
          d="M9 24H15L18.5 18.5L22.5 29.5L26 21.5L29 24H39"
          stroke="#0f4c81"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="medislot-wordmark">
        <span className="brand-title">
          Medi<span>Slot</span>
        </span>
        {showTagline && <span className="brand-sub">Multi-Speciality Clinic</span>}
      </span>
    </span>
  );
}

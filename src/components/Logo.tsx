interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-shield" x1="8" y1="4" x2="40" y2="45">
          <stop stopColor="#818cf8" />
          <stop offset="0.55" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#c4b5fd" />
        </linearGradient>
        <linearGradient id="logo-bubble-a" x1="11" y1="13" x2="29" y2="27">
          <stop stopColor="#a5b4fc" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
        <linearGradient id="logo-bubble-b" x1="20" y1="21" x2="38" y2="36">
          <stop stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <path
        d="M24 3.5 L40.5 9.2 V22.5 C40.5 33 33.4 40.8 24 45 C14.6 40.8 7.5 33 7.5 22.5 V9.2 Z"
        fill="url(#logo-shield)"
        fillOpacity="0.12"
        stroke="url(#logo-shield)"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 15.5 h13 a3 3 0 0 1 3 3 v4.6 a3 3 0 0 1 -3 3 h-8.2 l-4.6 3.4 v-3.4 h-0.2 a3 3 0 0 1 -3 -3 v-4.6 a3 3 0 0 1 3 -3 Z"
        fill="url(#logo-bubble-a)"
        fillOpacity="0.92"
      />
      <path
        d="M23 22 h11.5 a3 3 0 0 1 3 3 v4.6 a3 3 0 0 1 -3 3 h0.2 v3.4 l-4.6 -3.4 h-7.1 a3 3 0 0 1 -3 -3 v-4.6 a3 3 0 0 1 3 -3 Z"
        fill="url(#logo-bubble-b)"
        fillOpacity="0.92"
      />
    </svg>
  );
}

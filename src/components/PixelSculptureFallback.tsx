export function PixelSculptureFallback() {
  return (
    <svg
      className="orbit"
      viewBox="0 0 500 500"
      role="img"
      aria-label="Black and ivory dimensional pixel sculpture with orbital paths"
    >
      <defs>
        <pattern id="check" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#edece5" />
          <path d="M0 0h14v14H0zM14 14h14v14H14z" fill="#171715" />
        </pattern>
        <linearGradient id="side" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#42423a" />
          <stop offset="1" stopColor="#171715" />
        </linearGradient>
      </defs>
      <g className="ring" fill="none" stroke="#171715" strokeWidth="1.3">
        <ellipse cx="250" cy="250" rx="220" ry="120" transform="rotate(-31 250 250)" />
        <circle cx="62" cy="318" r="8" fill="#171715" />
        <circle cx="425" cy="154" r="5" fill="#f2f0e8" />
      </g>
      <g
        className="ring2"
        fill="none"
        stroke="#171715"
        strokeWidth="1.2"
        strokeDasharray="3 7"
      >
        <ellipse cx="250" cy="250" rx="208" ry="176" transform="rotate(38 250 250)" />
        <rect x="245" y="68" width="11" height="11" fill="#171715" stroke="none" />
      </g>
      <g className="core">
        <path
          d="M116 156 272 70 390 143 235 230Z"
          fill="#f1efe6"
          stroke="#171715"
          strokeWidth="2"
        />
        <path
          d="M235 230 390 143 390 322 235 410Z"
          fill="url(#side)"
          stroke="#171715"
          strokeWidth="2"
        />
        <path
          d="M116 156 235 230 235 410 116 336Z"
          fill="url(#check)"
          stroke="#171715"
          strokeWidth="2"
        />
        <path
          d="M155 134 272 70 390 143 273 207 233 183 350 118 311 94 194 158Z"
          fill="#171715"
        />
        <path d="M235 230 274 208 274 385 235 410Z" fill="#f1efe6" />
        <path d="M313 186 352 164 352 343 313 365Z" fill="#d5ff3f" />
        <path d="M116 156 155 180 155 240 116 216Z" fill="#171715" />
        <path d="M155 240 194 264 194 324 155 300Z" fill="#f1efe6" />
        <path d="M194 324 235 349 235 410 194 385Z" fill="#171715" />
        <g fill="#171715">
          <rect x="67" y="109" width="19" height="19" transform="rotate(-13 76 118)" />
          <rect x="400" y="346" width="31" height="31" transform="rotate(13 415 361)" />
          <rect x="83" y="371" width="10" height="10" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Simple, flat, hand-drawn style butler illustration in royal gold (#E3B65B / #F6DFA4),
 * deep brown (#1B120C / #2B1C12), and cream (#F5EBDD).
 * Pure inline SVG inside a round frame — no photos, no AI-generated art.
 */
export default function AssistantAvatar({ size = 'md', className = '' }) {
  const dims =
    size === 'lg'
      ? 'h-16 w-16 sm:h-20 sm:w-20'
      : size === 'sm'
      ? 'h-10 w-10'
      : 'h-14 w-14';

  return (
    <div
      className={`${dims} shrink-0 rounded-full overflow-hidden border-2 border-[#E3B65B]/75 bg-[#2B1C12] flex items-center justify-center shadow-[0_2px_14px_rgba(227,182,91,0.22)] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Deep royal brown background circle */}
        <circle cx="40" cy="40" r="40" fill="#2B1C12" />

        {/* Soft inner warm gold halo */}
        <circle cx="40" cy="40" r="36" fill="#E3B65B" fillOpacity="0.1" />

        {/* Butler jacket shoulders in deep brown with gold trim */}
        <path
          d="M14 78 C15 62, 25 56, 40 56 C55 56, 65 62, 66 78 Z"
          fill="#1B120C"
          stroke="#E3B65B"
          strokeWidth="1.4"
        />

        {/* Crisp cream shirt V-front */}
        <path
          d="M32 56 L40 70 L48 56 Z"
          fill="#F5EBDD"
          stroke="#1B120C"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Subtle gold jacket lapels */}
        <path
          d="M31 56 L36 67 L32 68 L27 59"
          stroke="#F6DFA4"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />
        <path
          d="M49 56 L44 67 L48 68 L53 59"
          stroke="#F6DFA4"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />

        {/* Neck */}
        <path
          d="M35.5 49 L35.5 57 C35.5 58.5, 44.5 58.5, 44.5 57 L44.5 49"
          fill="#F5EBDD"
          stroke="#1B120C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Collar wings */}
        <path
          d="M33 54.5 L40 59 L47 54.5"
          fill="#F5EBDD"
          stroke="#1B120C"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neat royal gold bow tie */}
        <path
          d="M31.5 56.2 L38.5 59.5 L31.5 62.8 C30.5 61, 30.5 58, 31.5 56.2 Z"
          fill="#E3B65B"
          stroke="#1B120C"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M48.5 56.2 L41.5 59.5 L48.5 62.8 C49.5 61, 49.5 58, 48.5 56.2 Z"
          fill="#E3B65B"
          stroke="#1B120C"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="59.5" r="2.4" fill="#F6DFA4" stroke="#1B120C" strokeWidth="1" />

        {/* Ears */}
        <path
          d="M23 35.5 C20.2 35.5, 20.2 41.5, 23.4 41.5"
          fill="#F5EBDD"
          stroke="#1B120C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M57 35.5 C59.8 35.5, 59.8 41.5, 56.6 41.5"
          fill="#F5EBDD"
          stroke="#1B120C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Round face in warm cream with crisp dark brown outline */}
        <circle
          cx="40"
          cy="36"
          r="17.2"
          fill="#F5EBDD"
          stroke="#1B120C"
          strokeWidth="2.1"
        />

        {/* Neat side-parted hair in deep brown with soft gold sheen */}
        <path
          d="M22.8 34.5 C22.5 22.5, 30 15.5, 41 15.8 C51.5 16, 57.5 23, 57.2 34.5 C55.4 29.5, 51.5 26.5, 46.5 25.4 C41.5 24.3, 35.5 26.8, 30.2 26.8 C27.2 26.8, 24.6 29.8, 22.8 34.5 Z"
          fill="#1B120C"
        />
        <path
          d="M32 21.5 C36 19.6, 42 19.3, 47 21"
          stroke="#E3B65B"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Soft eyebrows */}
        <path
          d="M30.5 32.5 C32 31.3, 34.5 31.3, 35.8 32.3"
          stroke="#1B120C"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M44.2 32.3 C45.5 31.3, 48 31.3, 49.5 32.5"
          stroke="#1B120C"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Friendly eyes */}
        <circle cx="33.5" cy="36.2" r="1.9" fill="#1B120C" />
        <circle cx="46.5" cy="36.2" r="1.9" fill="#1B120C" />

        {/* Subtle nose hint */}
        <path
          d="M40 36.8 L39.4 40.2 C39.4 40.8, 40.5 41, 41 40.5"
          stroke="#1B120C"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Small warm smile */}
        <path
          d="M35.2 44.2 C37.8 46.8, 42.2 46.8, 44.8 44.2"
          stroke="#1B120C"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

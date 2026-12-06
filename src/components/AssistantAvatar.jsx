/**
 * Simple, flat, hand-drawn style butler illustration in brown (#8B5E34 / #3A2817)
 * and light gold (#E2B84D) on light cream (#FBF4E6).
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
      className={`${dims} shrink-0 rounded-full overflow-hidden border-2 border-[#E2B84D] bg-[#FBF4E6] flex items-center justify-center shadow-[0_2px_10px_rgba(58,40,23,0.1)] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Light cream background circle */}
        <circle cx="40" cy="40" r="40" fill="#FBF4E6" />

        {/* Soft warm gold inner halo */}
        <circle cx="40" cy="40" r="35" fill="#E2B84D" fillOpacity="0.16" />

        {/* Butler jacket shoulders in warm brown with dark brown outline */}
        <path
          d="M14 78 C15 62, 25 56, 40 56 C55 56, 65 62, 66 78 Z"
          fill="#8B5E34"
          stroke="#3A2817"
          strokeWidth="1.5"
        />

        {/* Crisp cream shirt V-front */}
        <path
          d="M32 56 L40 70 L48 56 Z"
          fill="#FBF4E6"
          stroke="#3A2817"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Subtle light gold jacket lapels */}
        <path
          d="M31 56 L36 67 L32 68 L27 59"
          stroke="#E2B84D"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M49 56 L44 67 L48 68 L53 59"
          stroke="#E2B84D"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neck */}
        <path
          d="M35.5 49 L35.5 57 C35.5 58.5, 44.5 58.5, 44.5 57 L44.5 49"
          fill="#FBF4E6"
          stroke="#3A2817"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Collar wings */}
        <path
          d="M33 54.5 L40 59 L47 54.5"
          fill="#FBF4E6"
          stroke="#3A2817"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neat light gold bow tie */}
        <path
          d="M31.5 56.2 L38.5 59.5 L31.5 62.8 C30.5 61, 30.5 58, 31.5 56.2 Z"
          fill="#E2B84D"
          stroke="#3A2817"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M48.5 56.2 L41.5 59.5 L48.5 62.8 C49.5 61, 49.5 58, 48.5 56.2 Z"
          fill="#E2B84D"
          stroke="#3A2817"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="59.5" r="2.4" fill="#E2B84D" stroke="#3A2817" strokeWidth="1.1" />

        {/* Ears */}
        <path
          d="M23 35.5 C20.2 35.5, 20.2 41.5, 23.4 41.5"
          fill="#FBF4E6"
          stroke="#3A2817"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M57 35.5 C59.8 35.5, 59.8 41.5, 56.6 41.5"
          fill="#FBF4E6"
          stroke="#3A2817"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Round face in light cream with crisp dark brown outline */}
        <circle
          cx="40"
          cy="36"
          r="17.2"
          fill="#FBF4E6"
          stroke="#3A2817"
          strokeWidth="2.1"
        />

        {/* Neat side-parted hair in dark brown with soft gold sheen */}
        <path
          d="M22.8 34.5 C22.5 22.5, 30 15.5, 41 15.8 C51.5 16, 57.5 23, 57.2 34.5 C55.4 29.5, 51.5 26.5, 46.5 25.4 C41.5 24.3, 35.5 26.8, 30.2 26.8 C27.2 26.8, 24.6 29.8, 22.8 34.5 Z"
          fill="#3A2817"
        />
        <path
          d="M32 21.5 C36 19.6, 42 19.3, 47 21"
          stroke="#E2B84D"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Soft eyebrows */}
        <path
          d="M30.5 32.5 C32 31.3, 34.5 31.3, 35.8 32.3"
          stroke="#3A2817"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M44.2 32.3 C45.5 31.3, 48 31.3, 49.5 32.5"
          stroke="#3A2817"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Friendly eyes */}
        <circle cx="33.5" cy="36.2" r="1.9" fill="#3A2817" />
        <circle cx="46.5" cy="36.2" r="1.9" fill="#3A2817" />

        {/* Subtle nose hint */}
        <path
          d="M40 36.8 L39.4 40.2 C39.4 40.8, 40.5 41, 41 40.5"
          stroke="#3A2817"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Small warm smile */}
        <path
          d="M35.2 44.2 C37.8 46.8, 42.2 46.8, 44.8 44.2"
          stroke="#3A2817"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

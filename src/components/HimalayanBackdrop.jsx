import himalayanMorningImg from '../assets/images/himalayan_morning_backdrop_1796555778865.jpg';

/**
 * Natural organic cloud bank rendered as soft radial plumes — zero cartoon strokes,
 * designed to tile seamlessly across 200% width for continuous GPU-composited drifting.
 */
function CloudBank({ variant = 'high' }) {
  if (variant === 'high') {
    return (
      <div className="relative h-full w-1/2 shrink-0">
        <div
          className="absolute top-[6%] left-[4%] h-28 w-[34vw] min-w-[260px] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 55%, rgba(255,253,247,0.72) 0%, rgba(255,250,238,0.34) 48%, rgba(255,250,238,0) 76%)',
          }}
        />
        <div
          className="absolute top-[12%] left-[18%] h-24 w-[28vw] min-w-[220px] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 45% 50%, rgba(255,255,255,0.68) 0%, rgba(254,247,232,0.28) 52%, rgba(255,255,255,0) 78%)',
          }}
        />
        <div
          className="absolute top-[4%] left-[48%] h-32 w-[38vw] min-w-[300px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at 52% 50%, rgba(255,250,236,0.74) 0%, rgba(254,243,199,0.32) 48%, rgba(255,255,255,0) 76%)',
          }}
        />
        <div
          className="absolute top-[15%] left-[72%] h-24 w-[26vw] min-w-[200px] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.62) 0%, rgba(241,248,255,0.26) 52%, rgba(255,255,255,0) 78%)',
          }}
        />
      </div>
    );
  }

  if (variant === 'mid') {
    return (
      <div className="relative h-full w-1/2 shrink-0">
        <div
          className="absolute top-[24%] left-[10%] h-36 w-[40vw] min-w-[300px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 55%, rgba(255,252,245,0.58) 0%, rgba(240,248,252,0.28) 52%, rgba(255,255,255,0) 78%)',
          }}
        />
        <div
          className="absolute top-[30%] left-[44%] h-32 w-[36vw] min-w-[260px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at 55% 48%, rgba(255,248,232,0.62) 0%, rgba(255,245,222,0.24) 50%, rgba(255,255,255,0) 78%)',
          }}
        />
        <div
          className="absolute top-[22%] left-[76%] h-28 w-[30vw] min-w-[220px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at 45% 50%, rgba(255,255,255,0.54) 0%, rgba(236,247,252,0.22) 50%, rgba(255,255,255,0) 76%)',
          }}
        />
      </div>
    );
  }

  // Valley mist ribbon gliding slowly across pine slopes
  return (
    <div className="relative h-full w-1/2 shrink-0">
      <div
        className="absolute bottom-[22%] left-[2%] h-32 w-[46vw] min-w-[320px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 50% 55%, rgba(244,249,247,0.52) 0%, rgba(226,240,238,0.24) 54%, rgba(255,255,255,0) 80%)',
        }}
      />
      <div
        className="absolute bottom-[14%] left-[40%] h-36 w-[44vw] min-w-[300px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(248,250,247,0.48) 0%, rgba(232,242,238,0.22) 52%, rgba(255,255,255,0) 80%)',
        }}
      />
      <div
        className="absolute bottom-[26%] left-[74%] h-28 w-[34vw] min-w-[240px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(255,251,240,0.44) 0%, rgba(235,244,242,0.18) 54%, rgba(255,255,255,0) 80%)',
        }}
      />
    </div>
  );
}

/**
 * Continuous full-screen realistic Himalayan mountain landscape background.
 * Fixed behind the entire website with natural sunrise lighting, layered atmospheric depth,
 * and seamlessly drifting translucent clouds that glide smoothly behind every section.
 */
export default function HimalayanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Layer 1: Realistic Garhwal Himalayan Morning Landscape */}
      <img
        src={himalayanMorningImg}
        alt=""
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-cover object-center scale-[1.03] hjh-horizon-breathe"
      />

      {/* Layer 2: Soft Himalayan Morning Sunlight Bloom & Warm Atmospheric Rays */}
      <div
        className="absolute inset-0 hjh-morning-glow"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 86% 18%, rgba(255, 241, 198, 0.58) 0%, rgba(253, 224, 152, 0.24) 42%, rgba(255, 245, 220, 0) 76%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            'linear-gradient(125deg, rgba(226, 239, 248, 0.22) 0%, rgba(255, 250, 236, 0.16) 46%, rgba(253, 228, 168, 0.28) 100%)',
        }}
      />

      {/* Layer 3: Continuous Seamless Horizontal Drifting Upper Clouds */}
      <div className="absolute inset-0 flex w-[200%] hjh-cloud-track-slow will-change-transform">
        <CloudBank variant="high" />
        <CloudBank variant="high" />
      </div>

      {/* Layer 4: Continuous Seamless Mid-Sky Drifting Soft Clouds */}
      <div className="absolute inset-0 flex w-[200%] hjh-cloud-track-mid will-change-transform">
        <CloudBank variant="mid" />
        <CloudBank variant="mid" />
      </div>

      {/* Layer 5: Gentle Valley Mist Drifting Slowly Across Layered Pine Ridges */}
      <div className="absolute inset-0 flex w-[200%] hjh-mist-track will-change-transform">
        <CloudBank variant="mist" />
        <CloudBank variant="mist" />
      </div>

      {/* Layer 6: Subtle Atmospheric Readability Veil preserving crisp contrast for headings & cards */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(250, 249, 246, 0.56) 0%, rgba(250, 249, 246, 0.34) 36%, rgba(250, 249, 246, 0.42) 72%, rgba(250, 249, 246, 0.62) 100%)',
        }}
      />
    </div>
  );
}

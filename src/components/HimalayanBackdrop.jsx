import himalayanVistaDesktop from '../assets/images/himalayan_vista_desktop_1796659742126.jpg';
import himalayanVistaMobile from '../assets/images/himalayan_vista_mobile_1796659744310.jpg';
import himalayanDriftingClouds from '../assets/images/himalayan_drifting_clouds_1796659747147.jpg';
import himalayanValleyMist from '../assets/images/himalayan_valley_mist_1796659746273.jpg';

/**
 * Full-screen, continuously animated Himalayan environment for Harish Ji Homestay.
 *
 * Layers (bottom to top):
 * 1. Light Blue / Light Yellow / Soft Green atmospheric sky-to-forest canvas fallback.
 * 2. Realistic photographic Garhwal Himalayan landscape (responsive 16:9 desktop & 9:16 mobile)
 *    with ultra-gentle breathing depth motion.
 * 3. Flowing wave-like tri-colour gradient atmosphere (strictly Light Blue, Light Yellow, Soft Green).
 * 4. Gently glowing soft pale-yellow morning sunlight in the upper-right sky.
 * 5. Two parallax depths of realistic photographic clouds drifting continuously across the sky.
 * 6. Subtle moving photographic mountain valley mist gliding across the ridges and pine forests.
 * 7. Feather-light atmospheric veil keeping foreground cards and headings crisp and readable.
 *
 * Uses compositor-only CSS transforms & opacity, zero heavy video files,
 * isolated layout containment, and full prefers-reduced-motion support.
 */
export default function HimalayanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="hjh-backdrop fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(180deg, #BCE3F8 0%, #E3F4FC 32%, #FAF6D4 54%, #CFEAD2 78%, #A5D3AA 100%)',
      }}
    >
      {/* Layer 1: Realistic Photographic Himalayan Mountains, Forests & Open Sky */}
      <picture className="block absolute inset-0 w-full h-full">
        <source media="(max-width: 767px)" srcSet={himalayanVistaMobile} />
        <img
          src={himalayanVistaDesktop}
          alt=""
          referrerPolicy="no-referrer"
          decoding="async"
          fetchPriority="high"
          className="hjh-scenery-drift w-full h-full object-cover object-center opacity-[0.94]"
        />
      </picture>

      {/* Layer 2: Flowing Wave-Like Colour Atmosphere (ONLY Light Blue, Light Yellow, Soft Green) */}
      <div
        className="hjh-wave-sweep absolute -inset-[25%] mix-blend-soft-light"
        style={{
          background:
            'linear-gradient(118deg, rgba(160, 218, 249, 0.56) 0%, rgba(255, 247, 178, 0.54) 34%, rgba(164, 222, 173, 0.52) 66%, rgba(166, 220, 250, 0.54) 100%)',
        }}
      />

      {/* Flowing Wave 1 — Light Blue (Open Sky) */}
      <div
        className="hjh-wave-blue absolute -top-[20%] -left-[15%] h-[58vh] w-[135vw] rounded-[48%] blur-2xl md:blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 38% 42%, rgba(146, 212, 248, 0.52) 0%, rgba(188, 232, 253, 0.28) 52%, rgba(188, 232, 253, 0) 78%)',
        }}
      />

      {/* Flowing Wave 2 — Light Yellow (Warm Morning Sunlight) */}
      <div
        className="hjh-wave-yellow absolute top-[8%] -right-[18%] h-[62vh] w-[125vw] rounded-[45%] blur-2xl md:blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 62% 55% at 64% 38%, rgba(255, 247, 176, 0.58) 0%, rgba(254, 249, 204, 0.3) 50%, rgba(254, 249, 204, 0) 76%)',
        }}
      />

      {/* Flowing Wave 3 — Soft Green (Himalayan Pine Forests & Nature) */}
      <div
        className="hjh-wave-green absolute -bottom-[22%] -left-[12%] h-[60vh] w-[130vw] rounded-[46%] blur-2xl md:blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 66% 56% at 48% 58%, rgba(142, 210, 154, 0.46) 0%, rgba(182, 229, 189, 0.26) 52%, rgba(182, 229, 189, 0) 78%)',
        }}
      />

      {/* Layer 3: Gently Glowing Soft Morning Sunlight (Upper-Right Horizon) */}
      <div
        className="hjh-sun-glow absolute -top-[14%] -right-[10%] h-[64vmax] w-[64vmax] rounded-full blur-2xl md:blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(255, 253, 224, 0.78) 0%, rgba(255, 247, 184, 0.46) 28%, rgba(255, 249, 204, 0.16) 56%, rgba(255, 249, 204, 0) 76%)',
        }}
      />

      {/* Layer 4A: High-Sky Natural Photographic Drifting Clouds (Seamless 4-panel mirrored loop) */}
      <div
        className="absolute inset-x-0 -top-[6%] h-[48vh] overflow-hidden mix-blend-screen opacity-[0.68]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 16%, black 70%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 16%, black 70%, transparent 100%)',
        }}
      >
        <div className="hjh-cloud-track-fast flex h-full w-[400%] md:w-[280%]">
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover brightness-[1.06] contrast-[1.08]"
          />
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover -scale-x-100 brightness-[1.06] contrast-[1.08]"
          />
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover brightness-[1.06] contrast-[1.08]"
          />
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover -scale-x-100 brightness-[1.06] contrast-[1.08]"
          />
        </div>
      </div>

      {/* Layer 4B: Mid-Altitude Softer Cloud Wisps Gliding Over the Himalayan Peaks */}
      <div
        className="absolute inset-x-0 top-[15%] h-[46vh] overflow-hidden mix-blend-screen opacity-[0.46]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 22%, black 72%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 22%, black 72%, transparent 100%)',
        }}
      >
        <div className="hjh-cloud-track-slow flex h-full w-[420%] md:w-[300%]">
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover -scale-x-100 brightness-[1.04] contrast-[1.06]"
          />
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover brightness-[1.04] contrast-[1.06]"
          />
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover -scale-x-100 brightness-[1.04] contrast-[1.06]"
          />
          <img
            src={himalayanDriftingClouds}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover brightness-[1.04] contrast-[1.06]"
          />
        </div>
      </div>

      {/* Layer 5: Subtle Moving Atmospheric Mountain Valley Mist */}
      <div
        className="absolute inset-x-0 top-[34%] h-[54vh] overflow-hidden mix-blend-screen opacity-[0.42]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
        }}
      >
        <div className="hjh-mist-track flex h-full w-[400%] md:w-[280%]">
          <img
            src={himalayanValleyMist}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover brightness-[1.02] contrast-[1.05]"
          />
          <img
            src={himalayanValleyMist}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover -scale-x-100 brightness-[1.02] contrast-[1.05]"
          />
          <img
            src={himalayanValleyMist}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover brightness-[1.02] contrast-[1.05]"
          />
          <img
            src={himalayanValleyMist}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-full w-1/4 shrink-0 object-cover -scale-x-100 brightness-[1.02] contrast-[1.05]"
          />
        </div>
      </div>

      {/* Layer 6: Ultra-Light Atmospheric Veil for Crisp Foreground Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(236, 248, 255, 0.24) 0%, rgba(254, 253, 240, 0.14) 48%, rgba(232, 247, 236, 0.24) 100%)',
        }}
      />
    </div>
  );
}

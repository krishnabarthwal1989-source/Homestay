/**
 * Very Light Brown ambient moving background:
 * Soft sand #F1E4CD base with 3 soft glow blobs
 * (light golden yellow, warm peach, light caramel) drifting very slowly (32-40s)
 * at subtle opacity (0.35-0.5), using only CSS transform & opacity.
 * Fixed behind content, pointer-events none, respects prefers-reduced-motion.
 */
export default function HimalayanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#F1E4CD]"
    >
      {/* Blob 1: Light Golden Yellow (top-left warm glow) */}
      <div
        className="hjh-blob-1 absolute -top-[14%] -left-[10%] h-[58vmax] w-[58vmax] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(246, 214, 118, 0.85) 0%, rgba(246, 214, 118, 0.35) 45%, rgba(241, 228, 205, 0) 72%)',
        }}
      />

      {/* Blob 2: Warm Peach (mid-right soft glow) */}
      <div
        className="hjh-blob-2 absolute top-[26%] -right-[14%] h-[62vmax] w-[62vmax] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(243, 193, 154, 0.82) 0%, rgba(243, 193, 154, 0.34) 46%, rgba(241, 228, 205, 0) 74%)',
        }}
      />

      {/* Blob 3: Light Caramel (bottom-center soft glow) */}
      <div
        className="hjh-blob-3 absolute -bottom-[18%] left-[12%] h-[60vmax] w-[60vmax] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217, 174, 126, 0.8) 0%, rgba(217, 174, 126, 0.32) 48%, rgba(241, 228, 205, 0) 74%)',
        }}
      />
    </div>
  );
}

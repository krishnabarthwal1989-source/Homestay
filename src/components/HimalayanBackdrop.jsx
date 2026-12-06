/**
 * Royal Dark moving ambient background:
 * Deep brown #1B120C base with 3 large soft blurred glow blobs
 * (golden yellow, warm amber, deep copper) drifting very slowly (28-39s loops)
 * using only CSS transform and opacity. Lightweight for old phones & respects prefers-reduced-motion.
 */
export default function HimalayanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#1B120C]"
    >
      {/* Blob 1: Soft Golden Yellow (top-left warm glow) */}
      <div
        className="hjh-blob-1 absolute -top-[14%] -left-[10%] h-[58vmax] w-[58vmax] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(227, 182, 91, 0.52) 0%, rgba(227, 182, 91, 0.18) 45%, rgba(27, 18, 12, 0) 72%)',
        }}
      />

      {/* Blob 2: Warm Amber (mid-right soft glow) */}
      <div
        className="hjh-blob-2 absolute top-[28%] -right-[14%] h-[62vmax] w-[62vmax] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(196, 126, 46, 0.5) 0%, rgba(164, 96, 30, 0.18) 46%, rgba(27, 18, 12, 0) 74%)',
        }}
      />

      {/* Blob 3: Deep Copper (bottom-center subtle glow) */}
      <div
        className="hjh-blob-3 absolute -bottom-[18%] left-[12%] h-[60vmax] w-[60vmax] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(148, 72, 34, 0.55) 0%, rgba(112, 50, 22, 0.2) 48%, rgba(27, 18, 12, 0) 74%)',
        }}
      />
    </div>
  );
}

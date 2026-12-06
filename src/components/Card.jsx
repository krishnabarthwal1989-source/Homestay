/**
 * Reusable Royal Dark glass card:
 * Dark brown glass rgba(43,28,18,0.75) with 12px blur, thin 1px gold border rgba(227,182,91,0.35),
 * rounded corners, and a soft gold glow on hover/tap.
 */
export default function Card({ children, className = '', tint = false }) {
  const surfaceClass = tint
    ? 'bg-[rgba(56,36,20,0.82)] border-[rgba(227,182,91,0.45)]'
    : 'bg-[rgba(43,28,18,0.75)] border-[rgba(227,182,91,0.35)]';

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 backdrop-blur-[12px] shadow-[0_8px_28px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow] duration-200 hover:border-[rgba(246,223,164,0.58)] hover:shadow-[0_0_26px_rgba(227,182,91,0.16)] active:shadow-[0_0_28px_rgba(227,182,91,0.22)] ${surfaceClass} ${className}`}
    >
      {children}
    </div>
  );
}

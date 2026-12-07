/**
 * Reusable light translucent card:
 * Frosted light surface with backdrop blur so the live Himalayan mountains,
 * drifting clouds, and flowing sky/sun/forest atmosphere stay gently visible
 * behind and around content while preserving crisp WCAG AA+ readability.
 */
export default function Card({ children, className = '', tint = false }) {
  const surfaceClass = tint
    ? 'bg-[#F4FAF3]/84 border-[#C7DFCB]/85'
    : 'bg-[#FCFDF9]/80 border-white/75';

  return (
    <div
      className={`rounded-2xl border backdrop-blur-md p-5 sm:p-6 shadow-[0_6px_24px_rgba(32,54,44,0.08)] transition-[border-color,box-shadow,background-color] duration-200 hover:border-[#B6D4BC] hover:bg-[#FCFDF9]/88 hover:shadow-[0_8px_28px_rgba(32,54,44,0.12)] ${surfaceClass} ${className}`}
    >
      {children}
    </div>
  );
}

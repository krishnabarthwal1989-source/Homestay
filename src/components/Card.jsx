/**
 * Reusable light cream card:
 * Light cream #FBF4E6 with 1px tan border #D9BF93 and a very soft shadow.
 */
export default function Card({ children, className = '', tint = false }) {
  const surfaceClass = tint
    ? 'bg-[#F7EAD2] border-[#D9BF93]'
    : 'bg-[#FBF4E6] border-[#D9BF93]';

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 shadow-[0_4px_18px_rgba(58,40,23,0.06)] transition-[border-color,box-shadow] duration-200 hover:border-[#C5A26E] hover:shadow-[0_6px_22px_rgba(139,94,52,0.1)] ${surfaceClass} ${className}`}
    >
      {children}
    </div>
  );
}

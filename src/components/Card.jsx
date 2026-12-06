/**
 * Reusable translucent surface card matching Harish Ji Homestay tokens:
 * Soft frosted white (#FFFFFF/86) with crisp hairline border and subtle depth
 * so the continuous Himalayan sky & drifting clouds breathe gently behind content.
 */
export default function Card({ children, className = '', tint = false }) {
  const surfaceClass = tint
    ? 'bg-[#EDF3ED]/88 border-[#1E4620]/20 backdrop-blur-md shadow-[0_6px_24px_rgba(20,46,28,0.08)]'
    : 'bg-[#FFFFFF]/86 border-[#FFFFFF]/75 ring-1 ring-[#E6E3DC]/80 backdrop-blur-md shadow-[0_6px_28px_rgba(20,46,28,0.08)]';

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${surfaceClass} ${className}`}>
      {children}
    </div>
  );
}

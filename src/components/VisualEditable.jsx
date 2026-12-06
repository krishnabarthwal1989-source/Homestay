/**
 * Clean pass-through wrapper in simple Owner Mode (all old drag/resize chrome removed).
 */
export default function VisualEditable({ inline = false, className = '', children }) {
  if (inline) {
    return className ? <span className={className}>{children}</span> : <>{children}</>;
  }
  return className ? <div className={className}>{children}</div> : <>{children}</>;
}

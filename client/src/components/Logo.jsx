/** A four-pane window with one pane wiped clean. */
export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="4" y="4" width="9" height="9" fill="#9cc9d9" opacity="0.55" />
      <rect x="15" y="4" width="9" height="9" fill="#9cc9d9" opacity="0.55" />
      <rect x="4" y="15" width="9" height="9" fill="#9cc9d9" opacity="0.55" />
      <rect x="15" y="15" width="9" height="9" fill="#f5c518" />
    </svg>
  );
}

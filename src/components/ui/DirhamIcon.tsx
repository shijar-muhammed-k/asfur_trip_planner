interface DirhamIconProps {
  className?: string;
}

/**
 * UAE Dirham symbol (styled D with two horizontal bars) matching the design.
 */
export function DirhamIcon({ className }: DirhamIconProps) {
  return (
    <svg
      className={className}
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M6.5 4.5H12.5C16.9183 4.5 20 7.58172 20 12C20 16.4183 16.9183 19.5 12.5 19.5H6.5V4.5Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 10.2H14.5M3.5 13.8H14.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

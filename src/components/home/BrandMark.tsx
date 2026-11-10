// KisanVault trademark badge: a filled brand-green circle with the outlined
// seedling (ground line, short stem, lower-left leaf, higher upper-right leaf).
// Vector so it stays crisp at any size and inherits theme colours.

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="KisanVault"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="32" fill="var(--color-brand-green)" />
      <g
        transform="matrix(0.82 0 0 0.82 5.76 5.76)"
        fill="none"
        stroke="var(--color-brand-ink)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M23 44H41" />
        <path d="M32 44C32 38 32.4 32 34 26.5" />
        <path d="M32.2 34.6C27 35.4 21.8 33 18.6 28.4C24 26.6 29.4 29.2 32.2 34.6Z" />
        <path d="M34 26.5C34.6 20.6 37.8 15.6 43 12.6C43.4 18.6 40.2 24 34 26.5Z" />
      </g>
    </svg>
  );
}

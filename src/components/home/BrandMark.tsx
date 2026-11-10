// KisanVault trademark mark: two interlocking green house outlines with a
// door and base bar. Vector so it stays crisp (HD) at any size.

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-12 -14 490 400"
      className={className}
      role="img"
      aria-label="Kisan Vault"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g
        fill="none"
        stroke="var(--color-brand-green)"
        strokeWidth={24}
        strokeLinejoin="miter"
        strokeLinecap="butt"
      >
        <path d="M30 320 L8 150 L155 8 L350 210 L340 320 L270 320 L270 205 L195 205 L195 320 L120 320 L110 210 L305 8 L455 150 L430 320 Z" />
      </g>
      <rect x="58" y="350" width="350" height="22" fill="var(--color-brand-green)" />
    </svg>
  );
}

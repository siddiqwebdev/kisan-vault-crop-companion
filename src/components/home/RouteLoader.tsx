import { useRouterState } from "@tanstack/react-router";
import { BrandMark } from "./BrandMark";

/**
 * Site-wide loading indicator: whenever a route navigation or loader is
 * pending, the KisanVault trademark pulses in the center of the screen.
 * The fade-in softens the flash on very fast navigations.
 */
export function RouteLoader() {
  const isLoading = useRouterState({ select: (s) => s.isLoading });

  if (!isLoading) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Loading"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-background/70 backdrop-blur-sm"
      style={{ animation: "fadeIn 0.2s ease-out both" }}
    >
      <div className="route-loader-mark">
        <BrandMark className="h-20 w-24" />
      </div>
      <span className="text-xs font-semibold tracking-[0.42em] text-muted-foreground">
        KISAN VAULT
      </span>
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode, type MouseEvent } from "react";
import { Sprout, X, BellRing } from "lucide-react";

type ComingSoonContextValue = {
  open: (feature?: string) => void;
};

const ComingSoonContext = createContext<ComingSoonContextValue>({ open: () => {} });

export function useComingSoon() {
  return useContext(ComingSoonContext);
}

/** Helper: onClick handler for placeholder links/buttons that opens the popup. */
export function useComingSoonClick(feature?: string) {
  const { open } = useComingSoon();
  return useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      open(feature);
    },
    [open, feature],
  );
}

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const [feature, setFeature] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const open = useCallback((f?: string) => {
    setFeature(f ?? null);
    setVisible(true);
  }, []);

  const close = useCallback(() => setVisible(false), []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, close]);

  return (
    <ComingSoonContext.Provider value={{ open }}>
      {children}
      {visible && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Coming soon"
          className="fixed inset-0 z-[100] grid place-items-center p-5"
          onClick={close}
        >
          <div className="absolute inset-0 bg-forest/70 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]" />
          <div
            className="relative w-full max-w-sm animate-rise rounded-3xl border border-border bg-card p-8 text-center shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Close"
              onClick={close}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-leaf/15 text-primary">
              <Sprout className="h-8 w-8" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold">Coming soon</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {feature ? (
                <>
                  <b className="text-foreground">{feature}</b> is on its way — we're still developing this feature. Check back soon!
                </>
              ) : (
                "We're still developing this feature. Check back soon!"
              )}
            </p>
            <button
              onClick={close}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest"
            >
              <BellRing className="h-4 w-4" /> Got it, notify me
            </button>
          </div>
        </div>
      )}
    </ComingSoonContext.Provider>
  );
}

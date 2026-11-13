import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Lock, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/home/BrandMark";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — KisanVault" },
      { name: "description", content: "Set a new password for your KisanVault account." },
      { property: "og:title", content: "Reset password — KisanVault" },
      { property: "og:description", content: "Set a new password for your KisanVault account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Recovery links arrive with type=recovery in the URL hash; Supabase also
    // fires PASSWORD_RECOVERY once it exchanges the token.
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    const timer = window.setTimeout(() => {
      setReady((r) => {
        if (!r) setInvalid(true);
        return r;
      });
    }, 4000);
    return () => {
      sub.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) throw err;
      setDone(true);
      window.setTimeout(() => navigate({ to: "/" }), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password. Try the reset link again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <header className="mx-auto flex w-full max-w-7xl items-center px-5 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark className="h-9 w-11" />
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Kisan<span className="text-brand-green">Vault</span>
          </span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-6">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-lift sm:p-9">
          {done ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
              <h1 className="mt-4 font-display text-2xl font-semibold text-foreground">Password updated</h1>
              <p className="mt-2 text-sm text-muted-foreground">You're signed in with your new password. Taking you home…</p>
            </div>
          ) : invalid && !ready ? (
            <div className="text-center">
              <h1 className="font-display text-2xl font-semibold text-foreground">Link expired or invalid</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                This password reset link didn't work. Request a fresh one from the sign-in page.
              </p>
              <Link to="/auth" search={{ redirect: "/" }} className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">
                Go to sign in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">Set a new password</h1>
              <p className="mt-2 text-sm text-muted-foreground">Choose a new password for your KisanVault account.</p>

              {error && (
                <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {[
                  { label: "New password", value: password, set: setPassword, autoComplete: "new-password" },
                  { label: "Confirm password", value: confirm, set: setConfirm, autoComplete: "new-password" },
                ].map((f) => (
                  <label key={f.label} className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{f.label}</span>
                    <span className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                      <Lock className="h-4 w-4 shrink-0 text-primary" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={f.value}
                        onChange={(e) => f.set(e.target.value)}
                        required
                        autoComplete={f.autoComplete}
                        className="w-full min-w-0 bg-transparent text-sm outline-none"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((s) => !s)}
                        className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </span>
                  </label>
                ))}

                <button
                  type="submit"
                  disabled={busy || !ready}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest",
                    (busy || !ready) && "cursor-not-allowed opacity-70",
                  )}
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Update password
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

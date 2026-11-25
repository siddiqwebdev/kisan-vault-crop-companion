import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Mail, Lock, User as UserIcon, Phone, MapPin, Eye, EyeOff, Loader2, MailCheck, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/home/BrandMark";
import { kisanMobileLogin, kisanSendOtp, kisanSignUp } from "@/lib/kisan-api/account.functions";
import { setKisanUser } from "@/lib/kisan-api/session";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "forgot";
type AuthMethod = "mobile" | "email";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => {
    const r = search['redirect'];
    return {
      redirect:
        typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? r : "/",
    };
  },
  head: () => ({
    meta: [
      { title: "Sign in — KisanVault" },
      { name: "description", content: "Sign in or create your KisanVault account to search listings, post ads and connect with farmers." },
      { property: "og:title", content: "Sign in — KisanVault" },
      { property: "og:description", content: "Access KisanVault's farmer marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function Input({
  icon: Icon,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
  trailing,
}: {
  icon: typeof Mail;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  required?: boolean;
  autoComplete?: string;
  trailing?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        <Icon className="h-4 w-4 shrink-0 text-primary" />
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
        />
        {trailing}
      </span>
    </label>
  );
}

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [method, setMethod] = useState<AuthMethod>("mobile");
  const [mode, setMode] = useState<Mode>("signin");
  const [mobileNo, setMobileNo] = useState("");
  const [pinNo, setPinNo] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [village, setVillage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (method === "mobile") {
        if (mode === "signin") {
          const profile = await kisanMobileLogin({ data: { mobileNo, pinNo } });
          setKisanUser(profile);
          navigate({ to: redirect === "/" ? "/kisan-hub" : redirect });
        } else {
          await kisanSignUp({
            data: {
              phoneNo: mobileNo,
              emailID: email,
              customerName: fullName,
              lastName: "",
              otpValue: Number(otpValue || 0),
              pinNo: Number(pinNo),
            },
          });
          setNotice("Account created! Sign in with your mobile number and PIN.");
          setMode("signin");
        }
        return;
      }
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        navigate({ to: redirect });
      } else if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone, village },
            emailRedirectTo: window.location.origin,
          },
        });
        if (err) throw err;
        if (!data.session) {
          setNotice("Account created! Check your email and click the confirmation link to activate your account, then sign in.");
          setMode("signin");
        } else {
          navigate({ to: redirect });
        }
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) throw err;
        setNotice("If an account exists for this email, we've sent a password reset link. Check your inbox.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const title =
    mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password";
  const subtitle =
    mode === "signin"
      ? "Sign in to search listings, post ads and connect with farmers."
      : mode === "signup"
        ? "Join KisanVault to buy, rent and sell everything for your farm."
        : "Enter your account email and we'll send you a reset link.";

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark className="h-9 w-11" />
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Kisan<span className="text-brand-green">Vault</span>
          </span>
        </Link>
        <Link to="/" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-6">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-7 shadow-lift sm:p-9">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>

            <div className="mt-5 grid grid-cols-2 rounded-xl bg-muted p-1">
              <button type="button" onClick={() => { setMethod("mobile"); setMode("signin"); setError(null); setNotice(null); }} className={cn("rounded-lg py-2 text-xs font-semibold transition-colors", method === "mobile" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                Mobile & PIN
              </button>
              <button type="button" onClick={() => { setMethod("email"); setError(null); setNotice(null); }} className={cn("rounded-lg py-2 text-xs font-semibold transition-colors", method === "email" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                Email & Password
              </button>
            </div>

            {notice && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground">
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{notice}</span>
              </div>
            )}
            {error && (
              <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {method === "mobile" ? (
                <>
                  {mode === "signup" && (
                    <Input icon={UserIcon} label="Full name" value={fullName} onChange={setFullName} placeholder="e.g. Ravi Kumar" required autoComplete="name" />
                  )}
                  <Input icon={Phone} label="Mobile number" type="tel" value={mobileNo} onChange={setMobileNo} placeholder="10-digit mobile number" required autoComplete="tel" />
                  {mode === "signup" && (
                    <div className="flex items-end gap-2">
                      <div className="flex-1"><Input icon={Lock} label="OTP" value={otpValue} onChange={setOtpValue} placeholder="Enter OTP" /></div>
                      <button type="button" onClick={async () => { if (!mobileNo) return; try { const r = await kisanSendOtp({ data: { mobileNo } }); setNotice(r.message); } catch (e) { setError(e instanceof Error ? e.message : "Could not send OTP"); } }} className="mb-0.5 rounded-xl border border-primary px-3 py-3 text-xs font-semibold text-primary">Send OTP</button>
                    </div>
                  )}
                  <Input icon={Lock} label="4-digit PIN" type={showPassword ? "text" : "password"} value={pinNo} onChange={setPinNo} placeholder="Enter your PIN" required />
                </>
              ) : (
                <>
              {mode === "signup" && (
                <>
                  <Input icon={UserIcon} label="Full name" value={fullName} onChange={setFullName} placeholder="e.g. Ravi Kumar" required autoComplete="name" />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input icon={Phone} label="Phone" type="tel" value={phone} onChange={setPhone} placeholder="98765 43210" autoComplete="tel" />
                    <Input icon={MapPin} label="Village / Town" value={village} onChange={setVillage} placeholder="e.g. Hanamkonda" />
                  </div>
                </>
              )}

              <Input icon={Mail} label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required autoComplete="email" />

              {mode !== "forgot" && (
                <Input
                  icon={Lock}
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={setPassword}
                  placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
                  required
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  trailing={
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((s) => !s)}
                      className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
              )}
                </>
              )}

              <button
                type="submit"
                disabled={busy}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest",
                  busy && "cursor-not-allowed opacity-70",
                )}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
              </button>
            </form>

            <div className="mt-6 space-y-2 text-center text-sm">
              {mode === "signin" && (
                <>
                  {method === "email" && (
                    <button type="button" onClick={() => { setMode("forgot"); setError(null); setNotice(null); }} className="block w-full font-medium text-primary hover:underline">
                      Forgot your password?
                    </button>
                  )}
                  <p className="text-muted-foreground">
                    New to KisanVault?{" "}
                    <button type="button" onClick={() => { setMode("signup"); setError(null); setNotice(null); }} className="font-semibold text-primary hover:underline">
                      Create an account
                    </button>
                  </p>
                </>
              )}
              {mode === "signup" && (
                <p className="text-muted-foreground">
                  Already have an account?{" "}
                  <button type="button" onClick={() => { setMode("signin"); setError(null); setNotice(null); }} className="font-semibold text-primary hover:underline">
                    Sign in
                  </button>
                </p>
              )}
              {mode === "forgot" && (
                <button type="button" onClick={() => { setMode("signin"); setError(null); setNotice(null); }} className="font-medium text-primary hover:underline">
                  Back to sign in
                </button>
              )}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            By continuing you agree to KisanVault's terms of use and privacy policy.
          </p>
        </div>
      </main>
    </div>
  );
}

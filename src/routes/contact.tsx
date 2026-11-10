import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Phone, Mail, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { PageShell } from "@/components/market/ui";
import { sendContactMessage } from "@/lib/market/public.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — Kisan Vault" },
      { name: "description", content: "Questions about buying, selling or renting on Kisan Vault? Call, email or send us a message." },
      { property: "og:title", content: "Contact Kisan Vault" },
      { property: "og:description", content: "Talk to the Kisan Vault team. We reply within one working day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "" });
  const m = useMutation({ mutationFn: () => sendContactMessage({ data: f }) });
  const input = "w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
  return (
    <PageShell eyebrow="Contact" title="We're here to help" intro="Call us, email us, or send a message and we'll get back within one working day.">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {[
            { icon: Phone, label: "Toll-free", value: "1800-123-4567" },
            { icon: Mail, label: "Email", value: "hello@kisanvault.in" },
            { icon: MapPin, label: "Office", value: "Hyderabad, Telangana" },
          ].map(({ icon: I, label, value }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><I className="h-5 w-5" /></span>
              <div><div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div><div className="font-semibold">{value}</div></div>
            </div>
          ))}
          <p className="text-sm text-muted-foreground">Support hours: Monday to Saturday, 9 am – 7 pm.</p>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          {m.isSuccess ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
              <h2 className="mt-4 font-display text-2xl font-bold">Message sent</h2>
              <p className="mt-2 text-muted-foreground">Thank you, {f.name}. We'll reply soon.</p>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-sm font-semibold">Your name</span><input required maxLength={100} className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">Email</span><input type="email" maxLength={255} className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">Phone</span><input maxLength={30} inputMode="tel" className={input} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
              </div>
              <label className="block"><span className="mb-1.5 block text-sm font-semibold">Message</span><textarea required minLength={5} maxLength={2000} rows={5} className={input} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
              {m.isError && <p className="text-sm text-destructive">{m.error instanceof Error ? m.error.message : "Could not send"}</p>}
              <button disabled={m.isPending} className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">{m.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Send message</button>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}

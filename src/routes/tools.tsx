import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, ExternalLink, Landmark, Loader2, MapPin, Plus, Search, Sprout, Stethoscope, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/market/ui";
import { kisanAddFarm, kisanGetExpenseSummary, kisanGetFarms, kisanGetMandiSheets, kisanGetTemples, kisanReportCropDisease } from "@/lib/kisan-api/market.functions";
import { useKisanSession } from "@/lib/kisan-api/session";
import { cn } from "@/lib/utils";

type Tab = "mandi" | "farms" | "disease" | "temples";

export const Route = createFileRoute("/tools")({
  validateSearch: (s: Record<string, unknown>) => ({
    tab: (["mandi", "farms", "disease", "temples"].includes(String(s["tab"])) ? String(s["tab"]) : "mandi") as Tab,
  }),
  head: () => ({
    meta: [
      { title: "Mandi Rates, Farms & Crop Tools | Kisan Vault" },
      { name: "description", content: "Daily APMC Mandi price sheets, farm expense tracker, crop disease reporting and village temples." },
      { property: "og:title", content: "Mandi Rates & Farmer Tools | Kisan Vault" },
      { property: "og:description", content: "Live APMC Mandi sheets, farm records, and crop disease help." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ToolsPage,
});

function ToolsPage() {
  const initial = Route.useSearch();
  const kisanUser = useKisanSession();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>(initial.tab);
  const [mandiSearch, setMandiSearch] = useState("");
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [farmName, setFarmName] = useState("");
  const [farmArea, setFarmArea] = useState("");
  const [farmLoc, setFarmLoc] = useState("");
  const [farmDetails, setFarmDetails] = useState("");
  const [cropCategory, setCropCategory] = useState("");
  const [cropAge, setCropAge] = useState("30");
  const [sinceDays, setSinceDays] = useState("3");
  const [diseaseDesc, setDiseaseDesc] = useState("");

  const mandi = useQuery({
    queryKey: ["kisan-mandi", mandiSearch],
    queryFn: () => kisanGetMandiSheets({ data: { stateId: 0, districtId: 0, search: mandiSearch } }),
    enabled: tab === "mandi",
    retry: 1,
  });
  const farms = useQuery({
    queryKey: ["kisan-farms", kisanUser?.Cust_UID ?? 0],
    queryFn: () => kisanGetFarms({ data: { customerId: kisanUser?.Cust_UID ?? 0 } }),
    enabled: tab === "farms",
    retry: 1,
  });
  const expenses = useQuery({
    queryKey: ["kisan-expenses", kisanUser?.Cust_UID ?? 0],
    queryFn: () => kisanGetExpenseSummary({ data: { customerId: kisanUser?.Cust_UID ?? 0, recordId: 0 } }),
    enabled: tab === "farms",
    retry: 1,
  });
  const temples = useQuery({
    queryKey: ["kisan-temples"],
    queryFn: () => kisanGetTemples({ data: { search: "" } }),
    enabled: tab === "temples",
    retry: 1,
  });

  const addFarmMut = useMutation({
    mutationFn: () => kisanAddFarm({ data: { customerId: kisanUser!.Cust_UID, farmName, farmArea: Number(farmArea), farmLocation: farmLoc, farmDetails } }),
    onSuccess: (r) => { toast.success(r.message); setFarmName(""); setFarmArea(""); setFarmLoc(""); setFarmDetails(""); qc.invalidateQueries({ queryKey: ["kisan-farms"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const diseaseMut = useMutation({
    mutationFn: () => kisanReportCropDisease({ data: { customerId: kisanUser!.Cust_UID, cropCategory, cropAge: Number(cropAge), sinceDays: Number(sinceDays), description: diseaseDesc } }),
    onSuccess: (r) => { toast.success(r.message); setCropCategory(""); setDiseaseDesc(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  const tabs: { id: Tab; label: string; icon: typeof Building2 }[] = [
    { id: "mandi", label: "Mandi Rates", icon: Building2 },
    { id: "farms", label: "Farms & Expenses", icon: Wallet },
    { id: "disease", label: "Crop Disease", icon: Stethoscope },
    { id: "temples", label: "Temples", icon: Landmark },
  ];
  const inputCls = "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary";

  return (
    <PageShell eyebrow="Farmer Tools" title="Mandi Rates, Farms & Crop Care" intro="Live APMC market rate sheets, farm expense tracking, and crop disease reporting.">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-wrap gap-2 border-b border-border pb-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={cn("inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors", tab === id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80")}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        {tab === "mandi" && (
          <div className="mt-8 space-y-6">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={mandiSearch} onChange={(e) => setMandiSearch(e.target.value)} placeholder="Search APMC or district..." className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary" />
            </div>
            {mandi.isPending ? (
              <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
            ) : mandi.isError ? (
              <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
                <p className="font-medium">Could not load Mandi rate sheets right now.</p>
                <p className="mt-1 text-xs opacity-90">{mandi.error instanceof Error ? mandi.error.message : "Please try again."}</p>
                <button type="button" onClick={() => mandi.refetch()} className="mt-3 rounded-lg bg-destructive px-3.5 py-1.5 text-xs font-semibold text-destructive-foreground">Retry</button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(mandi.data ?? []).map((m) => (
                  <article key={m.id} className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                    {m.imageUrl && (
                      <button type="button" onClick={() => setLightbox(m.imageUrl)} className="block aspect-[4/3] w-full overflow-hidden bg-muted">
                        <img src={m.imageUrl} alt={m.marketName} loading="lazy" className="h-full w-full object-cover transition-transform hover:scale-105" />
                      </button>
                    )}
                    <div className="p-5">
                      <h3 className="text-lg font-semibold">{m.marketName}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> {[m.districtName, m.stateName].filter(Boolean).join(", ")}</p>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{m.date}</span>
                        {m.mapUrl && <a href={m.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">Map <ExternalLink className="h-3 w-3" /></a>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "farms" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs font-semibold uppercase text-muted-foreground">Income</p><p className="mt-1 text-2xl font-bold text-primary">₹{(expenses.data?.income ?? 0).toLocaleString("en-IN")}</p></div>
                <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs font-semibold uppercase text-muted-foreground">Expenses</p><p className="mt-1 text-2xl font-bold text-destructive">₹{(expenses.data?.expense ?? 0).toLocaleString("en-IN")}</p></div>
                <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs font-semibold uppercase text-muted-foreground">Balance</p><p className="mt-1 text-2xl font-bold">₹{(expenses.data?.balance ?? 0).toLocaleString("en-IN")}</p></div>
              </div>
              <div className="rounded-3xl border border-border bg-card p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold"><Sprout className="h-5 w-5 text-primary" /> My Farms</h3>
                {farms.isPending ? <Loader2 className="mt-4 h-5 w-5 animate-spin text-primary" /> : farms.isError ? (
                  <p role="alert" className="mt-3 text-sm text-destructive">{farms.error instanceof Error ? farms.error.message : "Could not load farms right now."}</p>
                ) : !(farms.data?.length) ? (
                  <p className="mt-3 text-sm text-muted-foreground">No farms recorded yet. Add your first farm on the right.</p>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {farms.data.map((f) => (
                      <div key={f.id} className="rounded-2xl border border-border p-4">
                        <p className="font-semibold">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.area} acres · {f.location}</p>
                        {f.details && <p className="mt-1 text-xs">{f.details}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold"><Plus className="h-5 w-5 text-primary" /> Add farm</h3>
              {kisanUser ? (
                <form onSubmit={(e) => { e.preventDefault(); addFarmMut.mutate(); }} className="mt-4 space-y-3">
                  <input required placeholder="Farm name (e.g. East Paddy Plot)" value={farmName} onChange={(e) => setFarmName(e.target.value)} className={inputCls} />
                  <input required type="number" step="0.1" min="0.1" placeholder="Area in acres" value={farmArea} onChange={(e) => setFarmArea(e.target.value)} className={inputCls} />
                  <input required placeholder="Village / Location" value={farmLoc} onChange={(e) => setFarmLoc(e.target.value)} className={inputCls} />
                  <textarea rows={3} placeholder="Crop or soil notes" value={farmDetails} onChange={(e) => setFarmDetails(e.target.value)} className={inputCls} />
                  <button type="submit" disabled={addFarmMut.isPending} className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-forest">{addFarmMut.isPending ? "Saving..." : "Save farm"}</button>
                </form>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">Please <Link to="/auth" search={{ redirect: "/tools" }} className="font-semibold text-primary underline">sign in with Mobile & PIN</Link> to add farms.</p>
              )}
            </div>
          </div>
        )}

        {tab === "disease" && (
          <div className="mt-8 max-w-xl rounded-3xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold">Report a crop disease</h3>
            <p className="mt-1 text-sm text-muted-foreground">Share your crop symptoms to receive expert guidance through Kisan Vault.</p>
            {kisanUser ? (
              <form onSubmit={(e) => { e.preventDefault(); diseaseMut.mutate(); }} className="mt-5 space-y-4">
                <input required placeholder="Crop name (e.g. Paddy, Cotton, Chilli)" value={cropCategory} onChange={(e) => setCropCategory(e.target.value)} className={inputCls} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input required type="number" min="0" placeholder="Crop age (days)" value={cropAge} onChange={(e) => setCropAge(e.target.value)} className={inputCls} />
                  <input required type="number" min="0" placeholder="Symptoms since (days)" value={sinceDays} onChange={(e) => setSinceDays(e.target.value)} className={inputCls} />
                </div>
                <textarea required rows={4} placeholder="Describe leaf spots, pests, wilting or other symptoms..." value={diseaseDesc} onChange={(e) => setDiseaseDesc(e.target.value)} className={inputCls} />
                <button type="submit" disabled={diseaseMut.isPending} className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">{diseaseMut.isPending ? "Submitting..." : "Submit report"}</button>
              </form>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">Please <Link to="/auth" search={{ redirect: "/tools" }} className="font-semibold text-primary underline">sign in with Mobile & PIN</Link> to report a crop issue.</p>
            )}
          </div>
        )}

        {tab === "temples" && (
          <div className="mt-8">
            {temples.isPending ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" /> : temples.isError ? (
              <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">{temples.error instanceof Error ? temples.error.message : "Could not load temples right now."}</p>
            ) : !(temples.data?.length) ? (
              <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">No temple entries available in the API yet.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {temples.data.map((t) => (
                  <div key={t.id} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
                    <h3 className="font-semibold">{t.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{[t.location, t.districtName, t.stateName].filter(Boolean).join(", ")}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {lightbox && (
        <div onClick={() => setLightbox(null)} className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm">
          <img src={lightbox} alt="Mandi rate sheet" className="max-h-[90vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </PageShell>
  );
}